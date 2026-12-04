import {execFileSync} from 'node:child_process';
if(process.env.VERCEL==='1'&&process.env.VERCEL_ENV==='production')execFileSync(process.execPath,['rich-catalogue-expansion.mjs'],{stdio:'inherit'});
await import('./prepare-discover-groups.mjs');
