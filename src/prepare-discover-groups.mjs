import {readFileSync,writeFileSync} from 'node:fs';import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['--test','discover-vibe-groups.test.mjs'],{stdio:'inherit'});
const f='merge-discover-tropes.mjs';const s=readFileSync(f,'utf8');if(!s.includes('DISCOVER_TROPES_SUBJECTS_MERGED'))throw Error('Merge hook changed');
writeFileSync(f,s+'\nawait import("./group-discover-vibes.mjs");\n');
await import('./prepare-discover-tropes.mjs');
