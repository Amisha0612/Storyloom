import {createRemoteClient} from './cloud/turso-db.mjs';
import {readFile} from 'node:fs/promises';
const entries=JSON.parse(await readFile('library-priority-synopses.json','utf8'));
const fold=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const title=v=>fold(String(v??'').replace(/\s*\([^()]*#\s*[\d.]+[^()]*\)\s*$/,''));
const valid=d=>typeof d==='string'&&d.trim().length>=120&&!/^(?:no (?:additional |book )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(d.trim());
const db=await createRemoteClient();
let matched=0,already=0,written=0,verified=0;const unmatched=[];
try{
 const found=new Map(entries.map(x=>[title(x[0])+'|'+fold(x[1]),[]]));
 let after='';
 for(;;){const page=(await db.execute({sql:'SELECT id,title,author_text,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT 500',args:[after]})).rows;if(!page.length)break;
 for(const row of page){after=row.id;let data;try{data=JSON.parse(row.data)}catch{continue}
 const names=[row.author_text,data.author,...(Array.isArray(data.authors)?data.authors:[])].filter(x=>typeof x==='string');
 const titles=[row.title,data.title,data.originalTitle].filter(x=>typeof x==='string');
 const keys=new Set(titles.flatMap(t=>names.map(a=>title(t)+'|'+fold(a))));
 for(const key of keys)if(found.has(key))found.get(key).push({row,data});
 }}
 for(const [t,a,description,url] of entries){const candidates=found.get(title(t)+'|'+fold(a))||[];if(!candidates.length){unmatched.push(t);continue;}matched++;
 for(const {row,data} of candidates){if(valid(data.description)){already++;continue;}
 const next={...data,description,descriptionSource:'Source-verified editorial synopsis',descriptionEvidence:{source:'editorial',url,method:'original summary from identified author or publisher listing',verifiedAt:'2026-12-02'}};
 const change=await db.execute({sql:'UPDATE catalogue_works SET data=? WHERE id=? AND data=?',args:[JSON.stringify(next),row.id,row.data]});
 if(change.rowsAffected===1){written++;const check=(await db.execute({sql:'SELECT data FROM catalogue_works WHERE id=?',args:[row.id]})).rows[0];if(JSON.parse(check.data).description===description)verified++;else throw Error('Synopsis readback mismatch');}
 }}
 console.log('LIBRARY_PRIORITY_SYNOPSIS_RESULT '+JSON.stringify({targetedWorks:entries.length,matchedWorks:matched,alreadyDescribedRecords:already,updatedRecords:written,verifiedRecords:verified,unmatchedWorks:unmatched.length}));
}finally{db.close?.();}
