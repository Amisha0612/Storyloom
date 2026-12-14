import test from 'node:test';import assert from 'node:assert/strict';
import {patchControlQuality,css} from '../storyloom-control-quality.mjs';
const h='<!doctype html><html><head><title>Storyloom</title></head><body><main>Keep me</main></body></html>';
test('stage preserves markup and adds a single style',()=>{const out=patchControlQuality(h);assert.equal(out.replace(/<style data-storyloom-control-quality="1">[\s\S]*?<\/style>\n/,''),h);assert.equal(patchControlQuality(out),out)});
test('malformed or duplicate anchors rejected',()=>{assert.throws(()=>patchControlQuality('<html>'));assert.throws(()=>patchControlQuality(h+'</head>'));assert.throws(()=>patchControlQuality(patchControlQuality(h)+patchControlQuality(h)))});
test('no changes to overlays, hidden state, or pointer hit testing',()=>{assert.doesNotMatch(css,/z-index\s*:|pointer-events\s*:|visibility\s*:|display\s*:|position\s*:/);assert.match(css,/min-block-size:24px/);assert.match(css,/input:is\(\.bulkBook/)});
