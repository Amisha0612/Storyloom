import {readFile,readdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import assert from 'node:assert/strict';
// Fail closed on a contaminated installation or an unavailable audit.
const manifest=JSON.parse(await readFile('package.json','utf8'));
assert.deepEqual(manifest.dependencies,{'pdfjs-dist':'6.5.438','@libsql/client':'0.18.0','@napi-rs/canvas':'1.0.13'});
const canvas=JSON.parse(await readFile('node_modules/@napi-rs/canvas/package.json','utf8'));assert.equal(canvas.version,manifest.dependencies['@napi-rs/canvas']);
const sdk=JSON.parse(await readFile('node_modules/@libsql/client/package.json','utf8'));
assert.equal(sdk.version,manifest.dependencies['@libsql/client']);
const tree=spawnSync('npm',['ls','--all','--omit=dev','--include=optional','--json'],{encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024});
assert.equal(tree.status,0,'Invalid production dependency tree');
const pdf=JSON.parse(await readFile('node_modules/pdfjs-dist/package.json','utf8'));
assert.equal(pdf.version,manifest.dependencies['pdfjs-dist']);
const result=spawnSync('npm',['audit','--omit=dev','--include=optional','--audit-level=high','--json'],{encoding:'utf8',timeout:120000,maxBuffer:8*1024*1024});
if(result.error)throw result.error;
const audit=JSON.parse(result.stdout);assert(!audit.error&&audit.metadata?.vulnerabilities,'Audit unavailable');
const counts=audit.metadata.vulnerabilities;
console.log('Storyloom production dependency audit:',JSON.stringify(counts));
assert.equal(result.status,0,'Dependency security audit failed');assert.equal(counts.high,0);assert.equal(counts.critical,0);
