import {test} from 'node:test';import assert from 'node:assert/strict';import {patchCreditRepair,css} from '../storyloom-credit-repair.mjs';
const html='<html><body><div class="sl40-settings-menu">CC BY-SA 4.0</div></body></html>';
test('credit style inserted once and idempotent',()=>{const p=patchCreditRepair(html);assert.equal(p,patchCreditRepair(p));assert.equal(p.match(/data-storyloom-credit-repair=/g).length,1);});
test('rejects unrelated markup',()=>assert.throws(()=>patchCreditRepair('<body></body>')));
test('keeps links individually sized and keyboard visible',()=>{assert.match(css,/details\.muted p a\[href\]/);assert.match(css,/min-height:24px/);assert.match(css,/focus-visible/);assert.match(css,/overflow-wrap:anywhere/);});
