import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const fn=vm.runInNewContext(readFileSync('discover-trope-union.js','utf8')+';slDiscoverTropeEntries');
const plain=x=>JSON.parse(JSON.stringify(x));
test('same trope and subject counts once, including case and hyphen variants',()=>assert.deepEqual(plain(fn(['Enemies to lovers','Revenge'],['enemies-to-lovers','revenge','Magic'])),[{key:'enemies to lovers',label:'Enemies to lovers',priority:2},{key:'revenge',label:'Revenge',priority:2},{key:'magic',label:'Magic',priority:1}]));
test('subject-only books match the same canonical trope key',()=>assert.equal(fn([],['SLOW–BURN'])[0].key,fn(['Slow burn'],[])[0].key));
test('distinct labels remain separate, invalid values ignored',()=>assert.deepEqual(plain(fn(['Magic','Magical'],[null,'','   ','Magic','Family|Other'])).map(x=>x.key),['magic','magical']));
test('source metadata arrays are unchanged',()=>{const t=['Revenge'],s=['Revenge','Family'];fn(t,s);assert.deepEqual(t,['Revenge']);assert.deepEqual(s,['Revenge','Family']);});
