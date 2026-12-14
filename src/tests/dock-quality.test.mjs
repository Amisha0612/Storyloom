import test from 'node:test';import assert from 'node:assert/strict';import {Script} from 'node:vm';import {patchDockQuality} from '../storyloom-dock-quality.mjs';
const html='<html><head></head><body><nav id="sl40Dock"></nav></body></html>';
test('dock patch is idempotent and syntax valid',()=>{const s=patchDockQuality(html);assert.equal(patchDockQuality(s),s);new Script(s.match(/<script data-storyloom-dock-quality-script="1">([\s\S]*?)<\/script>/)[1]);assert.match(s,/scroll-padding-bottom/);assert.match(s,/ResizeObserver/);});
test('rejects absent dock and malformed marker',()=>{assert.throws(()=>patchDockQuality('<html><body></body></html>'));assert.throws(()=>patchDockQuality(html.replace('</body>','<style data-storyloom-dock-quality="1"></style></body>')));});
