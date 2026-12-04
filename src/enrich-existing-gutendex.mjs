import {catalogueDB,fold} from './cloud/catalogue.mjs';
import assert from 'node:assert/strict';
const db=await catalogueDB(),start=Date.now(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const stats=async()=>({...((await db.execute("SELECT COUNT(*) books,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 THEN 1 ELSE 0 END) descriptions,SUM(CASE WHEN trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) coverReferences,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 AND trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) both FROM catalogue_works")).rows[0])});
const substantial=v=>typeof v==='string'&&v.trim().length>=120&&!/^(?:no (?:book |additional )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(v.trim());
const clean=v=>String(v||'').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
let before=await stats(),updated=0,descriptions=0,covers=0,conflicts=0,matched=0,requests=0,errors=0,skipped=0,blocker='';
console.log('GUTENDEX_RICH_BEFORE',JSON.stringify(before));
try{
 const targets=new Map();let cursor='';
 while(true){const rows=(await db.execute({sql:"SELECT id,title,author_text,data FROM catalogue_works WHERE id LIKE 'pg:%' AND id>? ORDER BY id LIMIT 500",args:[cursor]})).rows;if(!rows.length)break;for(const r of rows){cursor=r.id;if(!/^pg:\d+$/.test(r.id))continue;const d=JSON.parse(r.data);if(substantial(d.description)&&d.coverUrl)continue;targets.set(Number(r.id.slice(3)),{...r,d});}}
 console.log('GUTENDEX_RICH_TARGETS',JSON.stringify({count:targets.size,target:2000}));
 const ids=[...targets.keys()];
 for(let i=0;i<ids.length&&Date.now()-start<360000&&requests<110;i+=32){
 const batch=ids.slice(i,i+32),url=new URL('https://gutendex.com/books/');url.searchParams.set('ids',batch.join(','));url.searchParams.set('copyright','false');
 let result;try{requests++;const res=await fetch(url,{signal:AbortSignal.timeout(12000),headers:{accept:'application/json'}});if(!res.ok){blocker='Gutendex HTTP '+res.status;throw Error(blocker);}result=await res.json();assert(Array.isArray(result.results)&&result.results.length<=32,'Unexpected source format');}catch(e){errors++;console.log('GUTENDEX_RICH_SOURCE_ERROR',String(e.message).slice(0,200));if(errors>=2||blocker)break;await sleep(1500);continue;}
 const patches=[];
 for(const b of result.results){const t=targets.get(b.id);if(!t||!batch.includes(b.id)||b.copyright!==false||fold(b.title)!==fold(t.title)||b.media_type!=='Text'||!b.languages?.includes('en')){skipped++;continue;}
 matched++;const next={...t.d},evidence={source:'Project Gutenberg catalogue via Gutendex',url:'https://www.gutenberg.org/ebooks/'+b.id,match:'exact ebook identifier and normalized title',retrievedAt:new Date().toISOString()};
 let d=false,c=false;
 const desc=(Array.isArray(b.summaries)?b.summaries:[]).map(clean).filter(s=>substantial(s)&&s.length>=300&&!/copyright notice|project gutenberg license|no summary available/i.test(s)).sort((a,b)=>b.length-a.length)[0];
 if(!substantial(next.description)&&desc){next.description=desc.slice(0,3500);next.descriptionEvidence={...evidence,method:'source-supplied catalogue summary; may be automated'};d=true;}
 const link=b.formats?.['image/jpeg'];if(!next.coverUrl&&typeof link==='string'){let u;try{u=new URL(link);}catch{}if(u&&['www.gutenberg.org','gutenberg.org'].includes(u.hostname)&&new RegExp('^/(?:ebooks/'+b.id+'\\.cover\\.(?:medium|small)|cache/epub/'+b.id+'/pg'+b.id+'\\.cover\\.(?:medium|small)\\.jpg)$','i').test(u.pathname)){u.protocol='https:';next.coverUrl=u.href;next.coverEvidence={...evidence,method:'source-listed edition image URL; may be generated cover; availability not individually checked'};c=true;}}
 if(d||c)patches.push({id:t.id,old:t.data,next:JSON.stringify(next),d,c});}
 if(patches.length){const res=await db.batch(patches.map(p=>({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[p.next,Date.now(),p.id,p.old]})),'write');const written=patches.filter((p,j)=>res[j]?.rowsAffected===1);conflicts+=patches.length-written.length;if(written.length){const read=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id IN ('+written.map(()=>'?').join(',')+')',args:written.map(p=>p.id)})).rows;assert.equal(read.length,written.length);for(const r of read){const p=written.find(x=>x.id===r.id);assert.equal(r.data,p.next);updated++;descriptions+=Number(p.d);covers+=Number(p.c);}}}
 console.log('GUTENDEX_RICH_WRITTEN',JSON.stringify({requests,matched,updated,descriptions,covers,conflicts,skipped}));await sleep(1250);
 }
}catch(e){errors++;blocker=String(e.message).slice(0,300);console.log('GUTENDEX_RICH_BLOCKER',blocker);}
finally{console.log('GUTENDEX_RICH_COMPLETE',JSON.stringify({before,after:await stats(),updated,descriptions,covers,conflicts,matched,requests,skipped,errors,blocker}));db.close?.();}
