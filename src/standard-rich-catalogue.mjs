import {catalogueDB,storeWorks,fold,authorKey} from './cloud/catalogue.mjs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const base='https://standardebooks.org',lic='https://creativecommons.org/publicdomain/zero/1.0/';
const substantial=v=>typeof v==='string'&&v.trim().length>=120&&!/^(no (book |additional )?(description|synopsis)|description unavailable)/i.test(v.trim());
const url=v=>{try{const u=new URL(v,base);return u.origin===base?u.href:''}catch{return ''}};
const text=v=>typeof v==='string'?v.replace(/<[^>]*>/g,' ').replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39);/g,x=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&#39;':"'",'&nbsp;':' '})[x]).replace(/\s+/g,' ').trim():'';
const arr=v=>Array.isArray(v)?v:v?[v]:[];
const rel=(l,r)=>arr(l.rel).includes(r);
const name=v=>typeof v==='string'?v:typeof v?.name==='string'?v.name:'';
function normalize(p){
 const m=p.metadata||{},title=text(m.title),authors=arr(m.author).map(name).map(text).filter(Boolean);
 const desc=text(m.description);
 const source=url(m.identifier||arr(p.links).find(l=>rel(l,'alternate')&&/\/ebooks\//.test(l.href))?.href);
 const cover=arr(p.images).map(l=>url(l.href)).find(u=>/\/ebooks\/.+\.(?:jpg|jpeg|png)(?:\?.*)?$/i.test(u))||'';
 if(!title||!authors.length||!substantial(desc)||!source.startsWith(base+'/ebooks/')||!cover)return null;
 const hash=v=>createHash('sha256').update(v).digest('hex').slice(0,32);
 const credits=authors.map(name=>({name,id:'sename:'+hash(authorKey(name))}));
 const row={workId:'se:'+hash(source),title,author:authors.join(' & '),authors,authorIds:credits.map(x=>x.id),description:desc.slice(0,3500),coverUrl:cover,url:source,source:'Standard Ebooks',sourceDataset:base+'/feeds',descriptionEvidence:{source:'Standard Ebooks',url:source,license:lic},coverEvidence:{source:'Standard Ebooks',url:cover,method:'source-listed artwork; URL not individually tested'},subjects:arr(m.subject).map(name).filter(Boolean).slice(0,24)};
 return {row,credits,ids:[]};
}
const fetchFeed=async u=>{const r=await fetch(u,{headers:{Accept:'application/opds+json','User-Agent':'Storyloom catalogue metadata'},signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('HTTP '+r.status);const raw=await r.text();if(raw.length>30000000)throw Error('Feed too large');return JSON.parse(raw);};
const db=await catalogueDB();const stats=async()=>({...((await db.execute("SELECT COUNT(*) books,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 THEN 1 ELSE 0 END) descriptions,SUM(CASE WHEN trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) coverReferences,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 AND trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) both FROM catalogue_works")).rows[0])});
try{
 const before=await stats();console.log('SE_BEFORE',JSON.stringify(before));let feed;
 try{feed=await fetchFeed(base+'/feeds/opds');}catch(e){console.log('SE_SOURCE_UNAVAILABLE',e.message);returnStop: {}}
 const records=[];const seen=new Set();let requests=feed?1:0;
 if(feed){
 console.log('SE_FEED_SCHEMA',JSON.stringify({keys:Object.keys(feed),navigation:arr(feed.navigation).map(x=>({title:x.title,href:x.href,rel:x.rel})).slice(0,15),publications:arr(feed.publications).length}));
 let current=feed;let next=base+'/feeds/opds';
 // Only follow explicitly advertised public all-books or next-page feed links.
 for(let page=0;page<8;page++){
  if(seen.has(next))break;seen.add(next);
  for(const p of arr(current.publications))records.push(p);
  for(const g of arr(current.groups))for(const p of arr(g.publications))records.push(p);
  const link=arr(current.links).find(l=>rel(l,'next'))||(!records.length?arr(current.navigation).find(l=>/^(?:all(?: standard)? ebooks|all books|complete catalog)$/i.test(String(l.title||''))):null);
  next=url(link?.href||'');if(!next||seen.has(next)||!next.startsWith(base+'/feeds/'))break;
  await new Promise(r=>setTimeout(r,1000));try{current=await fetchFeed(next);requests++;}catch(e){console.log('SE_SOURCE_UNAVAILABLE',e.message);break;}
 }}
 const candidates=[...new Map(records.map(normalize).filter(Boolean).map(x=>[x.row.workId,x])).values()];
 console.log('SE_CANDIDATES',JSON.stringify({records:records.length,complete:candidates.length,requests,sampleFields:records[0]?Object.keys(records[0].metadata||{}):[]}));
 const titles=new Map(),ids=new Set();let after='';
 while(true){const rows=(await db.execute({sql:'SELECT id,title,author_text,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT 750',args:[after]})).rows;if(!rows.length)break;for(const x of rows){after=x.id;ids.add(x.id);const key=fold(x.title);if(!titles.has(key))titles.set(key,[]);titles.get(key).push(x);}}
 let added=0,updated=0,descAdded=0,coversAdded=0,skipped=0,conflicts=0;const fresh=[];
 for(const item of candidates){const row=item.row,k=fold(row.title),matches=titles.get(k)||[];const exact=matches.filter(x=>authorKey(x.author_text)===authorKey(row.author));
 if(exact.length===1){const old=exact[0],data=JSON.parse(old.data),next={...data};let d=false,c=false;if(!substantial(data.description)){next.description=row.description;next.descriptionEvidence=row.descriptionEvidence;d=true;}if(!data.coverUrl){next.coverUrl=row.coverUrl;next.coverEvidence={...row.coverEvidence,method:'alternate edition cover from exact title-author match; source-listed URL'};c=true;}if(!d&&!c){skipped++;continue;}const v=JSON.stringify(next);const r=await db.execute({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[v,Date.now(),old.id,old.data]});if(r.rowsAffected===1){const read=(await db.execute({sql:'SELECT data FROM catalogue_works WHERE id=?',args:[old.id]})).rows[0];assert.equal(read.data,v);updated++;descAdded+=Number(d);coversAdded+=Number(c);old.data=v;}else conflicts++;continue;}
 if(matches.length||ids.has(row.workId)){skipped++;continue;}
 fresh.push(item);ids.add(row.workId);titles.set(k,[{id:row.workId,title:row.title,author_text:row.author,data:JSON.stringify(row)}]);
 }
 for(let i=0;i<fresh.length;i+=60){const batch=fresh.slice(i,i+60);await storeWorks(db,batch);const rows=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id IN ('+batch.map(()=>'?').join(',')+')',args:batch.map(x=>x.row.workId)})).rows;assert.equal(rows.length,batch.length);for(const r of rows){const x=JSON.parse(r.data);assert(substantial(x.description)&&x.coverUrl.startsWith(base+'/'));}added+=rows.length;console.log('SE_INSERT_PROGRESS',JSON.stringify({added,total:fresh.length}));}
 console.log('SE_COMPLETE',JSON.stringify({before,after:await stats(),added,updated,descAdded,coversAdded,skipped,conflicts,requests}));
}finally{db.close?.();}
