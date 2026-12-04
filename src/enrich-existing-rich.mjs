import {catalogueDB,fold,authorKey} from './cloud/catalogue.mjs';
import {asyncBufferFromUrl,parquetReadObjects,parquetMetadataAsync,parquetSchema} from 'hyparquet';
import {compressors} from 'hyparquet-compressors';
import assert from 'node:assert/strict';
const dataset='open-index/open-library',root='https://huggingface.co/datasets/'+dataset,license='https://creativecommons.org/publicdomain/zero/1.0/';
const start=Date.now(),deadline=()=>Date.now()-start>420000;
const arr=v=>{try{return Array.isArray(v)?v:JSON.parse(v||'[]')}catch{return []}};
const clean=v=>typeof v==='string'?v.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim():'';
const substantial=v=>typeof v==='string'&&v.trim().length>=120&&!/^(?:no (?:book |additional )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(v.trim());
const coverPresent=v=>typeof v==='string'&&v.trim()!=='';
const sourceDescription=v=>{const t=clean(v);const words=t.match(/\b(?:the|and|of|to|in|his|her|with|was|is|for|that|she|he|are|their|from)\b/gi)||[];return substantial(t)&&words.length>=5&&words.length/(t.match(/\p{L}+/gu)||['']).length>.08&&!/(?:copyright\s+©|©\s*\d{4}|all rights reserved|from (?:the )?(?:publisher|back cover)|publisher's description)/i.test(t)?t.slice(0,3500):'';};
const nameKey=v=>authorKey(clean(v));
const authorSet=v=>v.map(nameKey).filter(Boolean).sort().join('|');
const db=await catalogueDB(),stats=async()=>({...((await db.execute("SELECT COUNT(*) books,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 THEN 1 ELSE 0 END) descriptions,SUM(CASE WHEN trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) coverReferences,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 AND trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) both FROM catalogue_works")).rows[0])});
let before=await stats(),scanned=0,authorScanned=0,errors=0,updates=0,descriptions=0,covers=0,conflicts=0,ambiguous=0;
console.log('EXISTING_RICH_BEFORE',JSON.stringify(before));
try{
 const response=await fetch('https://huggingface.co/api/datasets/'+dataset,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw Error('Manifest HTTP '+response.status);
 const meta=await response.json(),revision=meta.sha;assert(/^[a-f0-9]{40}$/.test(revision),'Missing revision');assert(meta.cardData?.license==='cc0-1.0'||meta.tags?.includes('license:cc0-1.0'),'Dataset license not confirmed');
 const paths=(meta.siblings||[]).map(x=>x.rfilename),works=paths.filter(x=>/^data\/works\/[^/]+\.parquet$/.test(x)).sort(),authors=paths.filter(x=>/^data\/authors\/[^/]+\.parquet$/.test(x)).sort();assert(works.length&&authors.length);
 const titles=new Map(),targets=new Map(),names=new Map(),needed=new Set(),candidates=new Map(),blocked=new Set();
 let cursor='';while(true){const rows=(await db.execute({sql:"SELECT id,title,author_text,data FROM catalogue_works WHERE id>? AND (length(trim(COALESCE(json_extract(data,'$.description'),'')))<120 OR trim(COALESCE(json_extract(data,'$.coverUrl'),''))='') ORDER BY id LIMIT 500",args:[cursor]})).rows;if(!rows.length)break;for(const x of rows){cursor=x.id;const data=JSON.parse(x.data);if(substantial(data.description)&&coverPresent(data.coverUrl))continue;const key=fold(x.title);const an=Array.isArray(data.authors)&&data.authors.length&&data.authors.every(v=>typeof v==='string')?data.authors:[x.author_text];const author=authorSet(an);if(!key||!author)continue;const obj={...x,parsed:data,key,author,missingD:!substantial(data.description),missingC:!coverPresent(data.coverUrl)};targets.set(x.id,obj);if(!titles.has(key))titles.set(key,[]);titles.get(key).push(obj);}}
 for(const a of (await db.execute("SELECT id,name FROM catalogue_authors WHERE id LIKE 'ol:OL%A'")).rows)if(/^ol:OL\d+A$/.test(a.id)&&clean(a.name))names.set('/authors/'+a.id.slice(3),a.name);
 console.log('EXISTING_RICH_TARGETS',JSON.stringify({count:targets.size,knownAuthors:names.size,workShards:works.length,authorShards:authors.length}));
 async function readFile(path,columns,onBatch){const file=await asyncBufferFromUrl({url:root+'/resolve/'+revision+'/'+path,requestInit:{signal:AbortSignal.timeout(100000)}});const metadata=await parquetMetadataAsync(file),fields=parquetSchema(metadata).children.map(x=>x.element.name);assert(columns.every(x=>fields.includes(x)),'Missing columns');let offset=0;for(const group of metadata.row_groups){const end=offset+Number(group.num_rows);if(deadline())break;const rows=await parquetReadObjects({file,metadata,compressors,columns,rowStart:offset,rowEnd:end});const stop=await onBatch(rows);offset=end;if(stop)break;}}
 function collect(rows){scanned+=rows.length;for(const w of rows){
 const key=String(w.key||''),title=clean(w.title);if(!/^\/works\/OL\d+W$/.test(key)||!title)continue;
 const id='ol:'+key.slice(7),direct=targets.get(id),matched=titles.get(fold(title))||[];if(!direct&&!matched.length)continue;
 const cover=arr(w.covers).find(v=>Number.isSafeInteger(Number(v))&&Number(v)>0),desc=sourceDescription(w.description);if(!cover&&!desc)continue;
 const ids=arr(w.author_keys);if(!ids.length||ids.length>8||ids.some(a=>!/^\/authors\/OL\d+A$/.test(a)))continue;
 for(const t of direct?[direct,...matched.filter(x=>x.id!==direct.id)]:matched){
 if((!t.missingD||!desc)&&(!t.missingC||!cover))continue;
 if(blocked.has(t.id))continue;
 let list=candidates.get(t.id)||[];if(list.some(x=>x.id===id))continue;
 if(list.length>=24){candidates.delete(t.id);blocked.add(t.id);continue;}
 const exactId=t.id===id&&t.key===fold(title);
 if(t.id===id&&!exactId)continue;
 list.push({id,key,title,ids,desc,cover:cover?Number(cover):null,exactId});candidates.set(t.id,list);for(const a of ids)if(!names.has(a))needed.add(a);
 }}
 console.log('EXISTING_RICH_SCAN',JSON.stringify({scanned,candidateTargets:candidates.size,neededAuthors:needed.size,ambiguousTargets:blocked.size}));}
 // Scan the first twelve shards, then resolve authors by source ID.
 for(const path of works.slice(0,12)){if(deadline())break;try{await readFile(path,['key','title','author_keys','covers','description'],collect);}catch(e){errors++;console.log('EXISTING_RICH_SOURCE_ERROR',path,String(e.message).slice(0,250));if(errors>=3)break;}}
 for(const path of authors){if(deadline()||!needed.size)break;try{await readFile(path,['key','name'],rows=>{authorScanned+=rows.length;for(const a of rows)if(needed.has(a.key)&&clean(a.name)){names.set(a.key,clean(a.name));needed.delete(a.key);}console.log('EXISTING_RICH_AUTHOR_JOIN',JSON.stringify({authorScanned,unresolved:needed.size}));return !needed.size;});}catch(e){errors++;console.log('EXISTING_RICH_SOURCE_ERROR',path,String(e.message).slice(0,250));if(errors>=5)break;}}
 const patches=[];
 for(const [id,list] of candidates){
 const t=targets.get(id);const valid=list.filter(x=>x.ids.every(a=>names.has(a))&&authorSet(x.ids.map(a=>names.get(a)))===t.author);
 const direct=valid.filter(x=>x.exactId),match=direct.length===1?direct[0]:valid.length===1?valid[0]:null;
 if(!match){if(valid.length>1)ambiguous++;continue;}
 const next={...t.parsed};const evidence={source:'Open Library catalogue dump via OpenIndex',url:'https://openlibrary.org'+match.key,dataset:root,revision,license,match:match.exactId?'source work ID plus matching title and author':'exact normalized title and author'};
 let d=false,c=false;
 if(t.missingD&&match.desc){next.description=match.desc;next.descriptionEvidence=evidence;d=true;}
 if(t.missingC&&match.cover){next.coverUrl='https://covers.openlibrary.org/b/id/'+match.cover+'-M.jpg?default=false';next.coverEvidence={...evidence,method:'work-linked cover ID; image availability not individually checked'};c=true;}
 if(d||c)patches.push({id,old:t.data,next:JSON.stringify(next),d,c});
 }
 console.log('EXISTING_RICH_PLAN',JSON.stringify({patches:patches.length,ambiguous,blocked:blocked.size,scanned,authorScanned}));
 for(let i=0;i<patches.length;i+=60){
 const batch=patches.slice(i,i+60);
 const results=await db.batch(batch.map(p=>({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[p.next,Date.now(),p.id,p.old]})),'write');
 const written=batch.filter((p,j)=>results[j]?.rowsAffected===1);conflicts+=batch.length-written.length;
 if(written.length){const read=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id IN ('+written.map(()=>'?').join(',')+')',args:written.map(p=>p.id)})).rows;assert.equal(read.length,written.length);for(const x of read){const p=written.find(y=>y.id===x.id);assert.equal(x.data,p.next);updates++;descriptions+=Number(p.d);covers+=Number(p.c);}}
 console.log('EXISTING_RICH_WRITTEN',JSON.stringify({updates,descriptions,covers,conflicts}));
 }
}catch(e){errors++;console.log('EXISTING_RICH_BLOCKER',String(e.message).slice(0,500));}
finally{console.log('EXISTING_RICH_COMPLETE',JSON.stringify({before,after:await stats(),updates,descriptions,covers,conflicts,ambiguous,errors,scanned,authorScanned,deadlineReached:deadline()}));db.close?.();}
