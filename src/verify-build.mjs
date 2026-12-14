import {createHash} from 'node:crypto';
import {readFile,lstat,realpath,readdir} from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
const core=['index.html','404.html','manifest.webmanifest','icon-192.png','icon-512.png','pdf-cache-files.js','sw.js','catalogue-classifications.json'];
const safeName=name=>typeof name==='string'&&name.length<=512&&!name.includes('\\')&&!name.startsWith('/')&&name.split('/').every(x=>x&&x!=='.'&&x!=='..'&&!x.startsWith('.'));
export async function verifyBuild(directory='dist'){
 const root=await realpath(directory);
 const classification=JSON.parse((await bytes('catalogue-classifications.json')).toString('utf8'));
 assert(classification.version===1&&Array.isArray(classification.labels)&&Array.isArray(classification.rows),'Invalid classification index');
 assert(classification.labels.every(v=>typeof v==='string'&&v.trim()&&v.length<=100),'Invalid classification labels');
 assert(classification.rows.every(r=>Array.isArray(r)&&r.length===9&&r.slice(0,5).every(v=>typeof v==='string')&&r.slice(5).every(g=>Array.isArray(g)&&g.every(i=>Number.isInteger(i)&&i>=0&&i<classification.labels.length))),'Invalid classification rows');
 if(process.env.VERCEL==='1')assert(classification.rows.length>0,'Empty hosted classification index');

 async function bytes(name){assert(safeName(name),'Invalid asset path');const requested=path.join(root,name);const resolved=await realpath(requested);assert.equal(resolved,requested,'Symlink or redirected asset: '+name);const s=await lstat(requested);assert(s.isFile()&&s.size>0,'Missing or empty asset: '+name);return readFile(requested);}
 const text=(await bytes('pdf-cache-files.js')).toString('utf8');assert(text.startsWith('window.sl61oPdfCacheFiles='),'Invalid PDF asset inventory');const files=JSON.parse(text.slice(text.indexOf('=')+1).trim().replace(/;$/, ''));
 assert(Array.isArray(files)&&files.length>10&&files.length<=10000,'Missing or oversized PDF assets');assert(files.every(n=>safeName(n)&&n.startsWith('vendor/'))&&new Set(files).size===files.length,'Invalid or duplicate PDF asset path');
 for(const name of ['vendor/legacy/build/pdf.min.mjs','vendor/legacy/build/pdf.worker.min.mjs','vendor/LICENSE'])assert(files.includes(name),name+' not listed');
 for(const folder of ['cmaps','standard_fonts','wasm','iccs'])assert(files.some(x=>x.startsWith('vendor/'+folder+'/')),folder+' empty');
 const html=(await bytes('index.html')).toString('utf8'),sw=(await bytes('sw.js')).toString('utf8');assert(html.includes('data-storyloom-pwa'));const release=html.match(/<meta name="storyloom-release" content="([^"]+)"\s*\/?>/);assert(release,'Missing release metadata');assert(sw.includes("CACHE='"+release[1]+"@'"),'Service worker release mismatch');assert(html.split(release[1]).length>=4,'Offline readiness release mismatch');
 const manifest=JSON.parse((await bytes('manifest.webmanifest')).toString('utf8'));assert(Array.isArray(manifest.icons)&&manifest.icons.length>0,'Missing icons');for(const icon of manifest.icons)assert(core.includes(icon.src.replace(/^\.\//,''))&&['icon-192.png','icon-512.png'].includes(icon.src.replace(/^\.\//,'')),'Unexpected icon path');
 const integrity=JSON.parse((await bytes('release-integrity.json')).toString('utf8'));assert.equal(integrity.release,release[1]);assert.match(integrity.buildId,/^[0-9a-f]{64}$/);assert(sw.includes(JSON.stringify(integrity.buildId)),'Worker build identity mismatch');
 const expected=[...files,...core].sort();assert.deepEqual(Object.keys(integrity.files).sort(),expected,'Integrity inventory mismatch');
 for(const name of expected){if(name!=='sw.js')assert(sw.includes(JSON.stringify(name)),name+' not precached');const data=await bytes(name),record=integrity.files[name];assert(Number.isSafeInteger(record.bytes)&&record.bytes>0&&/^[a-f0-9]{64}$/.test(record.sha256),'Invalid integrity record');assert.equal(data.length,record.bytes,name+' size mismatch');assert.equal(createHash('sha256').update(data).digest('hex'),record.sha256,name+' integrity mismatch');}
 const workerInventory={...integrity.files};delete workerInventory['sw.js'];assert(sw.includes(JSON.stringify(workerInventory)),'Worker integrity inventory mismatch');
 // A valid manifest alone is not enough: an unlisted file could be served by
 // static hosting or accidentally contain a private export. Reject the entire tree.
 const allowed=new Set([...expected,'release-integrity.json']);const directories=new Set();for(const name of allowed){const parts=name.split('/');for(let i=1;i<parts.length;i++)directories.add(parts.slice(0,i).join('/'));}
 async function exactTree(dir,prefix=''){for(const entry of await readdir(dir,{withFileTypes:true})){const name=prefix+entry.name;assert(!entry.isSymbolicLink(),'Symlink in release tree: '+name);if(entry.isDirectory()){assert(directories.has(name),'Unexpected release directory: '+name);await exactTree(path.join(dir,entry.name),name+'/');}else assert(entry.isFile()&&allowed.has(name),'Unexpected release file: '+name);}}
 await exactTree(root);
 return {release:release[1],buildId:integrity.buildId,pdfAssets:files.length,verifiedFiles:expected.length,assetNames:[...allowed]};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){const r=await verifyBuild(process.argv[2]||'dist');console.log('Production asset manifest and cache verification passed: '+r.pdfAssets+' PDF assets');console.log('Release integrity verified: '+r.verifiedFiles+' files');}
