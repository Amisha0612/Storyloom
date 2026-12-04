import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {selectRoom} from '../storyloom-reading-room-model.mjs';
import {applyRoom} from '../storyloom-reading-room.mjs';
const f=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const row=(id,shelf,ok)=>({b:{id,title:id},t:{shelf},ok});
test('currently reading wins and suggestions use native eligibility only',()=>{
 const a=row('current','currently-reading',false),b=row('complete','to-read',true),c=row('incomplete','to-read',false),d=row('dnf','did-not-finish',true);
 const out=selectRoom([a,b,c,d,b],x=>x.ok,x=>x.id);
 assert.deepEqual(out,{active:[a],next:[b]});
 assert.deepEqual(selectRoom([c,d],x=>x.ok,x=>x.id),{active:[],next:[]});
 assert.deepEqual(selectRoom([b],()=>{throw Error('unverified')},x=>x.id),{active:[],next:[]});
 assert.deepEqual(selectRoom([],x=>x.ok,x=>x.id),{active:[],next:[]});
});
test('new composition is injected once, on top of the verified V31 baseline',()=>{
 const html=f('index.html'),css=f('storyloom-reading-room.css'),js=f('storyloom-reading-room.js');
 assert.equal(html.split('id="storyloom-reading-room-v33"').length,2);
 assert.equal(html.split('id="storyloom-reading-room-v33-script"').length,2);
 assert(!html.includes('id="storyloom-editorial-home-v32"'));
 assert.equal(applyRoom(html,css,js),html);
 const original=html.replace(/<style id="storyloom-reading-room-v33">[\s\S]*?<\/style><script id="storyloom-reading-room-v33-script">[\s\S]*?<\/script>/,'');
 assert.equal(applyRoom(original,css,js),html);
 for(const anchor of ['slRegisterDashboardWidgets','slDashboardDrag','sw37-hidden','slQuickActivityToggle','sl989-compact'])assert(original.includes(anchor),anchor);
 assert(!/localStorage|sessionStorage|persistTracker|fetch\(/.test(js));
});
