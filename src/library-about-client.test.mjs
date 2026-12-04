import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
const source=readFileSync('library-about-client.js','utf8');
function setup(remote){let writes=[],requests=0;const context=vm.createContext({location:{protocol:'https:'},fetch:async()=>{requests++;return {ok:true,json:async()=>({ok:true,book:remote})}},sl991RenderSynopsis:(d,s,b)=>writes.push(s)});vm.runInContext(source,context);return {ctx:context,writes,count:()=>requests};}
const b={bookId:'123',title:'Sample (Series, #1)',author:'A. Writer'},r={goodreadsId:'123',title:'Sample',author:'A Writer',description:'A verified synopsis. '.repeat(10)};
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('missing saved About receives exact matching synopsis',async()=>{const s=setup(r);s.ctx.slRefreshSavedAbout({isConnected:true},b,{});await tick();assert.equal(s.writes[0],r.description)});
test('preserves existing manual and substantial descriptions',async()=>{const s=setup(r);s.ctx.slRefreshSavedAbout({isConnected:true},{...b,description:'My own text'},{});s.ctx.slRefreshSavedAbout({isConnected:true},b,{description:'Existing synopsis '.repeat(12)});await tick();assert.equal(s.count(),0);assert.equal(s.writes.length,0)});
test('stale and mismatched responses cannot update the current book',async()=>{const s=setup(r),desc={isConnected:true};s.ctx.slRefreshSavedAbout(desc,b,{});s.ctx.slRefreshSavedAbout(desc,{...b,title:'Different'},{});await tick();assert.equal(s.writes.length,0);assert.equal(s.count(),1)});
