import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const fn=vm.runInNewContext(readFileSync('discover-vibe-groups.js','utf8')+'\n'+readFileSync('discover-trope-picker.js','utf8')+';slDiscoverPickerGroups');
const entries=[['trope|magic',8],['trope|dragons',2],['trope|revenge',5],['trope|slow burn',4]];
const label=k=>k.slice(6);
test('all labels and counts retained in single grouped picker',()=>{const r=fn(entries,label,new Set());assert.equal(r.flatMap(g=>g.items).length,4);assert.equal(r.flatMap(g=>g.items).find(x=>x.key==='trope|magic').count,8)});
test('selected state and canonical key preserved',()=>{const r=fn(entries,label,new Set(['trope|revenge']));assert.equal(r.flatMap(g=>g.items).find(x=>x.key==='trope|revenge').selected,true);assert.equal(r.flatMap(g=>g.items).filter(x=>x.selected).length,1)});
test('empty categories omitted; options alphabetical within each group',()=>{const r=fn(entries,label,new Set());assert.equal(r.length,3);assert.deepEqual(Array.from(r.find(g=>g.id==='magic').items,x=>x.name),['dragons','magic'])});
