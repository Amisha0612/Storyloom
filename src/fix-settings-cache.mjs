import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const f='source/scripts/020-sl997Audit.js';const s=readFileSync(f,'utf8');if(!s.includes('storyloom-shell-10.39.1-cloud-account'))throw Error('Expected old release marker');writeFileSync(f,s.replaceAll('storyloom-shell-10.39.1-cloud-account','storyloom-shell-10.39.2-cloud-settings'));
execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});
