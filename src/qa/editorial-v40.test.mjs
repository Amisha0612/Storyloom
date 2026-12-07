import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {applyEditorial,surfaces} from '../storyloom-editorial-v40.mjs';
const source=readFileSync(new URL('../storyloom-living-library.mjs',import.meta.url),'utf8');
const runtime=source.slice(source.indexOf('const runtime=')+'const runtime='.length,source.indexOf('\nconst css=')).trim().replace(/;$/,'');
function fixture(rows=[],sessions=[],publicBooks=[{title:'Editorial title',author:'Author',bookId:'editorial:1'}]){
 const node=(tag)=>({tag,children:[],get childElementCount(){return this.children.length},get lastElementChild(){return this.children.at(-1)||null},get firstChild(){return this.children[0]||null},dataset:{},style:{},hidden:false,textContent:'',className:'',append(...ns){this.children.push(...ns)},replaceChildren(...ns){this.children=ns},setAttribute(k,v){this[k]=v},classList:{contains:()=>false,toggle(){}},querySelector:()=>null});
 const root=node('div'),home=node('section'),select={value:''};let nav=[],selected=0,hydrated=0;
 const document={getElementById:id=>({readingPage:home,'ll-new':root,sessionBook:select}[id]||null),createElement:node};
 const window={sw878Navigate:k=>nav.push(k)};

 new Script('('+runtime+')(publicBooks)').runInNewContext({document,window,publicBooks,MutationObserver:class{observe(){}},requestAnimationFrame:()=>{},swRows:()=>rows,trackerData:{sessions},sl988HasFinished:(b,t)=>t.shelf==='read',swEligible:r=>!!r.eligible,bookKey:b=>b.bookId,safeEncode:encodeURIComponent,coverPlaceholder:()=>'<span>cover</span>',hydrateCovers:()=>hydrated++,openAddBook:()=>{},openBookDetails:()=>{},openSession:()=>selected++,localDateString:()=> '2026-12-07'});
 const find=(n,cls)=>n.className===cls?n:n.children.map(c=>find(c,cls)).find(Boolean);return {root,find:cls=>find(root,cls),nav,select,selected:()=>selected,hydrated:()=>hydrated};
}
test('first reader sees marketing introduction and real catalogue selection',()=>{const f=fixture();assert.equal(f.find('ll-first-impression').hidden,false);assert.equal(f.find('ll-desk').hidden,true);assert.equal(f.find('ll-product-tour').hidden,false);assert.equal(f.find('ll-public-volume')['aria-label'],'Explore Editorial title');assert.ok(f.hydrated());});
test('returning reader sees actual progress and selected book for session',()=>{const f=fixture([{b:{title:'Book',author:'Writer',bookId:'id',pages:200},t:{shelf:'currently-reading',page:50}}],[{date:'2026-12-07',minutes:17,pages:12},{date:'2026-12-06',minutes:90,pages:99}]);assert.equal(f.find('ll-first-impression').hidden,true);assert.equal(f.find('ll-desk').hidden,false);assert.equal(f.find('ll-progress').value,50);assert.equal(f.find('ll-progress').max,200);assert.equal(f.find('ll-today').textContent,'Today · 17 min · 12 pages');f.find('ll-reading-actions').children[0].onclick();assert.equal(f.select.value,'id');assert.equal(f.selected(),1)});
test('session-only reader does not return to promotional introduction',()=>{const f=fixture([],[{date:'2026-12-07',minutes:3,pages:0}]);assert.equal(f.find('ll-first-impression').hidden,true);assert.equal(f.find('ll-today').textContent,'Today · 3 min · 0 pages')});
test('editorial stage is guarded and idempotent',()=>{const html='<body>'+surfaces.map(id=>'<section id="'+id+'"></section>').join('')+'</body>';const out=applyEditorial(html,'/* fixture */');assert.match(out,/storyloom-editorial-v40/);assert.equal(applyEditorial(out,''),out);assert.throws(()=>applyEditorial('<body></body>',''),/Missing surface/)});

test('seven-day rhythm includes only the recorded window, and days with pages alone count',()=>{const f=fixture([],[{date:'2026-12-07',minutes:15,pages:2},{date:'2026-12-03',minutes:0,pages:8},{date:'2026-11-30',minutes:120,pages:20}]);assert.equal(f.find('ll-rhythm').hidden,false);assert.equal(f.find('ll-rhythm-summary').children[0].textContent,'15 min');assert.equal(f.find('ll-rhythm-summary').children[1].textContent,'2 active reading days · last 7 days');assert.equal(f.find('ll-week-chart').children.length,7)});
test('fresh readers can browse editorial shelf without personal books',()=>{const f=fixture();assert.equal(f.find('ll-public-shelf').hidden,false);assert.equal(f.find('ll-rhythm').hidden,true);f.find('ll-public-rail').children[0].onclick();assert.deepEqual(f.nav,['collections'])});

