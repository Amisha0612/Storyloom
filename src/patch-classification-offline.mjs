import {readFileSync,writeFileSync} from 'node:fs';
let s=readFileSync('build.mjs','utf8');
const lists=[...s.matchAll(/\[[^\[\]\n]{0,2000}\]/g)].filter(m=>m[0].includes("'index.html'")&&m[0].includes("'pdf-cache-files.js'")&&!m[0].includes("'catalogue-classifications.json'"));
const calls=[...s.matchAll(/await\s+exportClassificationIndex\(dist\)\s*;?/g)];
console.log('CLASSIFICATION_BUILD_INVENTORY_DIAGNOSTIC',s.split('\n').filter(x=>/exportClassificationIndex|integrity|precach|pdf-cache-files\.js|buildId|mkdtemp/.test(x)).map(x=>x.slice(0,600)).join('\n'));
if(!lists.length||calls.length!==1)throw Error('Classification build anchors changed');
s=s.replace(calls[0][0],'');
s=s.replace(/\[[^\[\]\n]{0,2000}\]/g,v=>v.includes("'index.html'")&&v.includes("'pdf-cache-files.js'")&&!v.includes("'catalogue-classifications.json'")?v.replace("'pdf-cache-files.js'","'pdf-cache-files.js','catalogue-classifications.json'"):v);
const anchor="dist=await mkdtemp('.storyloom-build-');";
if(!s.includes(anchor))throw Error('Missing temporary build directory anchor');
s=s.replace(anchor,anchor+'await exportClassificationIndex(dist);');
writeFileSync('build.mjs',s);
console.log('CLASSIFICATION_OFFLINE_INTEGRITY_PATCHED',lists.length);

await import("./patch-library-about.mjs");

import {readdirSync} from 'node:fs';
for(const n of readdirSync('source/scripts').filter(n=>n.endsWith('.js'))){const p='source/scripts/'+n;const source=readFileSync(p,'utf8');const re=/slBookGenreBoxes\(/g;for(const m of source.matchAll(re)){if(source.slice(Math.max(0,m.index-9),m.index).includes('function'))continue;console.log('SYNOPSIS_UI_ANCHOR '+n+' '+JSON.stringify(source.slice(Math.max(0,m.index-180),m.index+220)));}}
