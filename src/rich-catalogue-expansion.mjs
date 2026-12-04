import {catalogueDB,catalogueCounts,normalizeGutenberg,storeWorks,fold,authorKey} from './cloud/catalogue.mjs';
import assert from 'node:assert/strict';
const db=await catalogueDB();const substantial=v=>typeof v==='string'&&v.trim().length>=120&&!/^(no (book |additional )?(description|synopsis)|description unavailable)/i.test(v.trim());
const cover=v=>typeof v==='string'&&/^https:\/\/(?:www\.)?gutenberg\.org\/.+\.(?:jpg|jpeg|png)(?:\?.*)?$/i.test(v);
const stats=async()=>{const r=(await db.execute("SELECT COUNT(*) books,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 THEN 1 ELSE 0 END) descriptions,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.coverUrl'),'')))>0 THEN 1 ELSE 0 END) coverReferences,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 AND length(trim(COALESCE(json_extract(data,'$.coverUrl'),'')))>0 THEN 1 ELSE 0 END) both FROM catalogue_works")).rows[0];return {...r};};
try{
 const before=await stats(),known=new Map(),titles=new Set(),missing=[];
 let after='';
 while(true){const batch=(await db.execute({sql:'SELECT id,title,author_text,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT 500',args:[after]})).rows;if(!batch.length)break;for(const r of batch){after=r.id;titles.add(fold(r.title));if(/^pg:\d+$/.test(r.id)){const v=JSON.parse(r.data);known.set(r.id,{...r,v});if(!substantial(v.description)||!v.coverUrl)missing.push(r.id.slice(3));}}}
 console.log('RICH_CATALOGUE_BEFORE',JSON.stringify({coverage:before,gutenbergMissing:missing.length}));
 let requests=0,updated=0,added=0,descriptionUpdates=0,coverUpdates=0,skipped=0,errors=0,withBoth=0,verified=0;
 const verifiedIds=[];
 async function request(params){if(requests>=18)return [];requests++;try{const url=new URL('https://gutendex.com/books/');for(const [k,v] of Object.entries(params))url.searchParams.set(k,String(v));const res=await fetch(url,{signal:AbortSignal.timeout(12000),headers:{'User-Agent':'Storyloom catalogue metadata (bounded batch)'}});if(!res.ok)throw Error('HTTP '+res.status);const x=await res.json();if(!Array.isArray(x.results))throw Error('Unexpected API schema');return x.results;}catch(e){errors++;console.log('RICH_CATALOGUE_SOURCE_ERROR',String(e.message));return [];}finally{await new Promise(r=>setTimeout(r,1000));}}
 async function consume(rows,existingOnly=false){
  const fresh=[];
  for(const book of rows){if(!Number.isInteger(book.id)||book.copyright!==false||!book.languages?.includes('en')||!Array.isArray(book.authors)||!book.authors.length){skipped++;continue;}
   const record=normalizeGutenberg({'Text#':String(book.id),Title:book.title,Authors:book.authors.map(x=>x.name).join(';'),Type:'Text',Language:'en'});if(!record){skipped++;continue;}
   const row=record.row,old=known.get(row.workId),desc=Array.isArray(book.summaries)?book.summaries.find(substantial)?.trim().slice(0,3000):null,image=book.formats?.['image/jpeg'];
   if(!desc||!cover(image)){skipped++;continue;}
   const descriptionEvidence={source:'Project Gutenberg automated summary via Gutendex',url:'https://www.gutenberg.org/ebooks/'+book.id,method:'source summary; not publisher synopsis'};
   const coverEvidence={source:'Project Gutenberg via Gutendex',url:image,method:'source-listed cover URL; image not independently tested'};
   if(old){if(fold(old.title)!==fold(row.title)||authorKey(old.author_text)!==authorKey(row.author)){skipped++;continue;}
    const next={...old.v};let d=false,c=false;if(!substantial(next.description)){next.description=desc;next.descriptionEvidence=descriptionEvidence;d=true;}if(!next.coverUrl){next.coverUrl=image;next.coverEvidence=coverEvidence;c=true;}
    if(!d&&!c)continue;
    const json=JSON.stringify(next);const result=await db.execute({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[json,Date.now(),old.id,old.data]});
    if(result.rowsAffected===1){const check=(await db.execute({sql:'SELECT data FROM catalogue_works WHERE id=?',args:[old.id]})).rows[0];assert.equal(check.data,json);verified++;updated++;descriptionUpdates+=Number(d);coverUpdates+=Number(c);known.set(old.id,{...old,data:json,v:next});}
    continue;
   }
   if(existingOnly||titles.has(fold(row.title))||!/fiction|romance|love stories|mystery|detective|fantasy|adventure|crime|horror|ghost|gothic|suspense/i.test([book.title,...(book.subjects||[]),...(book.bookshelves||[])].join(' '))){skipped++;continue;}
   row.description=desc;row.descriptionEvidence=descriptionEvidence;row.coverUrl=image;row.coverEvidence=coverEvidence;row.subjects=(book.subjects||[]).filter(v=>typeof v==='string').slice(0,24);row.sourceDataset='https://gutendex.com/';
   titles.add(fold(row.title));known.set(row.workId,{id:row.workId,title:row.title,author_text:row.author,v:row,data:JSON.stringify(row)});fresh.push(record);
  }
  if(fresh.length){await storeWorks(db,fresh);const ids=fresh.map(x=>x.row.workId);const matches=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id IN ('+ids.map(()=>'?').join(',')+')',args:ids})).rows;assert.equal(matches.length,ids.length);for(const x of matches){const v=JSON.parse(x.data);assert(substantial(v.description)&&cover(v.coverUrl));}added+=matches.length;withBoth+=matches.length;verified+=matches.length;}
  console.log('RICH_CATALOGUE_PROGRESS',JSON.stringify({requests,added,updated,descriptionUpdates,coverUpdates,verified,skipped,errors}));
 }
 // Modest bounded request count, no unbounded crawling or retries.
 for(let i=0;i<Math.min(missing.length,256);i+=32){const rows=await request({ids:missing.slice(i,i+32).join(',')});await consume(rows,true);if(errors>=2)break;}
 if(errors<2)for(const topic of ['romance','fantasy','mystery','adventure','gothic']){for(const page of [1,2]){const rows=await request({languages:'en',copyright:'false',topic,page});await consume(rows);if(errors>=2)break;}if(errors>=2)break;}
 const final=await stats();console.log('RICH_CATALOGUE_COMPLETE',JSON.stringify({before,after:final,added,updated,descriptionUpdates,coverUpdates,withBoth,verified,requests,errors,skipped}));
}finally{db.close?.();}
