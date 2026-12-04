import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const file='source/scripts/089-sl63i-onboarding-script.js';let h=readFileSync(file,'utf8');
const before=".replace(/[’']/g,'')";
assert(h.includes(before));h=h.replace(before,".replace(/[’']/g,' ')");
writeFileSync(file,h);execFileSync(process.execPath,['--check',file],{stdio:'inherit'});execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});console.log('APOSTROPHE_BOUNDARY_FIXED');
