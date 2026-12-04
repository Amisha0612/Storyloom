// Verify an actual hosted release against the locally trusted build inventory.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const [input,manifestPath='dist/release-integrity.json']=process.argv.slice(2);
assert(input,'Usage: node verify-hosted.mjs https://host/path/ [local release-integrity.json]');
const base=new URL(input);assert(base.protocol==='https:'|| (process.env.STORYLOOM_TEST_LOOPBACK==='1'&&base.protocol==='http:'&&base.hostname==='127.0.0.1'),'HTTPS required');assert(!base.username&&!base.password&&!base.search&&!base.hash,'Use a clean base URL');if(!base.pathname.endsWith('/'))base.pathname+='/';
const expected=JSON.parse(await readFile(manifestPath,'utf8'));
assert.match(expected.buildId,/^[a-f0-9]{64}$/);assert(expected.files&&Object.hasOwn(expected.files,'sw.js')&&Object.hasOwn(expected.files,'index.html'),'Incomplete local manifest');
const names=Object.keys(expected.files);for(const n of names){assert(/^[a-zA-Z0-9_./-]+$/.test(n)&&!n.split('/').some(p=>!p||p==='.'||p==='..'),'Unsafe asset name');assert.match(expected.files[n].sha256,/^[a-f0-9]{64}$/);assert(Number.isSafeInteger(expected.files[n].bytes)&&expected.files[n].bytes>0,'Invalid asset size');}
async function get(name){const u=new URL(name,base);assert(u.origin===base.origin&&u.pathname.startsWith(base.pathname),'Asset escaped base');const r=await fetch(u,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(30000)});assert(r.ok,`${name}: HTTP ${r.status}`);return r;}
const remote=await (await get('release-integrity.json')).json();assert.deepEqual(remote,expected,'Hosted inventory differs from trusted local build');
let total=0;async function verify(name,entry){const r=await get(name);const reader=r.body.getReader();const hash=createHash('sha256');let size=0;try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;assert(size<=entry.bytes,`${name}: response exceeds expected size`);hash.update(value);}}finally{await reader.cancel().catch(()=>{});}assert.equal(size,entry.bytes,`${name}: size mismatch`);assert.equal(hash.digest('hex'),entry.sha256,`${name}: hash mismatch`);if(name==='sw.js')assert(/no-cache|no-store|max-age=0/i.test(r.headers.get('cache-control')||''),'Worker must not be cached as immutable');total+=size;}
for(let i=0;i<names.length;i+=6)await Promise.all(names.slice(i,i+6).map(n=>verify(n,expected.files[n])));
await verify('./',expected.files['index.html']);console.log(JSON.stringify({status:'PASS',base:base.href,release:expected.release,buildId:expected.buildId,assets:names.length,bytes:total,rootMatches:true}));