test('new-reader cover display and discovery shelf are disjoint',()=>{const books=Array.from({length:10},(_,i)=>({title:'Book '+i,author:'Writer',bookId:String(i)}));const f=fixture([],[],books);const hero=f.find('ll-first-covers').children.map(n=>n['aria-label']);const shelf=f.find('ll-public-rail').children.map(n=>n['aria-label']);assert.equal(hero.length,5);assert.equal(shelf.length,5);assert.equal(new Set([...hero,...shelf]).size,10);assert.equal(f.find('ll-shelf').hidden,true)});
test('no-eligible personal library has one public discovery shelf, not a redundant fallback',()=>{const f=fixture([{b:{bookId:'a',title:'Book'},t:{shelf:'read'}}]);assert.equal(f.find('ll-shelf').hidden,true);assert.equal(f.find('ll-public-shelf').hidden,false)});
test('recommended home defaults only select Living Library and Discover retains one collection destination',()=>{const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');assert.ok(h.includes("const visible=['sl-v2-living'];recommendedLayout="));assert.ok(h.includes('trimDiscover'));assert.ok(h.includes("const col=button('Collections',()=>go('collections'))"));assert.ok(!h.includes("if(!initial.slHomeTrimV38){const id=find(w=>w.node.dataset.daily==='edition')"))});

test('favourites distinguish an empty shelf from a filtered result and recover in place',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function favorites(root)'),b=h.indexOf('function moods(root)',a);assert.ok(a>=0&&b>a);
 const node=(tag,cls='',text='')=>({tag,className:cls,textContent:text,children:[],classList:{add(){}},append(...ns){this.children.push(...ns)},replaceChildren(...ns){this.children=ns},setAttribute(){},focus(){this.focused=true}});
 let records=[{b:{title:'A book'},favorite:true}],input,nav=[];
 const root=node('main');const E=node,B=(text,fn)=>Object.assign(node('button','',text),{onclick:fn});
 const filterControl=(root,label,fn)=>{input=node('input');input.value='';input.oninput=()=>fn(input.value);root.append(input);return input};
 const fixture={root,E,B,filterControl,title:()=>{},visible:()=>records,favorite:r=>r.favorite,matches:(r,q)=>r.b.title.toLowerCase().includes(q.toLowerCase()),grid:(box,rows)=>box.append(node('div','grid',String(rows.length))),window:{sw878Navigate:k=>nav.push(k)}};
 new Script(h.slice(a,b)+';favorites(root);').runInNewContext(fixture);
 const [tools,status,box]=root.children;assert.equal(status.textContent,'1 favourite');input.value='xyz';input.oninput();assert.equal(status.textContent,'0 of 1 favourites');assert.equal(box.children[0].children[0].textContent,'No matching favourites');tools.children[1].onclick();assert.equal(input.value,'');assert.equal(input.focused,true);records=[];input.oninput();assert.equal(box.children[0].children[0].textContent,'Keep the stories you love');box.children[0].children[2].onclick();assert.deepEqual(nav,['books']);
});

test('reading desk can switch between multiple current books and log against the chosen one',()=>{const f=fixture([{b:{bookId:'a',title:'First',pages:100},t:{shelf:'currently-reading',page:20}},{b:{bookId:'b',title:'Second',pages:200},t:{shelf:'currently-reading',page:60}}]);const picker=f.find('ll-current-picker');assert.equal(picker.children.length,2);picker.value='b';picker.onchange();assert.equal(f.find('ll-progress').value,60);f.find('ll-reading-actions').children[0].onclick();assert.equal(f.select.value,'b');assert.equal(f.selected(),1)});
test('session-only readers can keep logging without adding a book',()=>{const f=fixture([],[{date:'2026-12-07',minutes:3,pages:0}]);const log=f.find('ll-current').children.find(n=>n.textContent==='Log reading session');assert.ok(log);log.onclick();assert.equal(f.selected(),1)});
test('fresh reader can choose to log a session without a catalogue title',()=>{const f=fixture();const action=f.find('ll-first-copy').children.find(n=>n.textContent==='Log a reading session without a book');assert.ok(action);action.onclick();assert.equal(f.selected(),1)});

test('manual reading dialog offers an unlinked session and leaves duration and pages blank',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function openSession(){'),b=h.indexOf('function closeSession(){',a);assert.ok(a>=0&&b>a);
 const nodes=Object.fromEntries(['sessionBook','sessionDate','sessionMinutes','sessionPages','sessionThought','sessionBackdrop'].map(id=>[id,{value:'',style:{}}]));
 const context={document:{getElementById:id=>nodes[id]},sw833VisibleBooks:()=>[],bookCatalog:()=>[],bookKey:b=>b.bookId,esc:v=>v,getTrack:()=>({}),localDateString:()=> '2026-12-07'};
 new Script(h.slice(a,b)+';openSession();').runInNewContext(context);
 assert.match(nodes.sessionBook.innerHTML,/No specific book/);assert.equal(nodes.sessionMinutes.value,'');assert.equal(nodes.sessionPages.value,'');assert.equal(nodes.sessionBackdrop.style.display,'flex');
});

test('Undo rejects cross-library, stale-owner and active-session restoration',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function sl40UndoScope(){'),b=h.indexOf('persistTracker=function(){',a);assert.ok(a>=0&&b>a);
 const owner={},profile={id:'one'},nodes={sessionBackdrop:{style:{display:'none'}},sw852Reset:{disabled:true}},state={active:'one'};
 const context={swNative:{getItem:()=>state.active},swProfile:profile,swPrefix:'sw8.one.',trackerData:owner,sw954Restoring:false,sw956ImportBusy:false,pdfSession:null,$:id=>nodes[id],document:{querySelector:()=>null}};
 const checks=new Script(h.slice(a,b)+';({scope:sl40UndoScope,available:sl40UndoAvailable,busy:sl40UndoBusy})').runInNewContext(context);
 const entry={scope:'sw8.one.',owner};assert.equal(checks.available(entry),true);assert.equal(checks.available({scope:'sw8.two.',owner}),false);assert.equal(checks.available({scope:'sw8.one.',owner:{}}),false);state.active='two';assert.equal(checks.available(entry),false);state.active='one';assert.equal(checks.busy(),false);nodes.sw852Reset.disabled=false;assert.equal(checks.busy(),true);nodes.sw852Reset.disabled=true;nodes.sessionBackdrop.style.display='flex';assert.equal(checks.busy(),true);nodes.sessionBackdrop.style.display='none';context.pdfSession={};assert.equal(checks.busy(),true);context.pdfSession=null;context.sw956ImportBusy=true;assert.equal(checks.busy(),true);
});

test('book dossier retains a unique semantic About heading and native book controls',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),css=readFileSync(new URL('../storyloom-editorial-v40.css',import.meta.url),'utf8');
 assert.equal(h.split('id="sl40AboutHeading"').length,2);
 assert.match(h,/id="bookDetailsDescription" aria-labelledby="sl40AboutHeading"/);
 for(const id of ['bookDetailsTitle','bookDetailsAuthor','bookDetailsCover','bookDetailsFacts','bookDetailsActions','bookDetailsSource'])assert.equal(h.split('id="'+id+'"').length,2,id);
 assert.match(css,/#bookDetailsFacts \.book-details-fact\{[^}]*border:0!important/);
 assert.match(css,/#bookDetailsDescription::before\{content:none!important/);
 assert.match(css,/\.sl40-book-primary\{[^}]*background:var\(--ink\)/);
});

test('pages-only activity displays pages and rejects non-finite values',()=>{const f=fixture([],[{date:'2026-12-07',minutes:Infinity,pages:12},{date:'2026-12-07',minutes:-2,pages:Infinity}]);assert.equal(f.find('ll-today').textContent,'Today · 0 min · 12 pages');assert.equal(f.find('ll-rhythm-summary').children[0].textContent,'12 pages');assert.equal(f.find('ll-week-chart')['aria-label'],'Pages read over the last seven days')});

test('reading estimate uses only paired sessions for selected book',()=>{const f=fixture([{b:{bookId:'a',title:'Book',pages:200},t:{shelf:'currently-reading',page:100}}],[{id:'a',date:'2026-12-07',minutes:20,pages:10},{id:'a',date:'2026-12-07',minutes:100,pages:0},{id:'b',date:'2026-12-07',minutes:1,pages:100}]);const copy=f.find('ll-current-copy');assert.ok(copy.children.some(n=>n.textContent==='Estimated reading time left: 3h 20m · based on logged sessions'))});
test('reading estimate remains absent without paired samples',()=>{const f=fixture([{b:{bookId:'a',title:'Book',pages:200},t:{shelf:'currently-reading',page:100}}],[{id:'a',date:'2026-12-07',minutes:20,pages:0}]);assert.ok(!f.find('ll-current-copy').children.some(n=>n.textContent.startsWith('Estimated reading time left:')))});
