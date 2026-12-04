import {execFileSync} from 'node:child_process';
await import('./prepare-library-coverage-audit.mjs');
if(process.env.VERCEL==='1'&&process.env.VERCEL_ENV==='production'){
 execFileSync(process.execPath,['library-identity-repair.mjs'],{stdio:'inherit'});
 execFileSync(process.execPath,['library-coverage-audit.mjs'],{stdio:'inherit'});
}
