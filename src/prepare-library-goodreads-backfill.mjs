import {execFileSync} from 'node:child_process';
await import('./prepare-clean-classifications.mjs');
if(process.env.VERCEL==='1'&&process.env.VERCEL_ENV==='production'){execFileSync(process.execPath,['library-goodreads-backfill.mjs'],{stdio:'inherit'});}
