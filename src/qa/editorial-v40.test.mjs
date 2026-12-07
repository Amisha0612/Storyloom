import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {applyEditorial,surfaces} from '../storyloom-editorial-v40.mjs';
const source=readFileSync(new URL('../storyloom-living-library.mjs',import.meta.url),'utf8');
const runtime=source.slice(source.indexOf('const runtime=')+'const runtime='.length,source.indexOf('\nconst css=')).trim().replace(/;$/,'');
function fixture(rows=[],sessions=[]){
 const node=(tag)=>({tag,children:[],dataset:{},style:{},hidden:false,textContent:'',className:'',append(...ns){this.children.push(...ns)},replaceChildren(...ns){this.children=ns},setAttribute(k,v){this[k]=v},classList:{contains:()=>false,toggle(){}},querySelector:()=>null});
 const root=node('div'),home=node('section'),select={value:''};let nav=[],selected=0,hydrated=0;
 const document={getElementById:id=>({readingPage:home,'ll-new':root,sessionBook:select}[id]||null),createElement:node};
 const window={sw878Navigate:k=>nav.push(k)};
 const publicBooks=[{title:'Editorial title',author:'Author',bookId:'editorial:1'}];
 new Script('('+runtime+')(publicBooks)').runInNewContext({document,window,publicBooks,MutationObserver:class{observe(){}},requestAnimationFrame:()=>{},swRows:()=>rows,trackerData:{sessions},sl988HasFinished:(b,t)=>t.shelf==='read',swEligible:r=>!!r.eligible,bookKey:b=>b.bookId,safeEncode:encodeURIComponent,coverPlaceholder:()=>'<span>cover</span>',hydrateCovers:()=>hydrated++,openAddBook:()=>{},openBookDetails:()=>{},openSession:()=>selected++,localDateString:()=> '2026-12-07'});
 const find=(n,cls)=>n.className===cls?n:n.children.map(c=>find(c,cls)).find(Boolean);return {root,find:cls=>find(root,cls),nav,select,selected:()=>selected,hydrated:()=>hydrated};
}
test('first reader sees marketing introduction and real catalogue selection',()=>{const f=fixture();assert.equal(f.find('ll-first-impression').hidden,false);assert.equal(f.find('ll-desk').hidden,true);assert.equal(f.find('ll-product-tour').hidden,false);assert.equal(f.find('ll-public-volume')['aria-label'],'Explore Editorial title');assert.ok(f.hydrated());});
test('returning reader sees actual progress and selected book for session',()=>{const f=fixture([{b:{title:'Book',author:'Writer',bookId:'id',pages:200},t:{shelf:'currently-reading',page:50}}],[{date:'2026-12-07',minutes:17,pages:12},{date:'2026-12-06',minutes:90,pages:99}]);assert.equal(f.find('ll-first-impression').hidden,true);assert.equal(f.find('ll-desk').hidden,false);assert.equal(f.find('ll-progress').value,50);assert.equal(f.find('ll-progress').max,200);assert.equal(f.find('ll-today').textContent,'Today · 17 min · 12 pages');f.find('ll-current-copy').children.find(n=>n.tag==='button').onclick();assert.equal(f.select.value,'id');assert.equal(f.selected(),1)});
test('session-only reader does not return to promotional introduction',()=>{const f=fixture([],[{date:'2026-12-07',minutes:3,pages:0}]);assert.equal(f.find('ll-first-impression').hidden,true);assert.equal(f.find('ll-today').textContent,'Today · 3 min · 0 pages')});
test('editorial stage is guarded and idempotent',()=>{const html='<body>'+surfaces.map(id=>'<section id="'+id+'"></section>').join('')+'</body>';const out=applyEditorial(html,'/* fixture */');assert.match(out,/storyloom-editorial-v40/);assert.equal(applyEditorial(out,''),out);assert.throws(()=>applyEditorial('<body></body>',''),/Missing surface/)});

test('seven-day rhythm includes only the recorded window, and days with pages alone count',()=>{const f=fixture([],[{date:'2026-12-07',minutes:15,pages:2},{date:'2026-12-03',minutes:0,pages:8},{date:'2026-11-30',minutes:120,pages:20}]);assert.equal(f.find('ll-rhythm').hidden,false);assert.equal(f.find('ll-rhythm-summary').children[0].textContent,'15 min');assert.equal(f.find('ll-rhythm-summary').children[1].textContent,'2 active reading days · last 7 days');assert.equal(f.find('ll-week-chart').children.length,7)});
test('fresh readers can browse editorial shelf without personal books',()=>{const f=fixture();assert.equal(f.find('ll-public-shelf').hidden,false);assert.equal(f.find('ll-rhythm').hidden,true);f.find('ll-public-rail').children[0].onclick();assert.deepEqual(f.nav,['collections'])});
