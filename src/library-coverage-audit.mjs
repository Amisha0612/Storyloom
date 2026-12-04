import {catalogueDB,fold,authorKey} from './cloud/catalogue.mjs';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const ids=JSON.parse(await readFile('library-gap-audit-ids.json','utf8'));
assert.equal(ids.length,103);
const db=await catalogueDB();
const substantial=d=>typeof d==='string'&&d.trim().length>=120&&!/^(?:no (?:additional |book )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(d.trim());
try{
 const old='217536270',alias='212127083';
 const rows=(await db.execute({sql:"SELECT id,title,author_text,data FROM catalogue_works WHERE id IN (?,?) OR json_extract(data,'$.goodreadsId') IN (?,?)",args:['grbook:'+old,'grbook:'+alias,old,alias]})).rows;
 const exact=rows.filter(r=>fold(r.title)==='quicksilver'&&authorKey(r.author_text)===authorKey('Callie Hart')&&substantial(JSON.parse(r.data).description));
 const original=exact.find(r=>String(JSON.parse(r.data).goodreadsId)===old);
 let aliasStatus='unresolved';
 if(exact.some(r=>String(JSON.parse(r.data).goodreadsId)===alias))aliasStatus='existing';
 else if(original&&rows.length===1){
  const links=(await db.execute({sql:'SELECT kind,value,work_id FROM catalogue_identifiers WHERE value IN (?,?)',args:[old,alias]})).rows;
  const kinds=[...new Set(links.filter(x=>x.value===old&&x.work_id===original.id&&/goodreads|^gr$/i.test(x.kind)).map(x=>x.kind))];
  if(kinds.length&&!links.some(x=>x.value===alias&&x.work_id!==original.id)){
   for(const kind of kinds)await db.execute({sql:'INSERT OR IGNORE INTO catalogue_identifiers(kind,value,work_id) VALUES (?,?,?)',args:[kind,alias,original.id]});
   const check=(await db.execute({sql:'SELECT kind,work_id FROM catalogue_identifiers WHERE value=?',args:[alias]})).rows;
   if(check.some(x=>kinds.includes(x.kind)&&x.work_id===original.id))aliasStatus='linked';
  }else if(!links.some(x=>x.value===alias&&x.work_id!==original.id))aliasStatus='same-title-author-match';
 }
 const direct=new Map(),work=new Map(),wanted=new Set(ids);let after='';
 for(;;){
  const page=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT 500',args:[after]})).rows;
  if(!page.length)break;
  for(const row of page){after=row.id;let v;try{v=JSON.parse(row.data)}catch{continue}if(!substantial(v.description))continue;work.set(row.id,true);const id=String(v.goodreadsId??'');if(wanted.has(id))direct.set(id,true);}
 }
 const links=(await db.execute({sql:'SELECT kind,value,work_id FROM catalogue_identifiers WHERE value IN ('+ids.map(()=>'?').join(',')+')',args:ids})).rows;
 for(const x of links){if(/goodreads|^gr$/i.test(x.kind)&&work.has(x.work_id))direct.set(x.value,true);}
 const unresolved=ids.filter(id=>!direct.has(id));
 console.log('LIBRARY_FINAL_GAP_AUDIT '+JSON.stringify({targeted:ids.length,verifiedById:ids.length-unresolved.length,unresolvedIds:unresolved,quicksilverAlias:aliasStatus}));
}finally{db.close?.()}
