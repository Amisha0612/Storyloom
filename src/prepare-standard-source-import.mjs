import {readFileSync,writeFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';
if(process.env.VERCEL==='1'&&process.env.VERCEL_ENV==='production'){
 const p='standard-rich-catalogue.mjs';let s=readFileSync(p,'utf8');
 const a=s.indexOf('let feed;'),b=s.indexOf('const candidates=',a);if(a<0||b<=a)throw Error('Source anchor missing');
 s=s.slice(0,a)+String.raw`
 const repoResp=await fetch('https://api.github.com/orgs/standardebooks/repos?per_page=100&type=public&sort=created&direction=desc',{headers:{'User-Agent':'Storyloom catalogue import','Accept':'application/vnd.github+json'},signal:AbortSignal.timeout(20000)});
 if(!repoResp.ok)throw Error('Public source repository list HTTP '+repoResp.status);
 const repos=(await repoResp.json()).filter(x=>!x.private&&!x.fork&&!x.archived&&/standard ebooks edition/i.test(x.description||'')&&/^[a-z0-9-]+_[a-z0-9_-]+$/.test(x.name)).slice(0,65);
 const records=[];let requests=1,sourceErrors=0;
 const decode=v=>String(v||'').replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,'$1').replace(/&(?:amp|lt|gt|quot|apos|nbsp|#39);/g,x=>({'&amp;':'&','&lt;':'<','&gt;':'>','&quot;':'"','&apos;':"'",'&#39;':"'",'&nbsp;':' '})[x]).replace(/&#(x[0-9a-f]+|\d+);/gi,(_,x)=>{const n=x[0].toLowerCase()==='x'?parseInt(x.slice(1),16):Number(x);return n>0&&n<=0x10ffff?String.fromCodePoint(n):''});
 const clean=v=>decode(decode(v)).replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();
 const tag=(xml,k)=>[...xml.matchAll(new RegExp('<'+k+'(?:\\s[^>]*)?>([\\s\\S]*?)</'+k+'>','g'))].map(m=>clean(m[1])).filter(Boolean);
 async function load(repo){
  try{
   const raw='https://raw.githubusercontent.com/standardebooks/'+repo.name+'/'+repo.default_branch+'/';
   requests++;const response=await fetch(raw+'src/epub/content.opf',{signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error('OPF HTTP '+response.status);const xml=await response.text();
   const title=tag(xml,'dc:title')[0],authors=tag(xml,'dc:creator'),identifier=tag(xml,'dc:identifier').find(x=>x.startsWith('https://standardebooks.org/ebooks/')||x.startsWith('url:https://standardebooks.org/ebooks/'))?.replace(/^url:/,'');
   const meta=[...xml.matchAll(/<meta\b[^>]*\bproperty=["'](?:se:long-description|schema:abstract)["'][^>]*>([\s\S]*?)<\/meta>/g)].map(m=>clean(m[1]));
   const description=meta.find(substantial)||tag(xml,'dc:description').find(substantial);
   if(!title||!authors.length||!identifier||!description||!tag(xml,'dc:language').some(x=>/^en(?:-|$)/i.test(x)))return;
   // Check the actual source jacket, not a guessed ISBN image.
   requests++;const image=raw+'images/cover.jpg';const cover=await fetch(image,{method:'HEAD',signal:AbortSignal.timeout(12000)});
   if(!cover.ok||!/^image\/jpeg/i.test(cover.headers.get('content-type')||'')||Number(cover.headers.get('content-length')||0)<2000)return;
   records.push({metadata:{title,author:authors,identifier,description,subject:tag(xml,'dc:subject')},images:[{href:image}]});
  }catch(e){sourceErrors++;if(sourceErrors<=5)console.log('SE_REPO_ERROR',repo.name,e.message);}
 }
 for(let i=0;i<repos.length;i+=5){await Promise.all(repos.slice(i,i+5).map(load));await new Promise(r=>setTimeout(r,400));}
 console.log('SE_REPOS_READ',JSON.stringify({repos:repos.length,records:records.length,sourceErrors,requests}));
 `+s.slice(b);
 s=s.replace("arr(p.images).map(l=>url(l.href)).find(u=>/\\/ebooks\\/.+\\.(?:jpg|jpeg|png)(?:\\?.*)?$/i.test(u))","arr(p.images).map(l=>String(l.href||'')).find(u=>/^https:\\/\\/raw\\.githubusercontent\\.com\\/standardebooks\\/[a-z0-9_-]+\\/[^/]+\\/images\\/cover\\.jpg$/i.test(u))");
 s=s.replace("x.coverUrl.startsWith(base+'/')","x.coverUrl.startsWith('https://raw.githubusercontent.com/standardebooks/')");
 s=s.replaceAll("source-listed artwork; URL not individually tested","source-listed edition cover art; JPEG HTTP verified");
 if(!s.includes("raw.githubusercontent.com/standardebooks/")||!s.includes("SE_REPOS_READ"))throw Error('Source cover anchor missing');
 writeFileSync(p,s);
 execFileSync(process.execPath,[p],{stdio:'inherit'});
}
await import('./prepare-discover-groups.mjs');
