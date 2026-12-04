import {execFileSync} from 'node:child_process';
if(process.env.VERCEL==='1'&&process.env.VERCEL_ENV==='production'){
 execFileSync(process.execPath,['audit-coverage-80.mjs'],{stdio:'inherit'});
 execFileSync(process.execPath,['ops/catalogue-cmu-enrichment.mjs'],{stdio:'inherit'});
 execFileSync(process.execPath,['audit-coverage-80.mjs'],{stdio:'inherit'});
}
await import('./prepare-discover-groups.mjs');
