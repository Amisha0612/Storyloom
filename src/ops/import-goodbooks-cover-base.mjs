import {spawnSync} from 'node:child_process';
const run=(f,args=[],timeout=180000)=>spawnSync(process.execPath,[new URL(f,import.meta.url).pathname,...args],{stdio:'inherit',env:process.env,timeout});
if(run('./import-goodbooks-enrichment-base.mjs',process.argv.slice(2)).status!==0)throw Error('Existing catalogue pipeline failed');
if(run('./catalogue-enrichment-seed.mjs',[],90000).status!==0)console.warn('CATALOGUE_ENRICHMENT_SEED_DEFERRED');
