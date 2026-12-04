import {execFileSync} from 'node:child_process';import {readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';
execFileSync(process.execPath,['goodbooks-catalogue-sync-base.mjs'],{stdio:'inherit'});
const f='source/scripts/020-sl997Audit.js';let s=readFileSync(f,'utf8');
const anchor='function slDeviceSyncPlan(local,remote,revision,remoteMatchesLast,localMatchesBaseline,exact){';
assert(s.includes(anchor),'Missing sync planner');
s=s.replace(anchor,"function slDeviceCanonical(value){\n if(value===null||typeof value!=='object')return value;\n if(Array.isArray(value))return value.map(slDeviceCanonical);\n return Object.fromEntries(Object.keys(value).sort().map(k=>[k,slDeviceCanonical(value[k])]));\n}\nfunction slDeviceSemanticEqual(a,b){\n if(!a||!b||a.demoProfile||b.demoProfile||!a.base||!b.base||!a.trackerData||!b.trackerData)return false;\n try{return JSON.stringify(slDeviceCanonical(a))===JSON.stringify(slDeviceCanonical(b));}catch{return false;}\n}\n"+'\n'+anchor+'\n if(slDeviceSemanticEqual(local,remote))return "same";');
writeFileSync(f,s);
const provider='source/scripts/057-sl116-sources.js';let p=readFileSync(provider,'utf8');assert(p.includes('storyloom.catalogueSearch.v2'));p=p.replaceAll('storyloom.catalogueSearch.v2','storyloom.catalogueSearch.v3');writeFileSync(provider,p);
execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});
