import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const {popular,browse}=vm.runInNewContext(readFileSync('discover-vibe-groups.js','utf8')+'\n'+readFileSync('discover-compact-tropes.js','utf8')+';({popular:slDiscoverPopularTropes,browse:slDiscoverBrowseTropes})');
const entries=[['trope|magic',5],['trope|revenge',12],['trope|slow burn',10],['trope|dragons',3],['trope|mafia',7]];
const label=k=>k.slice(6);
test('popular chips capped and sorted without losing original entries',()=>{assert.deepEqual(Array.from(popular(entries,2),e=>e[0]),['trope|revenge','trope|slow burn']);assert.equal(entries.length,5);assert.equal(entries[0][0],'trope|magic')});
test('browse all retains every label and original book counts',()=>{const rows=browse(entries,label,'','','popular');assert.equal(rows.length,5);assert.equal(rows.find(e=>e[0]==='trope|magic')[1],5)});
test('category and text search combine without changing keys',()=>{assert.deepEqual(Array.from(browse(entries,label,'magic','drag'),e=>e[0]),['trope|dragons']);assert.equal(browse(entries,label,'dark','magic').length,0);assert.equal(browse(entries,label,'','magic').length,1)});
test('alphabetical ordering independent of popularity',()=>assert.deepEqual(Array.from(browse(entries,label,'','','az'),e=>e[0]),['trope|dragons','trope|mafia','trope|magic','trope|revenge','trope|slow burn']));
