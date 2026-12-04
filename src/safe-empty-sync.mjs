import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const paths=readdirSync('source/scripts').filter(f=>f.endsWith('.js')).map(f=>'source/scripts/'+f);
const file=paths.find(f=>readFileSync(f,'utf8').includes('async function sl10Sync('));if(!file)throw Error('Sync function missing');
let s=readFileSync(file,'utf8');
const anchor="if(sl997Cloud.last&&sl998Same(plain,sl997Cloud.last)){sl997Cloud.revision=remote.revision;push=true;}";
if(!s.includes(anchor))throw Error('Sync baseline missing');
s=s.replace(anchor,"if(slSafeEmptySnapshot(data)&&!slSafeEmptySnapshot(JSON.parse(local))){sl997Cloud.revision=remote.revision;sl997Cloud.last=plain;push=true;}else "+anchor);
s += "\n"+function slSafeEmptySnapshot(d){
 if(!d||typeof d!=='object'||Array.isArray(d)||d.demoProfile)return false;
 // Fail closed: only allow known empty containers and non-library envelope metadata.
 const metadata=new Set(['version','schemaVersion','format','exportedAt','app','appVersion','type','demoProfile','uiPreferences']);
 const empty=v=>v==null||v===''||Array.isArray(v)&&v.length===0||typeof v==='object'&&!Array.isArray(v)&&Object.values(v).every(empty);
 return Object.entries(d).every(([k,v])=>metadata.has(k)||empty(v));
}.toString()+"\n";
writeFileSync(file,s);execFileSync(process.execPath,['--check',file],{stdio:'inherit'});execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});
console.log('SAFE_EMPTY_SYNC_READY');
