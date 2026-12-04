import {execFileSync} from 'node:child_process';import {readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';
execFileSync(process.execPath,['goodbooks-catalogue-release-repair-v3.mjs'],{stdio:'inherit'});
const auth=readFileSync('source/scripts/020-sl997Audit.js','utf8');
const home='source/scripts/091-inline.js';let js=readFileSync(home,'utf8');
// Inspect the installed session implementation, without logging credentials or runtime values.
for(const needle of ['function sl63hRemembered(','async function sl997Connect(','async function sl42Renew(','async function slVerifiedDeviceSync(']){
const i=auth.indexOf(needle);if(i>=0){const part=auth.slice(i,i+1250);console.log('SESSION_SOURCE_TRACE',needle,part.replace(/\n/g,' '));}}
assert(js.includes('/* Storyloom persistent session and compact sync */'));
execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});
console.log('MOTION_TEST_SCOPE_REPAIRED');
