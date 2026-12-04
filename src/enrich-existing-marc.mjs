import {catalogueDB,fold} from './cloud/catalogue.mjs';
import {mkdtemp,rm} from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pipeline} from 'node:stream/promises';
import {Readable} from 'node:stream';
import {spawn} from 'node:child_process';
import assert from 'node:assert/strict';
const db=await catalogueDB(),dir=await mkdtemp(join(tmpdir(),'storyloom-marc-'));
const stats=async()=>({...((await db.execute("SELECT COUNT(*) books,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 THEN 1 ELSE 0 END) descriptions,SUM(CASE WHEN trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) coverReferences,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 AND trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) both FROM catalogue_works")).rows[0])});
const xml=v=>String(v||'').replace(/&#(x[0-9a-f]+|\d+);/gi,(_,n)=>{try{return String.fromCodePoint(n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n))}catch{return ''}}).replace(/&(amp|lt|gt|quot|apos);/g,(_,n)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[n])).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const substantial=s=>typeof s==='string'&&s.trim().length>=120&&!/^(?:no (?:book |additional )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(s.trim());
const tag=(record,t)=>[...record.matchAll(new RegExp('<(?:[\\w-]+:)?datafield\\b[^>]*\\btag=["\\\']'+t+'["\\\'][^>]*>([\\s\\S]*?)<\\/(?:[\\w-]+:)?datafield>','gi'))].map(m=>m[1]);
const sub=(field,c)=>[...String(field||'').matchAll(new RegExp('<(?:[\\w-]+:)?subfield\\b[^>]*\\bcode=["\\\']'+c+'["\\\'][^>]*>([\\s\\S]*?)<\\/(?:[\\w-]+:)?subfield>','gi'))].map(m=>xml(m[1]));
let before=await stats(),scanned=0,matched=0,updated=0,descriptions=0,covers=0,conflicts=0,errors=0,ambiguous=0,archive='';
console.log('MARC_RICH_BEFORE',JSON.stringify(before));
try {
 const targets=new Map();let cursor='';
 while(true){const rows=(await db.execute({sql:"SELECT id,title,author_text,data FROM catalogue_works WHERE id LIKE 'pg:%' AND id>? ORDER BY id LIMIT 500",args:[cursor]})).rows;if(!rows.length)break;for(const r of rows){cursor=r.id;if(!/^pg:\d+$/.test(r.id))continue;const d=JSON.parse(r.data);if(substantial(d.description)&&d.coverUrl)continue;targets.set(r.id.slice(3),{...r,d});}}
 console.log('MARC_RICH_TARGETS',JSON.stringify({count:targets.size,target:2000}));
 const path=join(dir,'pgmarc.xml.zip');
 for(const u of ['https://www.gutenberg.org/cache/epub/feeds/pgmarc.xml.zip','https://gutenberg.pglaf.org/cache/epub/feeds/pgmarc.xml.zip']){
 try{const response=await fetch(u,{signal:AbortSignal.timeout(105000)});if(!response.ok)throw Error('HTTP '+response.status);await pipeline(Readable.fromWeb(response.body),createWriteStream(path));archive=u;break;}catch(e){console.log('MARC_RICH_SOURCE_ERROR',u,String(e.message).slice(0,200));}}
 if(!archive)throw Error('Both official MARC sources unavailable');
 console.log('MARC_RICH_ARCHIVE_DOWNLOADED',archive);
 const child=spawn('unzip',['-p',path],{stdio:['ignore','pipe','pipe']});let err='';child.stderr.on('data',b=>err+=String(b).slice(0,500));const closed=new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',code=>code===0?resolve():reject(Error('unzip '+code+' '+err)))});
 let buf='',patches=[],seen=new Set();child.stdout.setEncoding('utf8');
 function parse(record){scanned++;
 const links=tag(record,'856').flatMap(f=>sub(f,'u'));
 const ids=[...new Set(links.map(u=>u.match(/^https?:\/\/(?:www\.)?gutenberg\.org\/(?:ebooks|etext|files)\/(\d+)(?:[/?#.]|$)/i)?.[1]).filter(Boolean))];
 if(ids.length!==1)return;const id=ids[0],t=targets.get(id);if(!t||seen.has(id))return;
 const field=tag(record,'245')[0];const a=sub(field,'a').join(' '),b=sub(field,'b').join(' '),n=sub(field,'n').join(' '),p=sub(field,'p').join(' ');
 const titles=[a,[a,b].join(' '),[a,n,p,b].join(' '),[a,b,n,p].join(' ')].map(fold);
 if(!titles.includes(fold(t.title))){ambiguous++;return;}
 // Only explicit matching ebook links and titles; no inference from similar titles.
 const rights=tag(record,'540').flatMap(f=>sub(f,'a')).join(' ');
 if(/\b(?:copyrighted|copyright restrictions)\b/i.test(rights)&&!/not copyrighted|no copyright restrictions/i.test(rights))return;
 matched++;seen.add(id);
 const summaries=tag(record,'520').flatMap(f=>[...sub(f,'a'),...sub(f,'b')]).map(v=>v.replace(/\s*\(This is an automatically generated summary\.\)\s*$/i,'').trim()).filter(substantial);
 const summary=summaries.sort((x,y)=>y.length-x.length)[0];
 const next={...t.d},evidence={source:'Project Gutenberg official MARC catalogue',archive,url:'https://www.gutenberg.org/ebooks/'+id,match:'exact ebook ID in MARC URL plus normalized title',method:'source-supplied catalogue synopsis; may be automated, not a publisher blurb'};
 let d=false,c=false;
 if(!substantial(next.description)&&summary){next.description=summary.slice(0,3500);next.descriptionEvidence=evidence;d=true;}
 if(!next.coverUrl){const cover=links.find(u=>new RegExp('^https?://www\\.gutenberg\\.org/(?:ebooks/'+id+'\\.cover\\.medium|cache/epub/'+id+'/pg'+id+'\\.cover\\.medium\\.jpg)$','i').test(u));if(cover){next.coverUrl=cover.replace(/^http:/,'https:');next.coverEvidence={...evidence,method:'explicit edition cover URL in catalogue; image availability not individually checked'};c=true;}}
 if(d||c)patches.push({id:t.id,old:t.data,next:JSON.stringify(next),d,c});
 }
 for await(const chunk of child.stdout){buf+=chunk;const re=/<\/(?:[\w-]+:)?record\s*>/i;while(true){const m=re.exec(buf);if(!m)break;const end=m.index+m[0].length;const block=buf.slice(0,end);buf=buf.slice(end);const start=block.search(/<(?:[\w-]+:)?record(?:\s|>)/i);if(start>=0)parse(block.slice(start));if(scanned&&scanned%10000===0)console.log('MARC_RICH_SCAN',JSON.stringify({scanned,matched,patches:patches.length,ambiguous}));}if(buf.length>2000000)throw Error('Unexpected XML record size');}
 await closed;console.log('MARC_RICH_PLAN',JSON.stringify({scanned,matched,patches:patches.length,ambiguous}));
 for(let i=0;i<patches.length;i+=60){const batch=patches.slice(i,i+60),res=await db.batch(batch.map(p=>({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[p.next,Date.now(),p.id,p.old]})),'write');const written=batch.filter((p,j)=>res[j]?.rowsAffected===1);conflicts+=batch.length-written.length;if(written.length){const rows=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id IN ('+written.map(()=>'?').join(',')+')',args:written.map(p=>p.id)})).rows;assert.equal(rows.length,written.length);for(const r of rows){const p=written.find(x=>x.id===r.id);assert.equal(r.data,p.next);updated++;descriptions+=Number(p.d);covers+=Number(p.c);}}console.log('MARC_RICH_WRITTEN',JSON.stringify({updated,descriptions,covers,conflicts}));}
}catch(e){errors++;console.log('MARC_RICH_BLOCKER',String(e.message).slice(0,500));}
finally{console.log('MARC_RICH_COMPLETE',JSON.stringify({before,after:await stats(),updated,descriptions,covers,conflicts,errors,scanned,matched,ambiguous}));await rm(dir,{recursive:true,force:true});db.close?.();}
