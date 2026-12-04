import {readFileSync,writeFileSync} from 'node:fs';
const f='patch-library-about.mjs';let s=readFileSync(f,'utf8');const anchor="execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});";
if(s.split(anchor).length!==2)throw Error('Source assembly anchor changed');
s=s.replace(anchor,()=> 'await import("./relocate-book-credits.mjs");\n'+anchor);
writeFileSync(f,s);
await import('./prepare-library-about.mjs');
