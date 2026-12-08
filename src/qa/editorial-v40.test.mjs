import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Script} from 'node:vm';
import {applyEditorial,surfaces} from '../storyloom-editorial-v40.mjs';
const source=readFileSync(new URL('../storyloom-living-library.mjs',import.meta.url),'utf8');
const runtime=source.slice(source.indexOf('const runtime=')+'const runtime='.length,source.indexOf('\nconst css=')).trim().replace(/;$/,'');
function fixture(rows=[],sessions=[],publicBooks=[{title:'Editorial title',author:'Author',bookId:'editorial:1'}]){
 const node=(tag)=>({tag,children:[],get childElementCount(){return this.children.length},get lastElementChild(){return this.children.at(-1)||null},get firstChild(){return this.children[0]||null},dataset:{},style:{},hidden:false,textContent:'',className:'',append(...ns){this.children.push(...ns)},replaceChildren(...ns){this.children=ns},setAttribute(k,v){this[k]=v},classList:{contains:()=>false,toggle(){}},querySelector:()=>null});
 const root=node('div'),home=node('section'),select={value:''},minutes={value:20},pages={value:10};let nav=[],selected=0,hydrated=0;
 const document={getElementById:id=>({readingPage:home,'ll-new':root,sessionBook:select,sessionMinutes:minutes,sessionPages:pages}[id]||null),createElement:node};
 const window={sw878Navigate:k=>nav.push(k)};

 new Script('('+runtime+')(publicBooks)').runInNewContext({document,window,publicBooks,MutationObserver:class{observe(){}},requestAnimationFrame:()=>{},swRows:()=>rows,trackerData:{sessions},sl988HasFinished:(b,t)=>t.shelf==='read',swEligible:r=>!!r.eligible,bookKey:b=>b.bookId,safeEncode:encodeURIComponent,coverPlaceholder:()=>'<span>cover</span>',hydrateCovers:()=>hydrated++,openAddBook:()=>{},openBookDetails:()=>{},openSession:()=>selected++,localDateString:()=> '2026-12-07'});
 const find=(n,cls)=>n.className===cls?n:n.children.map(c=>find(c,cls)).find(Boolean);return {root,find:cls=>find(root,cls),nav,select,minutes,pages,selected:()=>selected,hydrated:()=>hydrated};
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
 const context={window:{},swNative:{getItem:()=>state.active},swProfile:profile,swPrefix:'sw8.one.',trackerData:owner,sw954Restoring:false,sw956ImportBusy:false,pdfSession:null,$:id=>nodes[id],document:{querySelector:()=>null}};
 const checks=new Script(h.slice(a,b)+';({scope:sl40UndoScope,available:sl40UndoAvailable,busy:sl40UndoBusy})').runInNewContext(context);
 assert.equal(context.window.sl40UndoBusy,checks.busy);const entry={scope:'sw8.one.',owner};assert.equal(checks.available(entry),true);assert.equal(checks.available({scope:'sw8.two.',owner}),false);assert.equal(checks.available({scope:'sw8.one.',owner:{}}),false);state.active='two';assert.equal(checks.available(entry),false);state.active='one';assert.equal(checks.busy(),false);nodes.sw852Reset.disabled=false;assert.equal(checks.busy(),true);nodes.sw852Reset.disabled=true;nodes.sessionBackdrop.style.display='flex';assert.equal(checks.busy(),true);nodes.sessionBackdrop.style.display='none';context.pdfSession={};assert.equal(checks.busy(),true);context.pdfSession=null;context.sw956ImportBusy=true;assert.equal(checks.busy(),true);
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

test('reading desk reports measured pace and recent sessions only for selected book',()=>{const f=fixture([{b:{bookId:'a',title:'Book',pages:200},t:{shelf:'currently-reading',page:100}}],[{id:'a',date:'2026-12-05',minutes:20,pages:10},{id:'a',date:'2026-12-07',minutes:10,pages:5},{id:'b',date:'2026-12-07',minutes:1,pages:100}]);assert.ok(f.find('ll-current-copy').children.some(n=>n.textContent==='Your reading pace: 30 pages/hour · 2 paired sessions'));const history=f.find('ll-recent-sessions');assert.equal(history.children.length,3);assert.equal(history.children[1].children[0].textContent,'2026-12-07');assert.equal(history.children[2].children[0].textContent,'2026-12-05')});
test('library health uses native visible rows and never writes library state',()=>{const source=readFileSync(new URL('../storyloom-editorial-v40.mjs',import.meta.url),'utf8');const a=source.indexOf(" const library=D.getElementById('booksPage');"),b=source.indexOf(" const seriesPage=D.getElementById('seriesPage');",a);assert.ok(a>=0&&b>a);const runtime=source.slice(a,b);const node=(tag)=>({tag,children:[],dataset:{},hidden:false,textContent:'',append(...ns){this.children.push(...ns)},replaceChildren(...ns){this.children=ns},setAttribute(k,v){this[k]=v},querySelector(){return null},focus(){}});const header=node('header'),grid=node('div'),library=node('section');library.querySelector=()=>header;grid.before=n=>library.append(n);const rows=[{b:{bookId:'1',title:'Same',author:'Writer',pages:100},t:{shelf:'read',page:110}},{b:{bookId:'2',title:'Same',author:'Writer',coverUrl:'https://example.test/cover'},t:{shelf:'to-read'}},{b:{bookId:'3',title:'Unknown',author:''},t:{}}];const before=JSON.stringify(rows),opened=[];new Script(runtime).runInNewContext({D:{getElementById:id=>id==='booksPage'?library:grid,createElement:node},sw833VisibleRows:()=>rows,bookKey:b=>b.bookId,safeEncode:encodeURIComponent,openBookDetails:id=>opened.push(id)});header.children[0].onclick();const area=library.children[0];assert.equal(area.hidden,false);const summary=area.children[4],issues=area.children[5];assert.ok(summary.children.some(n=>n.textContent==='Possible duplicate editions · 2'));assert.ok(summary.children.some(n=>n.textContent==='Progress exceeds page count · 1'));assert.ok(summary.children.some(n=>n.textContent==='Finished without recorded date · 1'));assert.ok(summary.children.some(n=>n.textContent==='Missing author · 1'));issues.children[0].children[0].children[1].onclick();assert.equal(opened.length,1);assert.equal(JSON.stringify(rows),before);});

test('Series Concierge separates reading paths from publication and preserves release evidence',()=>{const source=readFileSync(new URL('../storyloom-editorial-v40.mjs',import.meta.url),'utf8');const a=source.indexOf(" const seriesPage=D.getElementById('seriesPage');"),b=source.indexOf(" const authorPreference=D.getElementById('sl40AvoidAuthors');",a);assert.ok(a>=0&&b>a);const node=tag=>({tag,children:[],hidden:false,textContent:'',append(...ns){this.children.push(...ns)},replaceChildren(...ns){this.children=ns},setAttribute(k,v){this[k]=v},querySelector(){return null},focus(){}});const header=node('header'),grid=node('div'),page=node('section');page.querySelector=()=>header;grid.before=n=>page.append(n);const series=[{id:'a',name:'Alpha',author:'Writer',p:{state:'ready',readingState:'not_started',finished:0,total:3,next:{title:'First'}}},{id:'b',name:'Beta',author:'Writer',p:{state:'waiting',readingState:'caught_up',finished:2,total:2},m:{sourceUrl:'https://example.test/news',planned:[{title:'Third',note:'Third',optional:false}]}},{id:'c',name:'Gamma',p:{state:'abandoned'},m:{planned:[{title:'Excluded release'}]}}];const trackerData={watchlist:[{title:'Manual title',series:'Delta',date:'2026-12-20'},{title:'Third',series:'Beta',date:'2026-12-21'}]};const before=JSON.stringify(trackerData);new Script(source.slice(a,b)).runInNewContext({D:{getElementById:id=>id==='seriesPage'?page:id==='seriesGrid'?grid:null,createElement:node},BASE:{series},trackerData,bookCatalog:()=>[],sw833SeriesBooks:()=>[1],meta:s=>s.m||{},sl62dPath:s=>s.p,sl62Planned:m=>m.planned||[],sw833SeriesExcluded:()=>false,validTrackerDate:()=>true,sw859DateStatus:()=> 'Scheduled date',localDateString:()=> '2026-12-07',safeEncode:encodeURIComponent,openSeries:()=>{},sl60IsFavourite:name=>name==='Writer',URL});header.children[0].onclick();const area=page.children[0],tabs=area.children.find(n=>n.className==='sl40-concierge-tabs'),results=area.children.find(n=>n.className==='sl40-concierge-results');assert.ok(tabs.children.some(n=>n.textContent==='Ready to binge · 1'));assert.ok(tabs.children.some(n=>n.textContent==='Caught up · 1'));assert.equal(tabs.children.filter(n=>!n.hidden&&n['aria-pressed']!==undefined).length,4);assert.equal(tabs.children.find(n=>n.textContent==='Caught up · 1').hidden,true);tabs.children.find(n=>n.textContent==='More paths').onclick();assert.equal(tabs.children.find(n=>n.textContent==='Caught up · 1').hidden,false);tabs.children.find(n=>n.textContent==='Release radar · 2').onclick();assert.equal(results.children.length,2);assert.equal(results.children[0].children[0].children[0].textContent,'Manual title');assert.equal(results.children[1].children[0].children[0].textContent,'Third');assert.ok(results.children[1].children[0].children.some(n=>n.textContent.includes('Saved date: 2026-12-21')));tabs.children.find(n=>n.textContent==='Followed author releases · 1').onclick();assert.equal(results.children.length,1);assert.equal(results.children[0].children[0].children[0].textContent,'Third');assert.equal(JSON.stringify(trackerData),before)});

test('native bulk and edition operations retain guarded save and undo boundaries',()=>{const source=readFileSync(new URL('../index.html',import.meta.url),'utf8');const a=source.indexOf('function sw914Bulk(){'),b=source.indexOf('\n(()=>{',a);assert.ok(a>=0&&b>a);const bulk=source.slice(a,b);assert.match(bulk,/slRC5Snapshot/);assert.match(bulk,/readCountHistory/);assert.match(bulk,/scope:swPrefix/);assert.match(bulk,/u.scope!==swPrefix/);assert.match(bulk,/if\(!persistTracker\(\)\)\{rollback\(\);return;\}/);assert.match(source,/sl48EditionUndo=\{before,after,owner:trackerData,scope:swPrefix\}/)});

test('automatic shelves separate ownership, reading status and loan dates',()=>{const source=readFileSync(new URL('../storyloom-editorial-v40.mjs',import.meta.url),'utf8');const a=source.indexOf('function sl40SmartMatches(b,mode,today){'),b=source.indexOf('\n }\n',a);assert.ok(a>=0&&b>a);const match=new Script(source.slice(a,b+3)+';sl40SmartMatches').runInNewContext({validTrackerDate:v=>/^\d{4}-\d{2}-\d{2}$/.test(v)});const today='2026-12-07';assert.equal(match({ownership:'borrowed',returnDue:'2026-12-14',shelf:'read'},'due',today),true);assert.equal(match({ownership:'borrowed',returnDue:'2026-12-06'},'overdue',today),true);assert.equal(match({ownership:'owned',returnDue:'2026-12-06'},'overdue',today),false);assert.equal(match({shelf:'to-read',pages:250},'short',today),true);assert.equal(match({shelf:'to-read',pages:0},'short',today),false);assert.equal(match({shelf:'read',rating:0},'unrated',today),true)});

test('period goals count valid logged activity without inventing dates',()=>{const source=readFileSync(new URL('../storyloom-editorial-v40.mjs',import.meta.url),'utf8');const a=source.indexOf('function sl40GoalCount(goal,done,counts,today,sessions){'),b=source.indexOf('\n }\n',a);assert.ok(a>=0&&b>a);const count=new Script(source.slice(a,b+3)+';sl40GoalCount').runInNewContext({validTrackerDate:v=>/^\d{4}-\d{2}-\d{2}$/.test(v)});const logs=[{date:'2026-12-06',minutes:20,pages:10},{date:'2026-12-06',minutes:10,pages:5},{date:'2026-11-30',minutes:50,pages:40},{date:'2026-12-08',minutes:100,pages:100},{date:'',minutes:10,pages:10},{date:'2026-12-07',minutes:Infinity,pages:-3}];assert.equal(count({type:'minutes',period:'month'},[],{},'2026-12-07',logs),30);assert.equal(count({type:'days',period:'month'},[],{},'2026-12-07',logs),1);assert.equal(count({type:'logged-pages',period:'year'},[],{},'2026-12-07',logs),55);assert.equal(count({type:'books'},[],{books:12},'2026-12-07',logs),12)});

test('compound automatic shelves require both rules, preserve existing saved shelves and reject malformed rules',()=>{const source=readFileSync(new URL('../storyloom-editorial-v40.mjs',import.meta.url),'utf8');const a=source.indexOf('function sl40SmartMatches(b,mode,today){'),b=source.indexOf('\n }\n',a);assert.ok(a>=0&&b>a);const match=new Script(source.slice(a,b+3)+';sl40SmartMatches').runInNewContext({validTrackerDate:v=>/^\d{4}-\d{2}-\d{2}$/.test(v)});const today='2026-12-07',book={ownership:'owned',shelf:'to-read',pages:200};assert.equal(match(book,'saved:owned+short:Weekend reads',today),true);assert.equal(match({...book,pages:400},'saved:owned+short:Weekend reads',today),false);assert.equal(match({...book,ownership:'borrowed'},'saved:owned+short:Weekend reads',today),false);assert.equal(match(book,'saved:owned:My library',today),true);assert.equal(match(book,'owned+all',today),false);assert.equal(match(book,'owned+short+unrated',today),false)});

test('portable smart shelf rules validate named filters without accepting malformed data',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function sl40ValidSmartRules(items){'),b=h.indexOf('function validateShelfwiseBackup(d){',a);
 assert.ok(a>=0&&b>a);const validate=new Script(h.slice(a,b)+';sl40ValidSmartRules').runInNewContext({});
 assert.equal(validate([{name:'Weekend',mode:'owned+short'}]),true);
 assert.equal(validate([]),true);assert.equal(validate([{name:'Weekend',mode:'owned+all'}]),false);
 assert.equal(validate([{name:'Weekend',mode:'owned+owned'}]),false);
 assert.equal(validate([{name:'Weekend',mode:'owned'},{name:'Weekend',mode:'short'}]),false);
 assert.equal(validate([{name:'  ',mode:'owned'}]),false);assert.equal(validate({}),false);
 assert.match(h.slice(b,b+350),/storyloomSmartShelves/);
});
test('saved shelf changes use guarded tracker persistence and reject stale rule edits',()=>{
 const source=readFileSync(new URL('../storyloom-editorial-v40.mjs',import.meta.url),'utf8');
 assert.match(source,/owner\.storyloomSmartShelves=next/);assert.match(source,/JSON\.stringify\(readRules\(\)\)!==rulesBaseline/);
 assert.match(source,/if\(!persistTracker\(\)\)throw Error\('save failed'\)/);
});

test('Series explorer searches title and author, preserves selection and offers an empty-state action',()=>{
 const source=readFileSync(new URL('../storyloom-editorial-v40.mjs',import.meta.url),'utf8'),a=source.indexOf('const replacement=`function graph(root){'),b=source.indexOf('`;',a);assert.ok(a>=0&&b>a);
 const code=source.slice(a+'const replacement=`'.length,b);
 const node=(tag,cls,txt)=>({tag,cls,textContent:txt||'',children:[],value:'',disabled:false,append(...ns){this.children.push(...ns);if(this.tag==='select'&&!this.value&&ns.length)this.value=ns[0].value},replaceChildren(...ns){this.children=ns;if(this.tag==='select')this.value=ns[0]?.value||''},setAttribute(k,v){this[k]=v}});
 const root=node('main'),nav=[],opened=[],series=[{id:'a',name:'Alpha',author:'Ada'},{id:'b',name:'Beta',author:'Bryn'},{id:'c',name:'Cancelled',author:'Ada',abandoned:true}];
 const graph=new Script(code+';graph').runInNewContext({E:node,B:(txt,fn)=>Object.assign(node('button','',txt),{onclick:fn}),title:(r,t)=>r.append(node('h2','',t)),BASE:{series},abandonedSeries:s=>s.abandoned,visible:()=>[{b:{bookId:'one'}}],ids:r=>[r.b.bookId],bookKey:b=>b.bookId,orderedKnown:s=>s.id==='a'?[{number:1,title:'First',book:{bookId:'one'}},{number:2,title:'Second'}]:[],sw833SeriesExcluded:()=>false,card:r=>node('article','',r.b.bookId),hydrateCovers:()=>{},openSeries:id=>opened.push(id),window:{sw878Navigate:id=>nav.push(id)},encodeURIComponent});
 graph(root);const [search,select]=root.children[1].children,area=root.children[3];assert.equal(select.children.length,2);assert.equal(area.children[1].children[1].textContent,'one');assert.equal(area.children[2].children[1].textContent,'Second');
 search.value='Bryn';search.oninput();assert.equal(select.value,'b');assert.equal(area.children[0].textContent,'Beta');area.children.at(-1).onclick();assert.deepEqual(opened,['b']);
 search.value='unknown';search.oninput();assert.equal(select.disabled,true);assert.equal(area.children[0].textContent,'No matching series');
 series.splice(0);const empty=node('main');graph(empty);assert.equal(empty.children[3].children[0].textContent,'Your next adventure awaits');empty.children[3].children.at(-1).onclick();assert.deepEqual(nav,['books']);
});

test('series following validates portable stable ids and rolls back failed persistence',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function sl40ValidFollows(ids){'),b=h.indexOf('function sl40SeriesFollowControl(s){',a);assert.ok(a>=0&&b>a);
 const trackerData={},context={trackerData,BASE:{series:[{id:'one'},{id:'two'}]},sl63kCheck:()=>true,window:{sl40UndoBusy:()=>false},persistTracker:()=>true};
 const api=new Script(h.slice(a,b)+';({valid:sl40ValidFollows,next:sl40NextFollows,toggle:sl40ToggleSeries,following:sl40FollowingSeries})').runInNewContext(context);
 assert.equal(api.valid(['one','one']),false);assert.equal(api.valid([' one']),false);assert.equal(api.toggle('unknown'),false);assert.equal(api.toggle('one'),true);assert.equal(api.following('one'),true);
 context.persistTracker=()=>false;assert.equal(api.toggle('one'),false);assert.equal(api.following('one'),true);
 context.persistTracker=()=>true;assert.equal(api.toggle('one'),true);assert.equal(api.following('one'),false);context.window.sl40UndoBusy=()=>true;assert.equal(api.toggle('two'),false);
});

test('Home manual entry requires real values instead of prefilled fictional reading activity',()=>{const f=fixture([{b:{bookId:'a',title:'Book',pages:100},t:{shelf:'currently-reading'}}]);f.find('ll-reading-actions').children[0].onclick();assert.equal(f.select.value,'a');assert.equal(f.minutes.value,'');assert.equal(f.pages.value,'');assert.equal(f.selected(),1)});
test('Home returns to the most recently logged active book and routes to the PDF reader',()=>{const f=fixture([{b:{bookId:'a',title:'First',pages:100},t:{shelf:'currently-reading',page:10}},{b:{bookId:'b',title:'Second',pages:200},t:{shelf:'currently-reading',page:40}}],[{id:'b',date:'2026-12-07',minutes:10,pages:4},{id:'a',date:'2026-12-06',minutes:20,pages:5}]);assert.equal(f.find('ll-current-picker').value,'b');assert.equal(f.find('ll-progress').value,40);f.find('ll-reading-actions').children[1].onclick();assert.deepEqual(f.nav,['pdfReader'])});
test('Home next reads remain finite and respect existing eligibility',()=>{const rows=Array.from({length:12},(_,i)=>({b:{bookId:String(i),title:'Book '+i},t:{shelf:'to-read'},eligible:i!==0}));const f=fixture(rows);const cards=f.find('ll-rail').children;assert.equal(cards.length,6);assert.ok(cards.every(n=>n['aria-label']!=='Open Book 0'));});

test('reading horizons use measured paired sessions and keep unknown lengths out of time filters',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function sl40ReadingPace(sessions){'),b=h.indexOf('function sw952DiscoveryCandidates(',a);assert.ok(a>=0&&b>a);
 const api=new Script(h.slice(a,b)+';({pace:sl40ReadingPace,horizon:sl40ReadingHorizon,match:sl40LengthMatches})').runInNewContext({});
 assert.equal(api.pace([{pages:10,minutes:20}]),null);
 assert.equal(api.pace([{pages:2,minutes:2},{pages:2,minutes:2}]),null);
 const pace=api.pace([{pages:30,minutes:30},{pages:15,minutes:15},{pages:500,minutes:0},{pages:Infinity,minutes:10}]);
 assert.equal(pace.pagesPerHour,60);assert.equal(pace.samples,2);
 assert.equal(api.horizon(180,pace),180);assert.equal(api.match('time-3',180,pace),true);assert.equal(api.match('time-3',181,pace),false);
 assert.equal(api.match('time-6',0,pace),false);assert.equal(api.match('time-6',200,null),false);assert.equal(api.match('',0,null),true);
 assert.equal(api.match('short',299,null),true);assert.equal(api.match('medium',300,null),true);assert.equal(api.match('long',501,null),true);
 assert.match(h,/sl40LengthMatches\(len,pages,pace\)/);
});

test('author following reuses favourite records and rolls back failed or stale writes',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function sl60ToggleAuthor(name){'),b=h.indexOf('function sl59AuthorDirectory(',a);assert.ok(a>=0&&b>a);
 const trackerData={favouriteAuthors:['Writer']},key=v=>String(v).trim().toLowerCase();const context={trackerData,window:{sl59AuthorKey:key,sl40UndoBusy:()=>false},trackerLoadFailed:false,sw954Restoring:false,sl63kCheck:()=>true,sl60AuthorFavourites:v=>v||[],persistTracker:()=>true};
 const toggle=new Script(h.slice(a,b)+';sl60ToggleAuthor').runInNewContext(context);
 assert.equal(toggle(' writer '),true);assert.equal(trackerData.favouriteAuthors.length,0);assert.equal(toggle('New Author'),true);context.persistTracker=()=>false;assert.equal(toggle('New Author'),false);assert.equal(trackerData.favouriteAuthors[0],'New Author');context.sl63kCheck=()=>false;assert.equal(toggle('Other'),false);
});
test('release calendar uses valid all-day dates and safely escapes text fields',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function sl40ReleaseCalendar('),b=h.indexOf('function renderWatchlist(){',a);assert.ok(a>=0&&b>a);
 const make=new Script(h.slice(a,b)+';sl40ReleaseCalendar').runInNewContext({TextEncoder});
 assert.equal(make({title:'Book',date:'2027-02-30'},new Date('2026-12-07T00:00:00Z')),null);
 const raw=make({title:'A, book;\nEND:VEVENT',series:'Saga',date:'2027-02-28'},new Date('2026-12-07T00:00:00Z'));assert.ok(raw);assert.match(raw,/DTSTART;VALUE=DATE:20270228/);assert.match(raw,/SUMMARY:A\\, book\\;\\nEND:VEVENT/);assert.equal(raw.split('\r\nEND:VEVENT\r\n').length,2);assert.ok(raw.split('\r\n').every(line=>new TextEncoder().encode(line).length<=75));
});

test('preferred edition resolves only within the same grouped work and retains canonical identity',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function sl40EditionChoice('),b=h.indexOf('function sl40EditionInfo(',a);assert.ok(a>=0&&b>a);
 const choose=new Script(h.slice(a,b)+';sl40EditionChoice').runInNewContext({});
 const records={a:{page:123,preferredEdition:'b'},b:{page:50,preferredEdition:'c'}};const before=JSON.stringify(records);
 assert.equal(choose(['a','b','c'],records,'a'),'b');assert.equal(choose(['a','b','c'],records,'b'),'c');assert.equal(choose(['a','b'],{a:{preferredEdition:'outside'}},'a'),'a');assert.equal(choose(['a','b'],{b:{preferredEdition:'a'}},'a'),'a');assert.equal(choose(['a','b'],{},'outside'),'');assert.equal(JSON.stringify(records),before);
});

test('tandem logging validates separate books, time allocation and single journal thought',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function sl40SessionEntries('),b=h.indexOf('function saveSession(){',a);assert.ok(a>=0&&b>a);const plan=new Script(h.slice(a,b)+';sl40SessionEntries').runInNewContext({});
 const one={id:'a',title:'A',minutes:20,pages:10},two={id:'b',title:'B',minutes:15,pages:7};const entries=plan(one,two,'2026-12-07','Cozy','Thought');
 assert.equal(entries.length,2);assert.equal(entries.reduce((n,e)=>n+e.minutes,0),35);assert.equal(entries.reduce((n,e)=>n+e.pages,0),17);assert.equal(entries[0].thought,'Thought');assert.equal(entries[1].thought,'');assert.equal(entries[1].sessionKind,'tandem');
 assert.equal(plan(one,{...two,id:'a'},'2026-12-07','',''),null);assert.equal(plan(one,{...two,id:''},'2026-12-07','',''),null);assert.equal(plan(one,{...two,minutes:1430},'2026-12-07','',''),null);assert.equal(plan(one,{...two,minutes:0,pages:0},'2026-12-07','',''),null);assert.equal(plan({...one,id:''},null,'2026-12-07','','').length,1);
});
test('session save keeps historical reading positions and rolls back both tandem records on failure',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function sl40SessionEntries('),b=h.indexOf('function daysBetween(',a);assert.ok(a>=0&&b>a);
 const trackerData={sessions:[],books:{a:{shelf:'currently-reading',page:40,total:100},b:{shelf:'read',page:200,total:200}}},books=[{bookId:'a',title:'A'},{bookId:'b',title:'B'}];
 const nodes=Object.fromEntries(Object.entries({sessionDate:'2026-12-07',sessionBook:'a',sessionMinutes:'20',sessionPages:'10',sl40TandemBook:'b',sl40TandemMinutes:'15',sl40TandemPages:'7',sessionMood:'Cozy',sessionThought:'Thought'}).map(([id,value])=>[id,{value}]));nodes.sl40Tandem={open:true};nodes.sl40SessionProgress={checked:false};
 let ok=true,closed=0;const ctx={trackerData,document:{getElementById:id=>nodes[id]},sl63kCheck:()=>true,sw954Restoring:false,sw956ImportBusy:false,localDateString:()=> '2026-12-07',validTrackerDate:()=>true,sw833VisibleBooks:()=>books,bookKey:b=>b.bookId,getTrack:b=>trackerData.books[b.bookId],slRC5Snapshot:()=>{const before=JSON.stringify(trackerData);return ()=>Object.assign(trackerData,JSON.parse(before))},persistTracker:()=>ok,closeSession:()=>closed++,renderReadingHub:()=>{},renderInsights:()=>{},render:()=>{},alert:()=>{}};
 const save=new Script(h.slice(a,b)+';saveSession').runInNewContext(ctx);save();assert.equal(trackerData.sessions.length,2);assert.equal(trackerData.books.a.page,40);assert.equal(trackerData.books.b.page,200);nodes.sl40SessionProgress.checked=true;save();assert.equal(trackerData.books.a.page,50);assert.equal(trackerData.books.b.page,200);const before=JSON.stringify(trackerData);ok=false;save();assert.equal(JSON.stringify(trackerData),before);assert.equal(closed,2);
});

 test('backdated session defaults to activity-only while permitting an explicit progress update',()=>{const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');const hook="dateInput.onchange=()=>{progress.checked=dateInput.value===localDateString()}";assert(h.includes(hook));const progress={checked:true},dateInput={value:'2026-12-06'};new Script(hook).runInNewContext({progress,dateInput,localDateString:()=> '2026-12-07'});dateInput.onchange();assert.equal(progress.checked,false);dateInput.value='2026-12-07';dateInput.onchange();assert.equal(progress.checked,true);});

test('reading analytics reject malformed activity and extreme pace outliers',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const a=h.indexOf('function sl40ReadingPace(sessions){'),b=h.indexOf('function sw952DiscoveryCandidates(',a);
 const pace=new Script(h.slice(a,b)+';sl40ReadingPace').runInNewContext({});
 const result=pace([{pages:20,minutes:20},{pages:30,minutes:30},{pages:1000000,minutes:1},{pages:4.5,minutes:10}]);
 assert.equal(result.pagesPerHour,60);assert.equal(result.samples,2);
 const source=readFileSync(new URL('../storyloom-editorial-v40.mjs',import.meta.url),'utf8'),i=source.indexOf('function sl40GoalCount(goal,done,counts,today,sessions){'),j=source.indexOf('\n }\n',i);
 const count=new Script(source.slice(i,j+3)+';sl40GoalCount').runInNewContext({validTrackerDate:()=>true});
 const logs=[{date:'2026-12-07',minutes:1441,pages:1000001},{date:'2026-12-07',minutes:20,pages:15},{date:'2026-12-06',minutes:2.5,pages:3.5}];
 assert.equal(count({type:'minutes'},[],{},'2026-12-07',logs),20);
 assert.equal(count({type:'logged-pages'},[],{},'2026-12-07',logs),15);
 assert.equal(count({type:'days'},[],{},'2026-12-07',null),0);
});

test('activity corrections retain metadata and reject unsafe edits',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8'),a=h.indexOf('function sl40CorrectActivity('),b=h.indexOf('function sl40JournalExtras(',a);assert.ok(a>=0&&b>a);
 const correct=new Script(h.slice(a,b)+';sl40CorrectActivity').runInNewContext({});
 const date='2026-12-07',valid=v=>/^\d{4}-\d{2}-\d{2}$/.test(v),original={id:'a',date,minutes:20,pages:5,thought:'keep',mood:'Cozy'};
 const next=correct(original,{date:'2026-12-06',minutes:'30',pages:'10'},date,valid);
 assert.equal(next.id,'a');assert.equal(next.thought,'keep');assert.equal(next.mood,'Cozy');assert.equal(next.minutes,30);assert.equal(next.pages,10);assert.equal(original.minutes,20);
 for(const values of [{date:'2026-12-08',minutes:20,pages:1},{date,minutes:1441,pages:1},{date,minutes:1,pages:-1},{date,minutes:0,pages:0},{date,minutes:1.5,pages:1}])assert.equal(correct(original,values,date,valid),null);
 assert.equal(correct({...original,sessionKind:'tandem'},{date,minutes:30,pages:10},date,valid),null);
 assert(h.includes("['activity','Reading activity']"));assert(h.includes("owner.sessions[index]=x"));
});
