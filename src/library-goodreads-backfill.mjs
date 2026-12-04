import {catalogueDB,storeWorks,authorKey,fold} from './cloud/catalogue.mjs';
import {normalizeGoodbooks} from './cloud/goodbooks.mjs';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const data=JSON.parse(await readFile('library-goodreads-backfill.json','utf8'));
const prior=JSON.parse(await readFile('library-priority-synopses.json','utf8'));
const mappings=new Map(data.prior.map(([t,id,isbn])=>[t.toLowerCase(),{id,isbn}]));
const entries=[...prior.map(([t,a,d,u])=>{const m=mappings.get(t.toLowerCase());assert(m,'Unmapped earlier synopsis');return [t,a,m.id,m.isbn,d,u]}),...data.additional];
const titleKey=t=>fold(String(t??'').replace(/\s*\([^()]*#\s*[\d.]+[^()]*\)\s*$/,''));
const key=(t,a)=>titleKey(t)+'|'+authorKey(a);
const substantial=d=>typeof d==='string'&&d.trim().length>=120&&!/^(?:no (?:additional |book )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(d.trim());
assert(entries.every(([t,a,id,isbn,d,u])=>t&&a&&/^\d+$/.test(id)&&substantial(d)&&/^https:\/\//.test(u)));
assert.equal(new Set(entries.map(x=>key(x[0],x[1]))).size,entries.length,'Duplicate candidate works');
const db=await catalogueDB();
const result={targeted:entries.length,inserted:0,updated:0,already:0,verified:0,conflicts:0};
try{
 const byKey=new Map(),byEdition=new Map();
 let after='';
 for(;;){
 const batch=(await db.execute({sql:'SELECT id,title,author_text,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT 500',args:[after]})).rows;
 if(!batch.length)break;
 for(const row of batch){after=row.id;let obj;try{obj=JSON.parse(row.data)}catch{continue}
 const names=[row.author_text,obj.author,...(Array.isArray(obj.authors)?obj.authors:[])].filter(Boolean);
 const keys=new Set([row.title,obj.title,obj.originalTitle].filter(Boolean).flatMap(t=>names.map(a=>key(t,a))));
 for(const k of keys){const list=byKey.get(k)||[];list.push({row,obj});byKey.set(k,list)}
 if(obj.goodreadsId)byEdition.set(String(obj.goodreadsId),{row,obj,keys});
 }
 }
 for(const [t,a,edition,isbn,description,url] of entries){
 const k=key(t,a);const id='grbook:'+edition;
 const same=byKey.get(k)||[],direct=byEdition.get(edition);
 if(direct&&!direct.keys.has(k)){result.conflicts++;continue}
 const target=direct||((same.length===1)?same[0]:null);
 if(!target&&same.length>1){result.conflicts++;continue}
 if(target){
 if(substantial(target.obj.description)){result.already++;result.verified++;continue}
 const next={...target.obj,description,descriptionSource:'Editorial synopsis',descriptionEvidence:{source:'editorial',url,goodreadsUrl:'https://www.goodreads.com/book/show/'+edition,verifiedAt:'2026-12-02'}};
 const changed=await db.execute({sql:'UPDATE catalogue_works SET data=? WHERE id=? AND data=?',args:[JSON.stringify(next),target.row.id,target.row.data]});if(changed.rowsAffected!==1){result.conflicts++;continue}
 const check=(await db.execute({sql:'SELECT data FROM catalogue_works WHERE id=?',args:[target.row.id]})).rows[0];
 assert.equal(JSON.parse(check.data).description,description);result.updated++;result.verified++;continue;
 }
 const occupied=(await db.execute({sql:'SELECT id FROM catalogue_works WHERE id=?',args:[id]})).rows;if(occupied.length){result.conflicts++;continue}
 // Use the existing importer solely as a record-shape adapter; never assert a fabricated Goodreads work ID or dataset provenance.
 const record=normalizeGoodbooks({work_id:edition,goodreads_book_id:edition,title:t,original_title:t,authors:a,isbn13:isbn});
 assert(record?.row&&record.row.title===t&&String(record.row.goodreadsId)===edition,'Catalogue normalization changed');
 record.row.workId=id;
 for(const field of ['sourceDataset','sourceLicense','sourceAttribution','cataloguePopularity','ratingsCount','averageRating'])delete record.row[field];
 Object.assign(record.row,{source:'Public bibliographic metadata',url:'https://www.goodreads.com/book/show/'+edition,description,descriptionSource:'Editorial synopsis',descriptionEvidence:{source:'editorial',url,goodreadsUrl:'https://www.goodreads.com/book/show/'+edition,verifiedAt:'2026-12-02'}});
 await storeWorks(db,[record]);
 const check=(await db.execute({sql:'SELECT title,author_text,data FROM catalogue_works WHERE id=?',args:[id]})).rows[0];
 assert(check,'Inserted catalogue row not found');const saved=JSON.parse(check.data);assert.equal(saved.description,description);assert.equal(String(saved.goodreadsId),edition);assert.equal(key(check.title,check.author_text),k);
 result.inserted++;result.verified++;
 }
 console.log('LIBRARY_GOODREADS_BACKFILL_RESULT '+JSON.stringify(result));
}finally{db.close?.()}
