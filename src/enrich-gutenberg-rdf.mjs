import {catalogueDB,fold} from './cloud/catalogue.mjs';
import {mkdtemp,rm} from 'node:fs/promises';
import {createWriteStream} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pipeline} from 'node:stream/promises';
import {Readable} from 'node:stream';
import {spawn,execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const archive='https://www.gutenberg.org/cache/epub/feeds/rdf-files.tar.bz2';
const db=await catalogueDB();const dir=await mkdtemp(join(tmpdir(),'storyloom-pg-'));
const substantial=v=>typeof v==='string'&&v.trim().length>=120&&!/^(?:no (?:book |additional )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(v.trim());
const present=v=>typeof v==='string'&&v.trim()!=='';
const stats=async()=>({...((await db.execute("SELECT COUNT(*) books,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 THEN 1 ELSE 0 END) descriptions,SUM(CASE WHEN trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) coverReferences,SUM(CASE WHEN length(trim(COALESCE(json_extract(data,'$.description'),'')))>=120 AND trim(COALESCE(json_extract(data,'$.coverUrl'),''))<>'' THEN 1 ELSE 0 END) both FROM catalogue_works")).rows[0])});
const xml=v=>String(v||'').replace(/&#(x[0-9a-f]+|\d+);/gi,(_,n)=>{try{return String.fromCodePoint(n[0].toLowerCase()==='x'?parseInt(n.slice(1),16):Number(n))}catch{return ''}}).replace(/&(amp|lt|gt|quot|apos);/g,(_,n)=>({amp:'&',lt:'<',gt:'>',quot:'"',apos:"'"}[n])).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
const target=new Map();let before=await stats(),updates=0,descriptions=0,covers=0,conflicts=0,scanned=0,mismatches=0,errors=0,found=0;
console.log('PG_RICH_BEFORE',JSON.stringify(before));
try{
 const rows=(await db.execute("SELECT id,title,author_text,data FROM catalogue_works WHERE id LIKE 'pg:%'")).rows;
 for(const x of rows){if(!/^pg:\d+$/.test(x.id))continue;const data=JSON.parse(x.data);if(substantial(data.description)&&present(data.coverUrl))continue;target.set(x.id.slice(3),{...x,parsed:data});}
 console.log('PG_RICH_TARGETS',JSON.stringify({count:target.size,pgRows:rows.length,target:2000}));
 const path=join(dir,'rdf.tar.bz2');let result=await fetch(archive,{signal:AbortSignal.timeout(180000)});if(!result.ok)throw Error('Gutenberg archive HTTP '+result.status);assert(result.body);await pipeline(Readable.fromWeb(result.body),createWriteStream(path));console.log('PG_RICH_ARCHIVE_DOWNLOADED');
 // Parse the official bulk tar stream; never crawl individual book pages.
 const child=spawn('bzip2',['-dc',path],{stdio:['ignore','pipe','pipe']});let err='';child.stderr.on('data',b=>err+=String(b).slice(0,500));const closed=new Promise((resolve,reject)=>{child.on('error',reject);child.on('close',code=>code===0?resolve():reject(Error('bzip2 '+code+' '+err)))});
 let buf=Buffer.alloc(0),remaining=0,padding=0,current=null,parts=[],patches=[];
 function parseBook(id,raw){
  const t=target.get(id);if(!t)return;found++;
  const record=raw.match(/<pgterms:ebook\b[^>]*rdf:about=["'](?:https?:\/\/www\.gutenberg\.org\/)?ebooks\/(\d+)["'][^>]*>/i);
  if(!record||record[1]!==id){mismatches++;return;}
  const title=xml(raw.match(/<dcterms:title(?:\s[^>]*)?>([\s\S]*?)<\/dcterms:title>/i)?.[1]);if(!title||fold(title)!==fold(t.title)){mismatches++;return;}
  const rights=xml(raw.match(/<dcterms:rights(?:\s[^>]*)?>([\s\S]*?)<\/dcterms:rights>/i)?.[1]);if(!/public domain|not copyrighted/i.test(rights)||/copyrighted\s+in/i.test(rights)&&!/not copyrighted/i.test(rights))return;
  const description=xml(raw.match(/<pgterms:marc520(?:\s[^>]*)?>([\s\S]*?)<\/pgterms:marc520>/i)?.[1]);const p={...t.parsed},source={source:'Project Gutenberg official bibliographic catalogue',url:'https://www.gutenberg.org/ebooks/'+id,archive,match:'exact Project Gutenberg ebook identifier and normalized title',rights};
  let d=false,c=false;
  if(!substantial(p.description)&&substantial(description)){p.description=description.slice(0,3500);p.descriptionEvidence={...source,method:'source-provided automated summary, not publisher text'};d=true;}
  if(!present(p.coverUrl)){
   const links=[...raw.matchAll(/rdf:about=["']([^"']+)["']/gi)].map(m=>xml(m[1]));
   const cover=links.find(x=>new RegExp('^https?://www\\\\.gutenberg\\\\.org/(?:ebooks/'+id+'\\\\.cover\\\\.medium|cache/epub/'+id+'/pg'+id+'\\\\.cover\\\\.medium\\\\.jpg)$','i').test(x));
   if(cover){p.coverUrl=cover.replace(/^http:/,'https:');p.coverEvidence={...source,method:'official ebook-linked medium cover, may be generated edition cover; image availability not individually checked'};c=true;}
  }
  if(d||c)patches.push({id:t.id,old:t.data,next:JSON.stringify(p),d,c});
 }
 for await(const chunk of child.stdout){
  buf=buf.length?Buffer.concat([buf,chunk]):chunk;
  while(buf.length){
   if(remaining){const take=Math.min(remaining,buf.length);if(current)parts.push(Buffer.from(buf.subarray(0,take)));buf=buf.subarray(take);remaining-=take;if(remaining)break;if(current){parseBook(current,Buffer.concat(parts).toString('utf8'));current=null;parts=[];}continue;}
   if(padding){const take=Math.min(padding,buf.length);buf=buf.subarray(take);padding-=take;if(padding)break;continue;}
   if(buf.length<512)break;const h=buf.subarray(0,512);buf=buf.subarray(512);if(h.every(x=>x===0))continue;
   const name=h.subarray(0,100).toString().split('\0')[0];const size=parseInt(h.subarray(124,136).toString().replace(/\0/g,'').trim()||'0',8);assert(Number.isSafeInteger(size)&&size>=0,'Bad tar header');remaining=size;padding=(512-size%512)%512;const m=name.match(/(?:^|\/)pg(\d+)\.rdf$/i);if(m){scanned++;if(target.has(m[1])&&size>0&&size<2000000)current=m[1];}if(scanned&&scanned%10000===0&&m)console.log('PG_RICH_SCAN',JSON.stringify({scanned,found,patches:patches.length,mismatches}));
  }
 }
 await closed;console.log('PG_RICH_PLAN',JSON.stringify({scanned,found,patches:patches.length,mismatches}));
 for(let i=0;i<patches.length;i+=60){const batch=patches.slice(i,i+60);const results=await db.batch(batch.map(p=>({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[p.next,Date.now(),p.id,p.old]})),'write');const written=batch.filter((p,j)=>results[j]?.rowsAffected===1);conflicts+=batch.length-written.length;if(written.length){const actual=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id IN ('+written.map(()=>'?').join(',')+')',args:written.map(p=>p.id)})).rows;assert.equal(actual.length,written.length);for(const row of actual){const p=written.find(x=>x.id===row.id);assert.equal(row.data,p.next);updates++;descriptions+=Number(p.d);covers+=Number(p.c);}}console.log('PG_RICH_WRITTEN',JSON.stringify({updates,descriptions,covers,conflicts}));}
}catch(e){errors++;console.log('PG_RICH_BLOCKER',String(e.message).slice(0,600));}
finally{console.log('PG_RICH_COMPLETE',JSON.stringify({before,after:await stats(),updates,descriptions,covers,conflicts,errors,scanned,found,mismatches}));await rm(dir,{recursive:true,force:true});db.close?.();}
