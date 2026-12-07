import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
const source=readFileSync(new URL('../storyloom-page-guidance.mjs',import.meta.url),'utf8');
const runtime=source.slice(source.indexOf('const runtime=')+'const runtime='.length,source.indexOf('\nconst css=')).trim().replace(/;$/,'');
function fixture(route,rows,options={}){
 let queued,guide,actions=[];
 const node=(tag)=>({tag,children:[],dataset:{},className:'',textContent:'',parentElement:null,append(...ns){this.children.push(...ns);for(const n of ns)n.parentElement=this},setAttribute(){},remove(){guide=null}});
 const page=node('section');page.hidden=false;page.textContent=options.text||'';page.getClientRects=()=>[{}];page.querySelector=q=>q.includes('sl-page-guide')?guide:q.includes('bookGrid')&&options.filtered?{}:q.includes('standaloneGrid')&&options.standaloneEmpty?{}:q==='input[type=search]'?{value:options.search||''}:null;page.prepend=n=>{guide=n;n.parentElement=page};
 const document={readyState:'complete',getElementById:id=>id==='sw7Extra'?null:page,querySelectorAll:()=>guide?[guide]:[],createElement:node,addEventListener(){}};
 const window={sw878Navigate:k=>actions.push(k)};
 new Script('('+runtime+')()').runInNewContext({document,window,MutationObserver:class{observe(){}},requestAnimationFrame:f=>{queued=f},swRows:()=>rows,sl988HasFinished:(b,t)=>!!t.finished,sl990BookTypes:()=>({series:[]}),swEligible:r=>!!r.eligible,annualEventsFor:r=>r.events||[],trackerData:{sessions:options.sessions||[]},openAddBook:()=>actions.push('add'),openSession:()=>actions.push('session'),sl990ResetLibrary:()=>actions.push('reset')});
 window.slPageGuidance(route);queued();return {guide,actions};
}
test('empty library offers add and import',()=>{const {guide,actions}=fixture('books',[]);assert.ok(guide);const buttons=guide.children[1].children;assert.equal(buttons.length,2);buttons.forEach(b=>b.onclick());assert.deepEqual(actions,['add','settings'])});
test('a historic finish prevents tier onboarding',()=>assert.equal(fixture('tiers',[{b:{},t:{finished:true}}]).guide,undefined));
test('ineligible unread titles receive next read guidance',()=>assert.equal(fixture('nextReads',[{b:{},t:{shelf:'to-read'}}]).guide.dataset.guide,'Find an eligible next read'));
test('eligible unread titles suppress next read guidance',()=>assert.equal(fixture('nextReads',[{b:{},t:{},eligible:true}]).guide,undefined));
test('filtered library can recover without mutating data',()=>{const {guide,actions}=fixture('books',[{b:{},t:{}}],{filtered:true});guide.children[1].children[0].onclick();assert.deepEqual(actions,['reset'])});
test('public collections do not require personal books',()=>assert.equal(fixture('collections',[]).guide,undefined));
test('year-only finish supports wrapped but not dated calendar',()=>{const rows=[{b:{},t:{finished:true},events:[{yearOnly:true}]}];assert.equal(fixture('wrapped',rows).guide,undefined);assert.ok(fixture('calendar',rows).guide)});

test('session-only readers do not get false Insights onboarding',()=>assert.equal(fixture('insights',[],{sessions:[{minutes:10}]}).guide,undefined));
test('standalone shelf offers actionable guidance when library has only series books',()=>{const f=fixture('standalone',[{b:{},t:{}}],{standaloneEmpty:true});assert.equal(f.guide.dataset.guide,'Discover a standalone');f.guide.children[1].children[0].onclick();assert.deepEqual(f.actions,['collections'])});
test('filtered favourites do not trigger misleading first-time guidance',()=>assert.equal(fixture('favorites',[{b:{},t:{}}],{text:'No favourites yet.',search:'query'}).guide,undefined));
