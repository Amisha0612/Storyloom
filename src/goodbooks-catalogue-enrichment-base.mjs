import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
execFileSync(process.execPath,['goodbooks-catalogue-regression-base.mjs'],{stdio:'inherit'});
const f='tests/verified-device-sync.test.mjs';let s=readFileSync(f,'utf8');
const replace=(a,b)=>{assert(s.includes(a),'Missing regression anchor: '+a);s=s.replace(a,b);};
replace("assert.equal(plan(full(),full(),3,false,false,false),'review');","assert.equal(plan(full(),full(),3,false,false,false),'same');assert.equal(plan(full(),{...full(),base:{books:[{title:'Different book'}],series:[]}},3,false,false,false),'review');");
replace("assert.equal(plan(full(),full(),3,true,false,false),'push');","assert.equal(plan(full(),{...full(),base:{books:[{title:'Different book'}],series:[]}},3,true,false,false),'push');");
writeFileSync(f,s);
