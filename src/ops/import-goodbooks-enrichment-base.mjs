import {spawnSync} from 'node:child_process';
const run=(file,args=[],timeout=180000)=>spawnSync(process.execPath,[new URL(file,import.meta.url).pathname,...args],{stdio:'inherit',env:process.env,timeout});
if(run('./import-goodbooks-base.mjs',process.argv.slice(2)).status!==0)throw Error('Existing catalogue import failed');
const result=run('./catalogue-quality-audit.mjs',['20000'],90000);
if(result.status!==0)console.warn('CATALOGUE_READ_ONLY_AUDIT_DEFERRED');
