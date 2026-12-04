import {readFile,writeFile,rename,lstat,unlink} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {randomUUID} from 'node:crypto';
const root=path.dirname(fileURLToPath(import.meta.url)), target=path.resolve(root,'../index.html');
const mode=process.argv[2]||'--check';
if(!['--check','--write'].includes(mode)||process.argv.length>3)throw Error('Usage: node source/assemble.mjs [--check|--write]');
async function regular(file){const s=await lstat(file);if(!s.isFile()||s.isSymbolicLink())throw Error('Expected a regular file: '+file);return readFile(file,'utf8');}
const manifest=JSON.parse(await regular(path.join(root,'parts.json'))), template=await regular(path.join(root,'template.html'));
if(manifest.schema!==1||!Array.isArray(manifest.parts)||!manifest.parts.length||manifest.parts.length>500)throw Error('Invalid source manifest');
const seen=new Set(), parts=new Map();
for(const p of manifest.parts){
 if(!p||!['style','script'].includes(p.kind)||!/^SL_SOURCE_SLOT_[0-9]{3}$/.test(p.slot)||! /^(styles|scripts)\/[0-9]{3}-[a-zA-Z0-9_-]+\.(css|js|mjs|json|txt)$/.test(p.file)||seen.has(p.file)||parts.has(p.slot))throw Error('Invalid or duplicate source part');
 const dir=p.kind==='style'?'styles/':'scripts/';if(!p.file.startsWith(dir))throw Error('Incorrect part type');
 seen.add(p.file);const folder=await lstat(path.join(root,dir));if(!folder.isDirectory()||folder.isSymbolicLink())throw Error('Invalid source directory');
 const data=await regular(path.join(root,p.file));if(new RegExp('</'+p.kind+'[\\s/>]','i').test(data))throw Error('Raw closing HTML tag inside '+p.file);
 parts.set(p.slot,data);
}
const used=new Set();const html=template.replace(/@@(SL_SOURCE_SLOT_[0-9]{3})@@/g,(_,key)=>{if(!parts.has(key)||used.has(key))throw Error('Unknown or repeated template slot: '+key);used.add(key);return parts.get(key);});
if(used.size!==parts.size)throw Error('Unused source modules');
if(mode==='--check'){if(html!==await regular(target))throw Error('Source modules differ from index.html; run npm run source:assemble, review and test the result.');console.log('Source parity verified: '+used.size+' modules');}
else {const tmp=target+'.'+randomUUID()+'.tmp';try{await writeFile(tmp,html,{flag:'wx'});await rename(tmp,target);}finally{await unlink(tmp).catch(()=>{});}console.log('Reassembled index.html: '+used.size+' modules');}
