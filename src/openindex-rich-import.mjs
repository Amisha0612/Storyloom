import {catalogueDB,storeWorks,fold,authorKey} from './cloud/catalogue.mjs';
import assert from 'node:assert/strict';
const db=await catalogueDB(),dataset='open-index/open-library';
const array=v=>{try{return Array.isArray(v)?v:JSON.parse(v||'[]')}catch{return []}};
const substantial=v=>typeof v==='string'&&v.trim().length>=120&&!/^(?:no (?:book |additional )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(v.trim());
const stats=async()=>({...((await db.execute("SELECT COUNT(*) books,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 THEN 1 ELSE 0 END) descriptions,SUM(CASE WHEN trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) coverReferences,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 AND trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) both FROM catalogue_works")).rows[0])});
const preferred=/sarah j.? maas|jennifer l.? armentrout|rebecca yarros|rina kent|jasmine mas|lauren asher|ana huang|colleen hoover|sophie lark|jodi picoult|lisa kleypas|julia quinn|nora roberts|christina lauren|ali hazelwood|tessa dare|kresley cole|ilona andrews|nalini singh|leigh bardugo|holly black|stephen king|freida mcfadden|gillian flynn|james patterson|agatha christie|karen rose|karin slaughter|sandra brown|danielle steel|michael connelly|lisa jewell|lucy score|samantha young|kate stewart|penelope douglas|taylor jenkins reid|suzanne collins|brand[o]n sanderson|v.? e.? schwab|tricia levenseller|mariana zapata|elsie silver|meghan quinn|emma chase|sherrilyn kenyon|christine feehan|patricia briggs/i;
try{
 const before=await stats();console.log('OI_BEFORE',JSON.stringify(before));
 const authors=(await db.execute("SELECT id,name FROM catalogue_authors WHERE id LIKE 'ol:OL%A' ORDER BY name")).rows.filter(x=>/^ol:OL\d+A$/.test(x.id)&&x.name&&preferred.test(x.name));
 const names=new Map(authors.map(x=>['/authors/'+x.id.slice(3),x]));
 console.log('OI_TARGET_AUTHORS',JSON.stringify({count:authors.length,names:authors.slice(0,50).map(x=>x.name)}));
 let after='',titles=new Map(),byId=new Map();
 while(true){const rows=(await db.execute({sql:'SELECT id,title,author_text,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT 750',args:[after]})).rows;if(!rows.length)break;for(const x of rows){after=x.id;byId.set(x.id,x);const key=fold(x.title);if(!titles.has(key))titles.set(key,[]);titles.get(key).push(x);}}
 let added=0,updated=0,descAdded=0,coversAdded=0,skipped=0,errors=0,requests=0,scanned=0,conflicts=0;
 const limit=100,groups=Array.from({length:Math.ceil(Math.min(authors.length,48)/4)},(_,i)=>authors.slice(i*4,i*4+4));
 for(const group of groups){
  const where=group.map(x=>'"author_keys" = '+ "'"+JSON.stringify(['/authors/'+x.id.slice(3)])+"'").join(' OR ');
  const u=new URL('https://datasets-server.huggingface.co/filter');for(const [k,v] of Object.entries({dataset,config:'works',split:'train',where,offset:'0',length:String(limit)}))u.searchParams.set(k,v);
  let rows=[];requests++;
  try{const response=await fetch(u,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw Error('HTTP '+response.status+' '+(await response.text()).slice(0,150));const payload=await response.json();if(!Array.isArray(payload.rows))throw Error('Invalid dataset rows');rows=payload.rows.map(x=>x.row);scanned+=rows.length;console.log('OI_SOURCE_BATCH',JSON.stringify({requests,rows:rows.length,total:payload.num_rows_total,authors:group.map(x=>x.name)}));}
  catch(e){errors++;console.log('OI_SOURCE_ERROR',String(e.message));if(errors>=2)break;continue;}
  const fresh=[];
  for(const w of rows){
   const key=String(w.key||''),title=String(w.title||'').trim(),ids=array(w.author_keys),coverId=array(w.covers).find(x=>Number.isSafeInteger(Number(x))&&Number(x)>0);
   const description=String(w.description||'').trim();const credits=ids.map(x=>names.get(x));
   if(!/^\/works\/OL\d+W$/.test(key)||!title||title.length>300||!credits.length||credits.some(x=>!x)||!coverId||!substantial(description)){skipped++;continue;}
   const author=credits.map(x=>x.name).join(' & '),workId='ol:'+key.slice(7),coverUrl='https://covers.openlibrary.org/b/id/'+Number(coverId)+'-M.jpg?default=false';
   const evidence={source:'Open Library via OpenIndex',url:'https://openlibrary.org'+key,dataset:'https://huggingface.co/datasets/open-index/open-library',license:'CC0-labelled catalogue metadata'};
   const row={workId,title,author,authors:credits.map(x=>x.name),authorIds:credits.map(x=>x.id),source:'Open Library',url:evidence.url,sourceDataset:evidence.dataset,description:description.slice(0,3500),descriptionEvidence:evidence,coverUrl,coverEvidence:{...evidence,method:'source-listed cover ID; image URL not independently tested'},subjects:array(w.subjects).filter(x=>typeof x==='string').slice(0,24)};
   const matches=titles.get(fold(title))||[],old=byId.get(workId);
   if(old){if(fold(old.title)!==fold(title)||authorKey(old.author_text)!==authorKey(author)){conflicts++;continue;}
    const data=JSON.parse(old.data),next={...data};let d=false,c=false;if(!substantial(data.description)){next.description=row.description;next.descriptionEvidence=evidence;d=true;}if(!data.coverUrl){next.coverUrl=row.coverUrl;next.coverEvidence=row.coverEvidence;c=true;}
    if(!d&&!c){skipped++;continue;}
    const v=JSON.stringify(next),result=await db.execute({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[v,Date.now(),old.id,old.data]});if(result.rowsAffected===1){assert.equal((await db.execute({sql:'SELECT data FROM catalogue_works WHERE id=?',args:[old.id]})).rows[0].data,v);updated++;descAdded+=Number(d);coversAdded+=Number(c);old.data=v;}else conflicts++;continue;
   }
   if(matches.length){skipped++;continue;}
   fresh.push({row,credits,ids:[]});byId.set(workId,{id:workId,title,author_text:author,data:JSON.stringify(row)});titles.set(fold(title),[{id:workId,title,author_text:author}]);
  }
  for(let i=0;i<fresh.length;i+=60){const batch=fresh.slice(i,i+60);await storeWorks(db,batch);const actual=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id IN ('+batch.map(()=>'?').join(',')+')',args:batch.map(x=>x.row.workId)})).rows;assert.equal(actual.length,batch.length);for(const x of actual){const v=JSON.parse(x.data);assert(substantial(v.description)&&v.coverUrl);}added+=actual.length;}
  console.log('OI_PROGRESS',JSON.stringify({added,updated,descAdded,coversAdded,skipped,errors,conflicts,scanned,requests}));
  await new Promise(r=>setTimeout(r,1200));
 }
 console.log('OI_COMPLETE',JSON.stringify({before,after:await stats(),added,updated,descAdded,coversAdded,skipped,errors,conflicts,scanned,requests}));
}finally{db.close?.();}
