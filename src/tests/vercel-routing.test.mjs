import test from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCloudRoute} from '../api/cloud.mjs';
test('Vercel source and destination route forms agree, including nested paths',()=>{
 for(const route of ['health','login','signup','snapshot','security/revoke-others','pdf-files/'+'a'.repeat(64)+'/history']){
  const expected='/api/'+route;
  assert.equal(normalizeCloudRoute(expected),expected);
  assert.equal(normalizeCloudRoute(expected+'?slRoute='+encodeURIComponent(route)),expected);
  assert.equal(normalizeCloudRoute('/api/cloud?slRoute='+encodeURIComponent(route)),expected);
 }
});
test('route parameters cannot override public path or introduce unexpected query',()=>{
 for(const raw of ['/api/health?slRoute=login','/api/cloud?slRoute=health&slRoute=login','/api/health?other=1','/api/health?slRoute=health&other=1','/api/cloud?slRoute=../health','/api/cloud?slRoute=cloud','/api/cloud','/api/health#x','https://evil.test/api/health','/api/cloud?slRoute=%2Fhealth','/api/health?slRoute=health?x'])assert.throws(()=>normalizeCloudRoute(raw),/Invalid API route/);
});

import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../source/scripts/020-sl997Audit.js',import.meta.url),'utf8');
const mapper=source.split('\n').find(line=>line.startsWith('function slCloudApiURL('));
test('all five Cloud fetch sites use same-origin direct transport on Vercel only',()=>{
 assert.equal((source.match(/fetch\(slCloudApiURL\(/g)||[]).length,5);
 assert.equal((source.match(/fetch\(new URL\(/g)||[]).length,0);
 for(const hosted of [false,true]){const ctx=vm.createContext({URL,document:{documentElement:{dataset:hosted?{storyloomTransport:'vercel-direct'}:{}}},location:{href:'https://storyloom.example/'}});vm.runInContext(mapper,ctx);
  for(const route of ['login','signup','logout','recover','security/recovery','security/revoke-others','snapshot','history/1','pdf-files/'+'a'.repeat(64)+'/history']){const u=ctx.slCloudApiURL('api/'+route);assert.equal(u.origin,'https://storyloom.example');assert.equal(normalizeCloudRoute(u.pathname+u.search),'/api/'+route);assert.equal(u.pathname,hosted?'/api/cloud':'/api/'+route);}
  for(const invalid of ['https://evil.test/api/login','api/cloud','api/../login','api/login?x=1','api/login#x'])assert.throws(()=>ctx.slCloudApiURL(invalid),/Invalid Cloud API route/);
 }
});
test('Vercel has two native functions with no rewrite rule; release marker precedes hashing',()=>{
 const config=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url),'utf8'));assert(!config.rewrites);assert(config.functions['api/cloud.mjs']);assert(config.functions['api/health.mjs']);
 const build=readFileSync(new URL('../build.mjs',import.meta.url),'utf8');assert(build.indexOf('data-storyloom-transport')<build.indexOf('const integrity='));assert(build.includes("process.env.VERCEL==='1'"));
});
