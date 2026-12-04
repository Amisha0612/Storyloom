import test from 'node:test';
import assert from 'node:assert/strict';
import {duplicateCandidates} from '../cloud/catalogue-duplicate-audit.mjs';
test('Alias Grace contributor variant is flagged for review',()=>{
 const rows=[{id:'ol',title:'alias Grace',author:'Margaret Atwood'},{id:'gb',title:'Alias Grace',author:'Margaret Atwood & Brigitte Walitzek'}];
 assert.equal(duplicateCandidates(rows).length,1);
 assert.equal(duplicateCandidates(rows)[0].action,'review');
});
test('different authors and conflicting series positions are not paired',()=>{
 assert.equal(duplicateCandidates([{id:'1',title:'Home',author:'A'},{id:'2',title:'Home',author:'B'}]).length,0);
 assert.equal(duplicateCandidates([{id:'1',title:'Home',author:'A',number:1},{id:'2',title:'Home',author:'A',number:2}]).length,0);
});
test('translation language differences are retained in candidate report',()=>{
 const r=duplicateCandidates([{id:'1',title:'Alias Grace',author:'Margaret Atwood',language:'en'},{id:'2',title:'Alias Grace',author:'Margaret Atwood',language:'de'}]);
 assert.equal(r[0].differentLanguage,true);
});
