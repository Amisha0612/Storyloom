import {createHash} from 'node:crypto';
import {exportClassificationIndex} from './classification-index-export.mjs';
import { cp, mkdir, readFile, writeFile, readdir, rm, access, mkdtemp, rename } from 'node:fs/promises';
import path from 'node:path';
import {execFileSync} from 'node:child_process';
const src='node_modules/pdfjs-dist', version='6.5.438';
const html=await readFile('index.html','utf8'), template=await readFile('sw.template.js','utf8');
const release=html.match(/<meta name="storyloom-release" content="([^"]+)"/);
if(!release||!template.includes("CACHE='"+release[1]+"@'")||html.split(release[1]).length<4)throw Error('Offline release metadata mismatch');
const installed=JSON.parse(await readFile(`${src}/package.json`,'utf8'));
if(installed.version!==version) throw Error('PDF engine version mismatch');
const lock='.storyloom-build-lock';await mkdir(lock);
let dist;const prior=path.join(lock,'previous-dist');let moved=false,published=false;
try{dist=await mkdtemp('.storyloom-build-');await exportClassificationIndex(dist);await mkdir(`${dist}/vendor/legacy`,{recursive:true});
for(const file of ['manifest.webmanifest','icon-192.png','icon-512.png','404.html']) await cp(file,`${dist}/${file}`);
const hostedHtml=process.env.VERCEL==='1'?html.replace('data-storyloom-pwa data-storyloom-cloud','data-storyloom-pwa data-storyloom-cloud data-storyloom-transport="vercel-direct"'):html;
if(process.env.VERCEL==='1'&&hostedHtml===html)throw Error('Vercel transport marker missing from source template');
await writeFile(`${dist}/index.html`,hostedHtml);

for(const folder of ['legacy/build','cmaps','standard_fonts','wasm','iccs']) {
 await access(`${src}/${folder}`); await cp(`${src}/${folder}`,`${dist}/vendor/${folder}`,{recursive:true,filter:p=>!p.endsWith('.map')});
}
await cp(`${src}/LICENSE`,`${dist}/vendor/LICENSE`);
for(const f of ['pdf.min.mjs','pdf.worker.min.mjs']) await access(`${dist}/vendor/legacy/build/${f}`);
async function walk(dir){let all=[];for(const e of await readdir(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory())all.push(...await walk(p));else all.push(path.relative(dist,p).split(path.sep).join('/'));}return all;}
const pdf=(await walk(`${dist}/vendor`)).sort();
await writeFile(`${dist}/pdf-cache-files.js`,'window.sl61oPdfCacheFiles='+JSON.stringify(pdf)+';\n');
const files=['./','index.html','404.html','manifest.webmanifest','icon-192.png','icon-512.png','pdf-cache-files.js','catalogue-classifications.json',...pdf];
const integrity={release:release[1],files:{}};
for(const name of files.filter(x=>x!=='./')){const bytes=await readFile(path.join(dist,name));integrity.files[name]={bytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')};}
const buildId=createHash('sha256').update(template).update(JSON.stringify(integrity.files)).digest('hex');
const worker=template.replace('/* PRECACHE */ []',JSON.stringify(files)).replace('/* INTEGRITY */ {}',JSON.stringify(integrity.files)).replace('/* BUILD_ID */ null',JSON.stringify(buildId));
await writeFile(`${dist}/sw.js`,worker);
const swBytes=Buffer.from(worker);integrity.files['sw.js']={bytes:swBytes.length,sha256:createHash('sha256').update(swBytes).digest('hex')};integrity.buildId=buildId;
await writeFile(`${dist}/release-integrity.json`,JSON.stringify(integrity,null,2)+'\n');
console.log(`Prepared ${files.length} offline files with PDF.js ${version}`);

execFileSync(process.execPath,['verify-build.mjs',dist],{stdio:'inherit'});
try{await rename('dist',prior);moved=true;}catch(e){if(e.code!=='ENOENT')throw e;}
try{await rename(dist,'dist');published=true;}catch(e){if(moved){await rename(prior,'dist');moved=false;}throw e;}
}finally{if(dist)await rm(dist,{recursive:true,force:true});if(!moved||published)await rm(lock,{recursive:true,force:true});}
