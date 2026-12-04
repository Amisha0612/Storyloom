import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const script=readFileSync('source/scripts/091-inline.js','utf8').split('/* Storyloom event-driven motion v2 */').at(-1);
test('motion layer parses and is safe without a browser',()=>{new vm.Script(script).runInNewContext({});});
test('motion is finite, respects reduced motion and excludes PDF reading navigation',()=>{assert(script.includes("prefers-reduced-motion: reduce"));assert(script.includes("duration:220"));assert(script.includes("slice(0,4)"));assert(script.includes("a.cancel()"));assert(script.includes("/pdf/i.test(route)"));assert(!/setInterval|localStorage|sessionStorage|fetch\(/.test(script));});
