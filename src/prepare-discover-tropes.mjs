import {readFileSync,writeFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['--test','discover-trope-union.test.mjs'],{stdio:'inherit'});
const f='patch-library-about.mjs';let s=readFileSync(f,'utf8');const anchor="execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});";
if(s.split(anchor).length!==2)throw Error('Assembly hook changed');
s=s.replace(anchor,()=> 'await import("./merge-discover-tropes.mjs");\n'+anchor);
writeFileSync(f,s);
await import('./prepare-book-credits-fix.mjs');
