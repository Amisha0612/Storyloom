import {mkdtemp,cp,readFile,writeFile,rm,symlink} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
const src=path.resolve(process.argv[2]||path.join(path.dirname(fileURLToPath(import.meta.url)),'..')), dir=await mkdtemp(path.join(tmpdir(),'storyloom-source-test-'));
try{
 await cp(path.join(src,'source'),path.join(dir,'source'),{recursive:true});await cp(path.join(src,'index.html'),path.join(dir,'index.html'));
 const source=path.join(dir,'source'),manifestPath=path.join(source,'parts.json'),templatePath=path.join(source,'template.html'),target=path.join(dir,'index.html');
 const original=await readFile(target),manifest=await readFile(manifestPath,'utf8'),template=await readFile(templatePath,'utf8'),parts=JSON.parse(manifest).parts,first=parts.find(p=>p.kind==='style'),part=path.join(source,first.file),content=await readFile(part,'utf8');
 const run=mode=>spawnSync(process.execPath,[path.join(source,'assemble.mjs'),mode],{encoding:'utf8'});
 const ok=mode=>assert.equal(run(mode).status,0);const fail=async()=>{assert.notEqual(run('--write').status,0);assert.deepEqual(await readFile(target),original)};
 ok('--check');ok('--write');assert.deepEqual(await readFile(target),original);console.log('PASS deterministic roundtrip');
 await writeFile(part,content+'\n/* QA edit */');assert.notEqual(run('--check').status,0);ok('--write');ok('--check');await writeFile(part,content);ok('--write');assert.deepEqual(await readFile(target),original);console.log('PASS stale-output detection and regeneration');
 await writeFile(templatePath,template+'@@'+first.slot+'@@');await fail();await writeFile(templatePath,template.replace('@@'+first.slot+'@@',''));await fail();await writeFile(templatePath,template+'@@SL_SOURCE_SLOT_999@@');await fail();await writeFile(templatePath,template);console.log('PASS duplicate, missing and unknown slots rejected');
 const m=JSON.parse(manifest);m.parts[0].file='styles/../template.html';await writeFile(manifestPath,JSON.stringify(m));await fail();await writeFile(manifestPath,manifest);console.log('PASS path traversal rejected');
 await writeFile(part,content+'</style>');await fail();await writeFile(part,content);console.log('PASS closing-tag injection rejected');
 await rm(part);await symlink(templatePath,part);await fail();await rm(part);await writeFile(part,content);console.log('PASS symlink rejected; generated HTML preserved');
 await rm(part);await fail();await writeFile(part,content);ok('--check');console.log('PASS missing module rejected');
}finally{await rm(dir,{recursive:true,force:true});}
