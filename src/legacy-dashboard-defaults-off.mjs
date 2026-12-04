import {readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';
const f='source/scripts/016-data.js';let s=readFileSync(f,'utf8');
const old='hidden=new Set(Array.isArray(prefs.hidden)?prefs.hidden:[]);';
assert.equal(s.split(old).length,2,'Legacy widget defaults anchor changed');
const next="hidden=new Set(Array.isArray(prefs.hidden)?prefs.hidden:(Object.keys(prefs).length?[]:widgets.map(w=>w.id)));";
s=s.replace(old,next);writeFileSync(f,s);
console.log('LEGACY_DASHBOARD_WIDGET_DEFAULTS_OFF; existing preferences preserved');
