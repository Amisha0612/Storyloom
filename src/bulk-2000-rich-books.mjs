import {catalogueDB,storeWorks,fold,authorKey} from './cloud/catalogue.mjs';
import {asyncBufferFromUrl,parquetReadObjects,parquetMetadataAsync,parquetSchema} from 'hyparquet';
import {compressors} from 'hyparquet-compressors';
import assert from 'node:assert/strict';
const dataset='open-index/open-library',root='https://huggingface.co/datasets/'+dataset,license='https://creativecommons.org/publicdomain/zero/1.0/';
const start=Date.now(),target=2000,maxMs=330000,deadline=()=>Date.now()-start>maxMs;
const arr=v=>{try{return Array.isArray(v)?v:JSON.parse(v||'[]')}catch{return []}};
const clean=v=>typeof v==='string'?v.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim():'';
const substantial=v=>typeof v==='string'&&v.length>=120&&!/^(?:no (?:book |additional )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(v);
const fiction=/\b(?:fiction|romance|fantasy|thrillers?|mystery|detective|adventure|horror|gothic|suspense|novels?)\b/i;
const strong=/\b(?:romance|fantasy|thrillers?|mystery|detective|adventure|horror|gothic|suspense)\b/i;
const looksEnglish=v=>{const words=v.match(/\b(?:the|and|of|to|in|his|her|with|was|is|for|that|she|he|are|their|from)\b/gi)||[];return words.length>=5&&words.length/(v.match(/\p{L}+/gu)||['']).length>.08;};
const db=await catalogueDB(),stats=async()=>({...((await db.execute("SELECT COUNT(*) books,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 THEN 1 ELSE 0 END) descriptions,SUM(CASE WHEN trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) coverReferences,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 AND trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) both FROM catalogue_works")).rows[0])});
let added=0,updated=0,skipped=0,conflicts=0,scanned=0,authorScanned=0,errors=0,phase='initialize';
const before=await stats();console.log('BULK2000_BEFORE',JSON.stringify({target,before}));
try{
 const response=await fetch('https://huggingface.co/api/datasets/'+dataset,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw Error('Dataset manifest HTTP '+response.status);
 const meta=await response.json(),revision=meta.sha;assert(/^[a-f0-9]{40}$/.test(revision),'Missing pinned dataset revision');assert(meta.cardData?.license==='cc0-1.0'||meta.tags?.includes('license:cc0-1.0'),'Dataset license not confirmed');
 const paths=(meta.siblings||[]).map(x=>x.rfilename).filter(x=>typeof x==='string');
 const works=paths.filter(x=>/^data\/works\/[^/]+\.parquet$/.test(x)).sort(),authors=paths.filter(x=>/^data\/authors\/[^/]+\.parquet$/.test(x)).sort();
 console.log('BULK2000_MANIFEST',JSON.stringify({revision,workFiles:works.length,authorFiles:authors.length,workSample:works.slice(0,2),authorSample:authors.slice(0,2)}));assert(works.length&&authors.length,'Missing work/author shards');
 const titles=new Map(),byId=new Map(),names=new Map();
 let cursor='';while(true){const rows=(await db.execute({sql:'SELECT id,title,author_text,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT 1000',args:[cursor]})).rows;if(!rows.length)break;for(const x of rows){cursor=x.id;byId.set(x.id,x);const k=fold(x.title);if(!titles.has(k))titles.set(k,[]);titles.get(k).push(x);}}
 const saved=(await db.execute("SELECT id,name FROM catalogue_authors WHERE id LIKE 'ol:OL%A'")).rows;for(const a of saved)if(/^ol:OL\d+A$/.test(a.id)&&clean(a.name))names.set('/authors/'+a.id.slice(3),a.name);
 console.log('BULK2000_KNOWN_AUTHORS',names.size);
 const candidates=new Map(),candidateTitles=new Set(),needed=new Set();
 async function readFile(path,columns,onBatch,maxRows=Infinity){
  const url=root+'/resolve/'+revision+'/'+path;
  const file=await asyncBufferFromUrl({url,requestInit:{signal:AbortSignal.timeout(100000)}});
  const metadata=await parquetMetadataAsync(file),fields=parquetSchema(metadata).children.map(x=>x.element.name);
  assert(columns.every(x=>fields.includes(x)),'Missing columns: '+columns.filter(x=>!fields.includes(x)).join(','));
  const n=Math.min(Number(metadata.num_rows),maxRows);console.log('BULK2000_SHARD',JSON.stringify({path,rows:n,total:Number(metadata.num_rows),size:file.byteLength}));
  let offset=0;
  for(const group of metadata.row_groups){const end=Math.min(n,offset+Number(group.num_rows));if(deadline()||offset>=n)break;
   // One row group at a time avoids repeated decompression and limits memory.
   const rows=await parquetReadObjects({file,metadata,compressors,columns,rowStart:offset,rowEnd:end});
   const stop=await onBatch(rows);offset=end;if(stop)break;
  }
 }
 function collect(rows){scanned+=rows.length;for(const w of rows){
  if(candidates.size>=24000)break;
  const key=String(w.key||''),title=clean(w.title),desc=clean(w.description),ids=arr(w.author_keys),subjects=arr(w.subjects).filter(x=>typeof x==='string'),cover=arr(w.covers).find(x=>Number.isSafeInteger(Number(x))&&Number(x)>0);
  if(!/^\/works\/OL\d+W$/.test(key)||!title||title.length>300||!substantial(desc)||!looksEnglish(desc)||!ids.length||ids.length>4||ids.some(x=>!/^\/authors\/OL\d+A$/.test(x))||!cover||!fiction.test(subjects.join(' ')))continue;
  if(/(?:copyright\s+©|©\s*\d{4}|all rights reserved|from (?:the )?(?:publisher|back cover)|publisher's description)/i.test(desc))continue;
  const workId='ol:'+key.slice(7),tkey=fold(title);
  if(!tkey||candidates.has(workId)||candidateTitles.has(tkey)||byId.has(workId)||titles.has(tkey))continue;
  candidateTitles.add(tkey);candidates.set(workId,{workId,key,title,desc:desc.slice(0,3500),ids,subjects:subjects.slice(0,24),cover:Number(cover),priority:strong.test(subjects.join(' '))?1:0});for(const a of ids)if(!names.has(a))needed.add(a);
 }
 console.log('BULK2000_SCAN',JSON.stringify({scanned,candidates:candidates.size,neededAuthors:needed.size,knownCandidates:[...candidates.values()].filter(x=>x.ids.every(a=>names.has(a))).length}));return candidates.size>=24000;}
 phase='works';
 // A bounded scan of published Parquet shards, not thousands of individual API lookups.
 for(const path of works.slice(0,5)){if(deadline()||candidates.size>=24000)break;try{await readFile(path,['key','title','author_keys','covers','description','subjects'],collect,1000000);}catch(e){errors++;console.log('BULK2000_SHARD_ERROR',path,String(e.message).slice(0,250));if(errors>=3)break;}}
 phase='authors';
 let complete=()=>[...candidates.values()].filter(x=>x.ids.every(a=>names.has(a))).length;
 console.log('BULK2000_JOIN_BEFORE',JSON.stringify({candidates:candidates.size,complete:complete(),needed:needed.size}));
 if(complete()<target)for(const path of authors){if(deadline()||complete()>=target+100||!needed.size)break;try{await readFile(path,['key','name'],rows=>{authorScanned+=rows.length;for(const a of rows)if(needed.has(a.key)&&clean(a.name)){names.set(a.key,clean(a.name));needed.delete(a.key);}const n=complete();console.log('BULK2000_JOIN',JSON.stringify({authorScanned,complete:n,needed:needed.size}));return n>=target+100;});}catch(e){errors++;console.log('BULK2000_SHARD_ERROR',path,String(e.message).slice(0,250));if(errors>=5)break;}}
 phase='insert';
 const selected=[...candidates.values()].filter(x=>x.ids.every(a=>names.has(a))).sort((a,b)=>b.priority-a.priority).slice(0,target);
 console.log('BULK2000_PLAN',JSON.stringify({selected:selected.length,candidates:candidates.size,scanned,authorScanned,errors}));
 for(let i=0;i<selected.length;i+=60){
 const batch=selected.slice(i,i+60).map(x=>{
 const credits=x.ids.map(k=>({id:'ol:'+k.slice(9),name:names.get(k)}));const source='https://openlibrary.org'+x.key;
 const evidence={source:'Open Library catalogue dump via OpenIndex',url:source,dataset:root,revision,license};
 const row={workId:x.workId,title:x.title,author:credits.map(a=>a.name).join(' & '),authors:credits.map(a=>a.name),authorIds:credits.map(a=>a.id),description:x.desc,descriptionEvidence:evidence,coverUrl:'https://covers.openlibrary.org/b/id/'+x.cover+'-M.jpg?default=false',coverEvidence:{...evidence,method:'work-linked source cover ID; individual image availability not tested'},subjects:x.subjects,source:'Open Library',url:source,sourceDataset:root};
 return {row,credits,ids:[]};});
 // Re-check title keys and IDs immediately before insert; do not replace existing data.
 const ids=batch.map(x=>x.row.workId),keys=batch.map(x=>fold(x.row.title));
 const old=(await db.execute({sql:'SELECT id,title_key FROM catalogue_works WHERE id IN ('+ids.map(()=>'?').join(',')+') OR title_key IN ('+keys.map(()=>'?').join(',')+')',args:[...ids,...keys]})).rows;
 const oldIds=new Set(old.map(x=>x.id)),oldTitles=new Set(old.map(x=>x.title_key));const fresh=batch.filter(x=>!oldIds.has(x.row.workId)&&!oldTitles.has(fold(x.row.title)));skipped+=batch.length-fresh.length;
 if(!fresh.length)continue;
 await storeWorks(db,fresh);const verify=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id IN ('+fresh.map(()=>'?').join(',')+')',args:fresh.map(x=>x.row.workId)})).rows;assert.equal(verify.length,fresh.length);for(const x of verify){const v=JSON.parse(x.data);const expected=fresh.find(y=>y.row.workId===x.id).row;assert.equal(v.title,expected.title);assert.equal(v.author,expected.author);assert.equal(v.description,expected.description);assert.equal(v.coverUrl,expected.coverUrl);}
 added+=verify.length;console.log('BULK2000_WRITTEN',JSON.stringify({added,target,selected:selected.length}));
 }
 phase='finished';
}catch(e){errors++;console.log('BULK2000_BLOCKER',JSON.stringify({phase,error:String(e.message).slice(0,500)}));}
finally{console.log('BULK2000_COMPLETE',JSON.stringify({before,after:await stats(),target,added,updated,skipped,conflicts,scanned,authorScanned,errors,phase,deadlineReached:deadline()}));db.close?.();}
