import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
export const surfaces=['readingPage','booksPage','standalonePage','seriesPage','completePage','missingPage','discoverPage','insightsPage','pdfReaderPage','sw7Extra','sl59Authors','bookDetailsBackdrop','backdrop','sw878Dialog'];
export function applyEditorial(html,css){
 if(html.includes('id="storyloom-editorial-v40"'))return html;
 // Integrate into the regenerated release, not just the checked-in HTML snapshot.
 if(html.includes('function seriesTile(s,plan=sl62dPath(s)){')&&!html.includes('function slAtlasPublic(){')){
 const atlasReplace=(old,next)=>{assert.equal(html.split(old).length,2,'Atlas release anchor: '+old.slice(0,70));html=html.replace(old,()=>next)};
 atlasReplace('function seriesTile(s,plan=sl62dPath(s)){',"function slAtlasStatus(p){return ({verified_complete:'Publication complete',ongoing:'Ongoing / announced',core_complete:'Main story complete · wider status uncertain',catalogue_complete:'Reading order listed · completion uncertain'})[p.publication]||'Publication status uncertain'}\nfunction slAtlasNext(p){return p.orderKnown&&!['held','excluded','abandoned','order'].includes(p.state)&&p.next&&!p.next.blocked&&!p.next.ambiguous?p.next:null}\n// Public examples are bibliography only, never saved as books, progress, or library records.\nfunction slAtlasPublic(){\n const seed=[\n ['lotr','The Lord of the Rings','J. R. R. Tolkien','verified_complete','https://www.tolkienestate.com/writing/the-lord-of-the-rings/',['The Fellowship of the Ring','The Two Towers','The Return of the King'],'Tolkien Estate describes the complete three-volume publication.'],\n ['hdm','His Dark Materials','Philip Pullman','verified_complete','https://www.penguinrandomhouse.com/series/HDM/his-dark-materials/',['The Golden Compass','The Subtle Knife','The Amber Spyglass'],'Publisher identifies the third novel as the conclusion of the trilogy.'],\n ['hunger','The Hunger Games','Suzanne Collins','catalogue_complete','https://www.scholastic.com/newsroom/online-press-kits/hunger-games-series.html',['The Hunger Games','Catching Fire','Mockingjay','The Ballad of Songbirds and Snakes','Sunrise on the Reaping'],'Publisher lists five published novels; this is publication order, not a verified finale.'],\n ['dust','The Book of Dust','Philip Pullman','catalogue_complete','https://www.penguinrandomhouse.com/books/136447/his-dark-materials-the-golden-compass-book-1-by-philip-pullman/',['La Belle Sauvage','The Secret Commonwealth','The Rose Field'],'Publisher lists the three novels; no independent finale claim is made here.']\n ].map(([id,name,author,status,sourceUrl,publishedTitles,evidence])=>({id,name,author,meta:{status,sourceUrl,sourceTitle:'Publisher / estate bibliography',evidence,publishedTitles,mainTitles:publishedTitles,titleNumbers:Object.fromEntries(publishedTitles.map((t,i)=>[t,i+1])),mainCount:publishedTitles.length}}));\n const unique=new Map();for(const r of [...(sl1013Data.series||[]).filter(r=>r.meta?.sourceUrl&&r.meta?.publishedTitles?.length),...seed])unique.set(sl1013Key(r.name,r.author),r);\n return [...unique.values()].map(r=>({id:'atlas-public:'+r.id,name:r.name,author:r.author,books:[],meta:r.meta,atlasPublic:true}))\n}\nfunction slAtlasCover(s,x,size='M'){const title=x?.title||s.name,author=s.author;const isbn=({'The Golden Compass':'9780375823459','The Hunger Games':'9780439023481','Catching Fire':'9780439023498','Mockingjay':'9780439023511','The Fellowship of the Ring':'9780547928210','The Two Towers':'9780547928203','The Return of the King':'9780547928197'})[title]||'';const b=x?.book;return coverPlaceholder(b?{...b,isbn13:b.isbn13||isbn,title}:{title,author,isbn13:isbn},size)}\n\nfunction slAtlasFind(id){return BASE.series.find(x=>String(x.id)===String(id))||(String(id).startsWith('atlas-public:')?slAtlasPublic().find(x=>x.id===id):null)}\nfunction slAtlasTile(s,p){const next=slAtlasNext(p),first=p.main[0]||orderedKnown(s)[0],cover=slAtlasCover(s,first,'M'),pub=slAtlasStatus(p),progress=p.total?p.finished+' of '+p.total+' read':'Reading order unconfirmed',kind=p.publication==='verified_complete'?'complete':p.publication==='ongoing'?'ongoing':'uncertain',nextText=next?next.title:p.orderKnown&&!p.next&&p.total?(p.publication==='ongoing'?'Caught up · awaiting release':'All listed main books read'):'Check reading order',link=safeEncode(s.id);\n const row='<div class=\"sl-atlas-row\"><div class=\"sl-atlas-series-name\"><span class=\"sl-atlas-cover\">'+cover+'</span><div><button type=\"button\" class=\"sl-atlas-title\" data-atlas-series=\"'+esc(link)+'\">'+esc(s.name)+'</button><small>'+esc(s.author||'Author not listed')+'</small></div></div><div><span class=\"sl-atlas-status\" data-status=\"'+kind+'\">'+esc(pub)+'</span></div><div class=\"sl-atlas-progress\">'+esc(progress)+(p.total?'<progress aria-label=\"Listed main books read\" max=\"'+p.total+'\" value=\"'+p.finished+'\"></progress>':'')+'</div><div class=\"sl-atlas-next\">'+(next?'<span class=\"sl-atlas-cover\">'+slAtlasCover(s,next,'M')+'</span>':'')+'<div><span>'+esc(nextText)+'</span>'+(next?'<small>'+ (next.owned?'In library':'Not in library')+(p.verified?'':' · listed order')+'</small>':'')+'</div></div><button type=\"button\" class=\"sl-atlas-open secondary\" aria-label=\"View reading order for '+esc(s.name)+'\" data-atlas-series=\"'+esc(link)+'\">›</button></div>';\n return seriesTile(s,p).replace('<article class=\"tile sw868-series\">','<article class=\"tile sw868-series\">'+row+(s.atlasPublic?'<div class=\"sl-atlas-public-gallery\">'+orderedKnown(s).filter(x=>x.kind!=='upcoming').slice(0,3).map(x=>'<span class=\"sl-atlas-cover\">'+slAtlasCover(s,x,'M')+'</span>').join('')+'</div>':''));\n}\nlet slAtlasBookReturn=null,slAtlasSeriesReturn=null;\nfunction seriesTile(s,plan=sl62dPath(s)){");
 const from=html.indexOf("if(active==='series'){renderSeriesRadar(list,plan);"),to=html.indexOf("if(active==='complete')",from);
 assert(from>=0&&to>from,'Atlas overview release anchor');
 html=html.slice(0,from)+"if(active==='series'){const page=document.getElementById('seriesPage'),guest=!bookCatalog().length||!BASE.series.some(s=>sw833SeriesBooks(s).some(b=>!!ownBook(s,b.title))),publicMode=guest||page.dataset.atlasScope==='public';page.dataset.atlasGuest=String(guest);page.dataset.atlasPublic=String(publicMode);if(publicMode){const q=document.getElementById('search').value;list=seriesSort(slAtlasPublic().filter(s=>!q||swSearchMatch(q,s.name,s.author,s.meta.publishedTitles)),plan)}if(!publicMode)renderSeriesRadar(list,plan);if(sl62dSeriesFilter!=='all'&&!publicMode)list=list.filter(s=>sl62dMatches(plan(s).state,sl62dSeriesFilter));document.getElementById('seriesCount').textContent=`${list.length} series`;renderPaged('seriesGrid',list,'series',18,s=>slAtlasTile(s,plan(s)),'<div class=\"empty\">No matching series. <button type=\"button\" class=\"secondary\" data-atlas-reset>Clear search and filters</button></div>');hydrateCovers(document.getElementById('seriesPage'));return;}"+html.slice(to);
 atlasReplace("s=BASE.series.find(v=>String(v.id)===id);if(!s)return null;const x=orderedKnown(s)", "s=slAtlasFind(id);if(!s)return null;const x=orderedKnown(s)");
 atlasReplace("let s=BASE.series.find(x=>x.id===decodeURIComponent(enc));if(!s)return;activeId=s.id;", "let s=slAtlasFind(decodeURIComponent(enc));if(!s)return;slAtlasSeriesReturn={node:document.activeElement,key:enc,scroll:window.scrollY};activeId=s.id;");
 atlasReplace("let covers=s.books.slice(0,2).map(b=>coverPlaceholder(b,'M')).join('')", "let covers=books.filter(x=>x.kind!=='upcoming').slice(0,3).map(x=>slAtlasCover(s,x,'M')).join('')");
 atlasReplace("image=coverPlaceholder(b?{...b,title:x.title}:{title:x.title,author:s.author},'M')", "image=slAtlasCover(s,x,'M')");
 atlasReplace("document.getElementById('close').onclick=()=>document.getElementById('backdrop').style.display='none';document.getElementById('backdrop').onclick=e=>{if(e.target.id==='backdrop')e.currentTarget.style.display='none'};", "function slAtlasCloseSeries(){document.getElementById('backdrop').style.display='none';const r=slAtlasSeriesReturn;slAtlasSeriesReturn=null;if(r){const restore=()=>{if(document.getElementById('backdrop').style.display==='flex')return;const node=r.node?.isConnected?r.node:[...document.querySelectorAll('[data-atlas-series]')].find(n=>n.dataset.atlasSeries===r.key);if(node?.getClientRects().length)node.focus({preventScroll:true});window.scrollTo(0,r.scroll)};restore();requestAnimationFrame(()=>requestAnimationFrame(restore))}}document.getElementById('close').onclick=slAtlasCloseSeries;document.getElementById('backdrop').onclick=e=>{if(e.target.id==='backdrop')slAtlasCloseSeries()};");
 atlasReplace("const backButton=document.createElement('button');backButton.type='button';backButton.className='secondary smallbtn sl-series-return';backButton.textContent='← Back to series books';backButton.onclick=()=>{closeBookDetails();document.getElementById('mTitle')?.scrollIntoView({block:'nearest'})};", "slAtlasBookReturn={node:document.activeElement,scroll:document.querySelector('#backdrop .modal')?.scrollTop||0};const backButton=document.createElement('button');backButton.type='button';backButton.className='secondary smallbtn sl-series-return';backButton.textContent='← Back to reading order';backButton.onclick=()=>closeBookDetails();");
 atlasReplace("relationshipReturnIndex=null}\nfunction openRelationshipBook", "relationshipReturnIndex=null;if(slAtlasBookReturn){const r=slAtlasBookReturn;slAtlasBookReturn=null;const modal=document.querySelector('#backdrop .modal');if(modal&&document.getElementById('backdrop').style.display==='flex'){modal.scrollTop=r.scroll;if(r.node?.isConnected)r.node.focus({preventScroll:true})}}}\nfunction openRelationshipBook");
 }

 for(const id of surfaces.filter(x=>!['sw7Extra','sl59Authors','sw878Dialog'].includes(x)))assert(html.includes('id="'+id+'"'),'Missing surface '+id);
 assert.equal(html.split('</body>').length,2);
 const oldFavourites="function favorites(root){title(root,'Your favourites','A shelf of books you love. Tap the heart on any book editor or card.');let box=E('div');filterControl(root,'Search favourites',q=>paint(q));root.append(box);function paint(q=''){box.replaceChildren();grid(box,visible().filter(r=>favorite(r)&&matches(r,q)),'No favourites yet. Open a book editor and tap the heart.')}paint()}";
 if(html.includes('function favorites(root)')){assert.equal(html.split(oldFavourites).length,2,'V40 favourites integration');html=html.replace(oldFavourites,()=>"function favorites(root){title(root,'Your favourites','A personal shelf of the stories you want to keep close.');const tools=E('div','sl40-fav-tools'),box=E('div'),status=E('p','muted sl40-fav-status');status.setAttribute('aria-live','polite');const input=filterControl(tools,'Search favourites',q=>paint(q));const clear=B('Clear search',()=>{input.value='';paint();input.focus()});clear.classList.add('secondary');tools.append(clear);root.append(tools,status,box);function paint(q=''){const all=visible().filter(favorite),filtered=all.filter(r=>matches(r,q));clear.hidden=!q.trim();status.textContent=q.trim()?filtered.length+' of '+all.length+' favourites':all.length+' favourite'+(all.length===1?'':'s');box.replaceChildren();if(filtered.length){grid(box,filtered);return;}const empty=E('div','sl40-fav-empty');empty.append(E('h3','',all.length?'No matching favourites':'Keep the stories you love'),E('p','muted',all.length?'Try another title or author.':'Mark a book as a favourite using the heart in its editor.'));const action=B(all.length?'Clear search':'Browse your library',()=>{if(all.length){input.value='';paint();input.focus()}else window.sw878Navigate('books')});empty.append(action);box.append(empty)}paint()}");const award="rows=visible().filter(r=>r.t.shelf==='read').sort((a,b)=>a.b.title.localeCompare(b.b.title))";assert.equal(html.split(award).length,2,'V40 awards historical finish integration');html=html.replace(award,"rows=visible().filter(r=>sl988HasFinished(r.b,r.t)).sort((a,b)=>a.b.title.localeCompare(b.b.title))");}



 // Series explorer: search within the existing reading-order surface, no parallel page.
 if(html.includes('function graph(root){')){
 const a=html.indexOf('function graph(root){'),b=html.indexOf('\nconst sw40ViewSignatures=',a);assert(a>=0&&b>a,'Series explorer boundary');
 const replacement=`function graph(root){title(root,'Series explorer','Follow the reading order, one book at a time.');const series=BASE.series.filter(s=>!abandonedSeries(s)).slice().sort((a,b)=>a.name.localeCompare(b.name));const controls=E('div','sl40-explorer-controls'),search=E('input'),sel=E('select'),area=E('div','sw37-series-flow'),status=E('p','muted');search.type='search';search.placeholder='Find a series or author';search.setAttribute('aria-label','Find a series or author');sel.setAttribute('aria-label','Choose series');status.setAttribute('role','status');controls.append(search,sel);root.append(controls,status,area);function options(){const current=sel.value,q=search.value.trim().toLocaleLowerCase(),list=series.filter(s=>!q||[s.name,s.author].join(' ').toLocaleLowerCase().includes(q));sel.replaceChildren();for(const s of list){const o=E('option','',s.name+' · '+(s.author||''));o.value=s.id;sel.append(o)}if(list.some(s=>s.id===current))sel.value=current;sel.disabled=!list.length;status.textContent=list.length+' series';paint()}function paint(){area.replaceChildren();const s=series.find(s=>s.id===sel.value);if(!s){area.append(E('h3','',series.length?'No matching series':'Your next adventure awaits'),E('p','muted',series.length?'Try a different title or author.':'Add a series book to your library to explore its reading order.'));if(!series.length)area.append(B('Browse your library',()=>window.sw878Navigate('books')));return}area.append(E('h3','',s.name));const indexed=new Map();for(const r of visible())for(const id of ids(r))indexed.set(id,r);const ordered=orderedKnown(s).filter(item=>!sw833SeriesExcluded(s,item.title||item.book?.title));for(const item of ordered){const node=E('div','sw37-series-node');node.append(E('span','sw37-step',String(item.number??'—')));const r=item.book?indexed.get(bookKey(item.book)):null;if(r)node.append(card(r));else node.append(E('strong','',item.title||'Unlinked title'));area.append(node)}if(!ordered.length)area.append(E('p','muted','No confirmed reading-order entries yet.'));area.append(B('Full series details',()=>openSeries(encodeURIComponent(s.id))));hydrateCovers(area)}search.oninput=options;sel.onchange=paint;options()}`;
 new Script(replacement);html=html.slice(0,a)+replacement+html.slice(b);
 }

 // Keep native bulk and edition tools; strengthen their existing write boundaries.
 if(html.includes('function sw914Bulk(){')){
 const start=html.indexOf('function sw914Bulk(){'),end=html.indexOf('\n(()=>{',start);assert(end>start,'Bulk tool boundaries');
 let code=html.slice(start,end);
 code=code.replace("if(!rows.length)return alert('Select at least one book.');","if(!sl63kCheck()||sl40UndoBusy())return alert('Finish your current reading session or import before editing books.');if(!rows.length)return alert('Select at least one book.');if(rows.length!==selected.size)return alert('Some selected books are no longer available. Clear your selection and try again.');");
 code=code.replace("if(!confirm('Change shelf for '+rows.length+' books? Existing dates and progress are retained.'))return;","const owner=trackerData;if(!confirm('Move '+rows.length+' books to '+trackerShelfName(shelf)+'? Reading dates, notes and progress will be kept.'))return;if(owner!==trackerData||!sl63kCheck()||sl40UndoBusy())return;const rollback=slRC5Snapshot(['books','readCountHistory','rereadDates']);");
 code=code.replace("rows.forEach(r=>sw831SetShelf(r.b,shelf));if(!persistTracker())return;","rows.forEach(r=>{if(sl988HasFinished(r.b,r.t)){const id=bookKey(r.b);trackerData.readCountHistory??={};trackerData.readCountHistory[id]=Math.max(1,Number(trackerData.readCountHistory[id])||0,sw820Count(r));}sw831SetShelf(r.b,shelf)});if(!persistTracker()){rollback();return;}");
 code=code.replace("sw914Undo={owner:trackerData,before,after:","sw914Undo={owner:trackerData,scope:swPrefix,before,after:");
 code=code.replace("if(!u||u.owner!==trackerData||u.after.some","if(!sl63kCheck()||sl40UndoBusy()||!u||u.owner!==trackerData||u.scope!==swPrefix||u.after.some");
 code=code.replace("for(const [id,v] of u.before)","const rollback=slRC5Snapshot(['books']);for(const [id,v] of u.before)");
 code=code.replace("if(!persistTracker())return;sw914Undo=null","if(!persistTracker()){rollback();return;}sw914Undo=null");
 new Script(code);html=html.slice(0,start)+code+html.slice(end);
 }
 if(html.includes('function sl48SaveEditionChange(before)')){
 html=html.replace('sl48EditionUndo={before,after};','sl48EditionUndo={before,after,owner:trackerData,scope:swPrefix};');
 html=html.replace("if(!undo||JSON.stringify(sl48EditionSnapshot())","if(!sl63kCheck()||sl40UndoBusy()||!undo||undo.owner!==trackerData||undo.scope!==swPrefix||JSON.stringify(sl48EditionSnapshot())");
 html=html.replace("function sw88DuplicateResolve(a,b,decision){const rows=","function sw88DuplicateResolve(a,b,decision){if(!sl63kCheck()||sl40UndoBusy())return alert('Finish your current reading session or import before reviewing editions.');const rows=");
 html=html.replace("function sw88SafeDuplicates(){const rows=","function sw88SafeDuplicates(){if(!sl63kCheck()||sl40UndoBusy())return alert('Finish your current reading session or import before reviewing editions.');const rows=");
 html=html.replace(" · ID ${esc(String(x.bookId))}","");
 }

 // Edition information is optional and never rewrites the reader's selected work.
 if(html.includes('function openBookDetails(enc){')){
 const anchor="const facts=[];const add=(label,value)=>";
 assert.equal(html.split(anchor).length,2,'Book facts integration');
 html=html.replace(anchor,"sl40EditionInfo(b,info);"+anchor);
 const at=html.indexOf('function openBookDetails(enc){');
 const helper=`function sl40EditionChoice(ids,records,current){const valid=new Set(ids);if(!valid.has(current))return '';const ordered=[current,...ids.filter(id=>id!==current)];for(const id of ordered){const preferred=records?.[id]?.preferredEdition;if(typeof preferred==='string'&&valid.has(preferred))return preferred}return current}
 function sl40EditionInfo(b,info){
 const host=document.getElementById('bookDetailsFacts');if(!host)return;
 let root=document.getElementById('sl40EditionInfo');if(!root){root=document.createElement('details');root.id='sl40EditionInfo';host.after(root)}
 const current=bookKey(b),same=root.dataset.book===current;root.dataset.book=current;root.replaceChildren();if(!same)root.open=false;
 const e=(tag,txt)=>{const n=document.createElement(tag);n.textContent=txt;return n};
 const fields=[['Format',info?.format||b.format||b.binding],['Language',info?.language||b.language],['Publisher',info?.publisher||b.publisher],['ISBN',b.isbn13||b.isbn||info?.isbn13]];
 const present=fields.filter(([,v])=>typeof v==='string'&&v.trim());root.hidden=!present.length;
 const ids=new Set(sw831Ids(b)),variants=new Map();for(const item of [...BASE.books,...(trackerData.customBooks||[]),...(trackerData.syncedBooks||[])]){if(ids.has(bookKey(item)))variants.set(bookKey(item),item)}
 root.hidden=!present.length&&variants.size<2;if(root.hidden)return;root.append(e('summary',variants.size>1?'Editions · '+variants.size:'Edition details'));if(present.length){const list=e('dl','');for(const [k,v] of present){list.append(e('dt',k),e('dd',v))}root.append(list)}
 if(variants.size>1){root.append(e('p','Choose the edition you prefer to read. Your recorded pages, reading history and PDF bookmarks stay with their original records.'));const chosenId=sl40EditionChoice([...variants.keys()],trackerData.books,current),chosenBook=variants.get(chosenId);if(chosenBook){const summary=e('p',[chosenBook.format||chosenBook.binding,Number(chosenBook.pages)>0?chosenBook.pages+' pages':'',chosenBook.isbn13||chosenBook.isbn||''].filter(Boolean).join(' · ')||chosenBook.title);summary.className='sl40-edition-selected';root.append(e('strong','Your preferred copy'),summary);}const group=e('div','');group.className='sl40-edition-list';for(const item of variants.values()){const row=e('article','');const name=[item.format||item.binding,item.language,item.publisher].filter(Boolean).join(' · ')||item.title;row.append(e('strong',name),e('small',[Number(item.pages)>0?item.pages+' pages':'',item.isbn13||item.isbn||''].filter(Boolean).join(' · ')));const chosen=sl40EditionChoice([...variants.keys()],trackerData.books,current);if(bookKey(item)===chosen)row.append(e('small','Preferred edition'));else if(!b.sl115Catalogue){const button=e('button','Prefer this edition');button.type='button';button.className='secondary';button.onclick=()=>{if(!sl63kCheck()||sl40UndoBusy()||activeBookDetailsKey!==current)return;const latest=bookCatalog().find(x=>bookKey(x)===current);if(!latest||!sw831Ids(latest).includes(bookKey(item)))return;const rollback=slRC5Snapshot(['books']);const prior=trackerData.books[current]||getTrack(latest);trackerData.books[current]={...prior,preferredEdition:bookKey(item)};try{if(!persistTracker())throw Error('Save failed')}catch{rollback();const msg=e('p','Could not save your preferred edition. Your reading progress has not changed.');msg.setAttribute('role','status');root.append(msg);return}sl40EditionInfo(latest,info)};row.append(button)}group.append(row)}root.append(group)}
 }\n`;
 html=html.slice(0,at)+helper+html.slice(at);
 }



 // A reader can export a saved, dated release to their own calendar.
 // No live publication claim, automatic notification, or third-party write.
 if(html.includes('function renderWatchlist(){')){
 const helper=function sl40ReleaseCalendar(item,now=new Date()){
  const date=String(item?.date||''),title=String(item?.title||'').trim(),series=String(item?.series||'').trim();
  if(!title||title.length>500||series.length>500||!/^\d{4}-\d{2}-\d{2}$/.test(date))return null;
  const day=new Date(date+'T00:00:00Z');if(!Number.isFinite(day.getTime())||day.toISOString().slice(0,10)!==date||!Number.isFinite(now.getTime()))return null;
  const stamp=now.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}Z$/,'Z'),start=date.replace(/-/g,''),escape=v=>v.replace(/\\/g,'\\\\').replace(/\r\n|\r|\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
  const uid=encodeURIComponent(JSON.stringify([title,series,date])).replace(/'/g,'%27')+'@storyloom.local';
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Storyloom//Reading releases//EN','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:'+uid,'DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+start,'SUMMARY:'+escape(title),'DESCRIPTION:'+escape((series?series+'. ':'')+'Saved release date; verify before buying.'),'END:VEVENT','END:VCALENDAR'];
  const encoder=new TextEncoder();return lines.map(line=>{let out='',part='';for(const ch of line){if(encoder.encode(part+ch).length>75){out+=part+'\r\n';part=' '+ch}else part+=ch}return out+part}).join('\r\n')+'\r\n';
 };
 const anchor='function renderWatchlist(){';assert.equal(html.split(anchor).length,2,'Release calendar anchor');html=html.replace(anchor,helper.toString()+'\n'+anchor);
 }
 // Author following uses the existing favourite-author record, never a second list.
 if(html.includes('function sl60ToggleAuthor(name){')){
 const a=html.indexOf('function sl60ToggleAuthor(name){'),b=html.indexOf('\nfunction sl59AuthorDirectory(',a);assert.ok(b>a,'Author follow boundary');
 const replacement=`function sl60ToggleAuthor(name){const label=String(name||'').trim(),key=window.sl59AuthorKey(label);if(!key||label.length>300||trackerLoadFailed||sw954Restoring||!sl63kCheck()||(typeof window.sl40UndoBusy==='function'&&window.sl40UndoBusy()))return false;const old=trackerData.favouriteAuthors,owner=trackerData,list=sl60AuthorFavourites(old),exists=list.some(v=>window.sl59AuthorKey(v)===key);if(!exists&&list.length>=2000)return false;trackerData.favouriteAuthors=exists?list.filter(v=>window.sl59AuthorKey(v)!==key):[...list,label];try{if(!persistTracker())throw Error('Save failed')}catch{if(trackerData===owner){if(old===undefined)delete owner.favouriteAuthors;else owner.favouriteAuthors=old}return false}if(typeof window.dispatchEvent==='function')window.dispatchEvent(new Event('storyloom:author-follow'));return true}`;
 new Script(replacement);html=html.slice(0,a)+replacement+html.slice(b);
 const names=[["'Favourite authors'","'Following authors'"],["'Favourites first'","'Following first'"],["'Remove favourite author '","'Unfollow author '"],["'Favourite author '","'Follow author '"]];
 for(const [a,b] of names)html=html.replace(a,b);
 html=html.replaceAll("'♥ Favourite author'","'Following author'").replaceAll("'♡ Favourite author'","'Follow author'").replace("+' favourites';grid.replaceChildren()","+' followed';grid.replaceChildren()");

 }
 // Reader-controlled discovery: one exclusion rule shared by recommendations and Surprise Me.
 if(html.includes('function sw952DiscoveryCandidates(')){
 const marker="const pages=swPages(x);return (!genre||swGenres(x).includes(genre))";
 assert.equal(html.split(marker).length,2,'Discovery exclusion anchor');
 html=html.replace(marker,"const excluded=String(document.getElementById('sl40AvoidAuthors')?.value||'').split(',').map(seriesAuthorNorm).filter(Boolean);if(excluded.includes(seriesAuthorNorm(x.b.author)))return false;"+marker);
 const checkbox='<label class="muted"><input checked="" id="avoidLowAuthors" type="checkbox"/> Avoid authors I\'ve rated below 3 stars</label>';
 assert.equal(html.split(checkbox).length,2,'Discovery preferences anchor');
 html=html.replace(checkbox,()=>'<details class="sl40-discover-preferences"><summary>Reading preferences</summary>'+checkbox+'<label for="sl40AvoidAuthors">Authors to skip (separate with commas)</label><input id="sl40AvoidAuthors" placeholder="Author names" type="text" maxlength="1000"/><button type="button" class="secondary" id="sl40SavePreferences">Save preferences</button><span id="sl40PreferenceStatus" role="status"></span></details>');
 html=html.replace("Only confirmed standalones or the next unread book in verified completed series, with no minimum community rating. Highest known averages first by default; Surprise Me favours 4.0–5.0 books. Personal ratings remain separate.","Find your next standalone or next book in a completed series.");
 html=html.replace("No books match these filters. Widen your choices. Missing ratings do not exclude an otherwise eligible book.","No matches yet. Try changing your filters.");
 }


 // Reading horizon: use only measured, paired reading sessions. It is a
 // choice in the existing length filter, not another recommendation engine.
 if(html.includes('function sw952DiscoveryCandidates(')){
 const anchor='function sw952DiscoveryCandidates(';
 assert.equal(html.split(anchor).length,2,'Reading horizon function');
 const helper=`function sl40ReadingPace(sessions){let pages=0,minutes=0,samples=0;for(const s of Array.isArray(sessions)?sessions:[]){const p=Number(s?.pages),m=Number(s?.minutes);if(!Number.isSafeInteger(p)||!Number.isSafeInteger(m)||p<=0||m<=0||p>1000000||m>1440||p/m>20)continue;pages+=p;minutes+=m;samples++}return samples>=2&&minutes>=10?{pagesPerHour:pages*60/minutes,samples}:null}
 function sl40ReadingHorizon(pages,pace){return Number.isFinite(pages)&&pages>0&&pace&&Number.isFinite(pace.pagesPerHour)&&pace.pagesPerHour>0?Math.ceil(pages*60/pace.pagesPerHour):null}
 function sl40LengthMatches(len,pages,pace){if(!len)return true;if(len==='short')return pages>0&&pages<300;if(len==='medium')return pages>=300&&pages<=500;if(len==='long')return pages>500;const hours={'time-3':3,'time-6':6,'time-10':10}[len];if(!hours)return false;const estimate=sl40ReadingHorizon(pages,pace);return estimate!==null&&estimate<=hours*60}
 `;
 new Script(helper);
 html=html.replace(anchor,helper+anchor);
 const signature="const lowAuthors=new Set(rows.filter";
 assert.equal(html.split(signature).length,2,'Shared discovery filter');
 html=html.replace(signature,"const pace=sl40ReadingPace(typeof trackerData==='undefined'?[]:trackerData.sessions);"+signature);
 const old="(!len||(len==='short'&&pages>0&&pages<300)||(len==='medium'&&pages>=300&&pages<=500)||(len==='long'&&pages>500))";
 assert.equal(html.split(old).length,2,'Native length filter');
 html=html.replace(old,"sl40LengthMatches(len,pages,pace)");
 const opts='<option value="long">Over 500 pages</option></select>';
 assert.equal(html.split(opts).length,2,'Length menu');
 html=html.replace(opts,'<option value="long">Over 500 pages</option><optgroup label="Estimated time at your reading pace" id="sl40HorizonOptions"><option value="time-3">Up to 3 hours</option><option value="time-6">Up to 6 hours</option><option value="time-10">Up to 10 hours</option></optgroup></select>');
 const render='function renderRecommendations(){';
 assert.equal(html.split(render).length,2,'Recommendation refresh');
 html=html.replace(render,render+"const pace=sl40ReadingPace(trackerData.sessions),group=document.getElementById('sl40HorizonOptions');if(group){group.disabled=!pace;const menu=document.getElementById('recLength');if(!pace&&menu?.value.startsWith('time-'))menu.value='';const note=document.getElementById('sl40HorizonNote');if(note)note.textContent=pace?'Estimated from '+Math.round(pace.pagesPerHour)+' pages/hour from '+pace.samples+' valid logged sessions. Your actual reading time may vary.':'Log at least two sessions with pages and time (10 minutes total) to unlock personal reading-time estimates.';}");
 const note='<span id="sw870Count" role="status"></span>';
 assert.equal(html.split(note).length,2,'Horizon explanation');
 html=html.replace(note,note+'<small id="sl40HorizonNote" class="muted"></small>');
 }
 // Ownership is separate from reading status, using the existing book editor.
 if(html.includes('function trackerFormState(){')){
 const note='<label>Genres (comma-separated)</label>';
 assert.equal(html.split(note).length,2,'Ownership editor anchor');
 html=html.replace(note,'<details class="sl40-ownership-editor"><summary>My copy</summary><label for="sl40Ownership">Ownership</label><select id="sl40Ownership"><option value="">Not specified</option><option value="owned">Owned</option><option value="borrowed">Borrowed</option><option value="wishlist">Wishlist</option></select><label for="sl40Due">Return date (optional)</label><input type="date" id="sl40Due"/></details>'+note);
 html=html.replace("'trackerShelf','trackerRating','trackerPage'","'sl40Ownership','sl40Due','trackerShelf','trackerRating','trackerPage'");
 const open="document.getElementById('trackerNote').value=t.note||'';";
 assert.equal(html.split(open).length,2,'Ownership load anchor');
 html=html.replace(open,open+"document.getElementById('sl40Ownership').value=['owned','borrowed','wishlist'].includes(t.ownership)?t.ownership:'';document.getElementById('sl40Due').value=t.ownership==='borrowed'&&validTrackerDate(t.returnDue)?t.returnDue||'':'';");
 const save="function saveTracker(){if(!sl63kCheck())return;";
 assert.equal(html.split(save).length,2,'Ownership save anchor');
 html=html.replace(save,save+"const ownership=document.getElementById('sl40Ownership').value,returnDue=ownership==='borrowed'?document.getElementById('sl40Due').value:'';if(!['','owned','borrowed','wishlist'].includes(ownership)||!validTrackerDate(returnDue)){alert('Choose a valid ownership option and return date.');return;}");
 const record="finished,note:document.getElementById('trackerNote').value";
 assert.equal(html.split(record).length,2,'Ownership record anchor');
 html=html.replace(record,"finished,ownership,returnDue,note:document.getElementById('trackerNote').value");
 }

 if(html.includes('function slRenderReviewJournal(host){')){
 const at=html.indexOf('function slRenderReviewJournal(host){');const helper="function sl40CorrectActivity(record,values,today,validDate){\n if(!record||record.sessionKind==='tandem'||!values||typeof values.date!=='string'||!validDate(values.date)||values.date>today)return null;\n const minutes=Number(values.minutes),pages=Number(values.pages);\n if(!Number.isSafeInteger(minutes)||minutes<0||minutes>1440||!Number.isSafeInteger(pages)||pages<0||pages>1000000||(!minutes&&!pages))return null;\n return {...record,date:values.date,minutes,pages};\n}\nfunction sl40JournalExtras(root,search,kind){\n const e=(tag,txt,cls)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};\n const thoughts=e('section',undefined,'sl40-journal-thoughts'),list=e('div',undefined,'sl40-journal-list');const owner=trackerData;let editing=null,activityEdit=null,activityLimit=40;const count=e('p',undefined,'muted');count.setAttribute('aria-live','polite');thoughts.append(e('h3','Reading thoughts'),count,list);root.append(thoughts);const activity=e('section',undefined,'sl40-journal-activity'),activityList=e('div',undefined,'sl40-journal-list'),activityCount=e('p',undefined,'muted');activityCount.setAttribute('aria-live','polite');activity.append(e('h3','Reading activity'),e('p','Correct recorded time, pages or date without changing your current book position. Tandem entries are read-only here.','muted'),activityCount,activityList);root.append(activity);\n const highlights=document.getElementById('highlightList')?.closest('.panel');let original=null,after=null,watch=null;\n if(highlights){original=highlights.parentElement;after=highlights.nextSibling;window.sl40ParkJournal=()=>{watch?.disconnect();highlights.hidden=false;if(highlights.parentElement!==original){if(after&&after.parentElement===original)original.insertBefore(highlights,after);else original.append(highlights)}};highlights.classList.add('sl40-journal-highlights');root.append(highlights);renderHighlights()}\n const notePanel=document.getElementById('notesList')?.closest('.panel');if(notePanel){notePanel.hidden=true;notePanel.classList.add('sl40-journal-retired');const group=notePanel.parentElement;if(group&&!group.querySelector('.sl40-journal-link')){const b=e('button','Open reading journal','secondary sl40-journal-link');b.type='button';b.onclick=()=>window.sw878Navigate('reviews');group.append(b)}}\n let thoughtLimit=100;function paint(){const q=search.value.trim().toLowerCase(),mode=kind.value,rows=Array.isArray(trackerData.sessions)?trackerData.sessions:[],entries=rows.filter(x=>x&&typeof x.thought==='string'&&x.thought.trim()&&(!q||[x.title,x.author,x.thought].join(' ').toLowerCase().includes(q))).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));\n thoughts.hidden=!['all','thoughts'].includes(mode);count.textContent=entries.length?'Showing '+Math.min(thoughtLimit,entries.length)+' of '+entries.length+' thoughts':'';list.replaceChildren();for(const x of entries.slice(0,thoughtLimit)){const item=e('article',undefined,'sl40-journal-entry');item.append(e('h4',x.title||'Reading session'),e('small',[x.author,x.date].filter(Boolean).join(' · ')));if(editing===x){const field=e('textarea');field.value=x.thought;field.setAttribute('aria-label','Reading thought');field.maxLength=10000;const status=e('p',undefined,'muted');status.setAttribute('role','status');const save=e('button','Save thought'),cancel=e('button','Cancel','secondary');save.type=cancel.type='button';cancel.onclick=()=>{editing=null;paint()};save.onclick=()=>{if(trackerData!==owner||!root.isConnected||!sl63kCheck()||window.sl40UndoBusy?.()||!owner.sessions.includes(x)){status.textContent='Your library or session changed. Reopen the journal before editing.';return}const value=field.value.trim();if(!value||value.length>10000){status.textContent='Enter a thought of up to 10,000 characters.';return}const previous=x.thought;x.thought=value;try{if(!persistTracker())throw Error('Save failed')}catch{x.thought=previous;status.textContent='Could not save your thought. Try again.';return}editing=null;paint()};item.append(field,save,cancel,status)}else{const edit=e('button','Edit thought','secondary');edit.type='button';edit.onclick=()=>{editing=x;paint()};item.append(e('p',x.thought),edit)}list.append(item)}if(!entries.length)list.append(e('p',q?'No matching thoughts.':'Add a thought when logging a reading session.','muted'));if(entries.length>thoughtLimit){const more=e('button','Show more thoughts','secondary');more.type='button';more.onclick=()=>{thoughtLimit+=100;paint()};list.append(more)}\n if(highlights){highlights.hidden=!['all','highlights'].includes(mode);const nativeList=document.getElementById('highlightList'),records=(trackerData.highlights||[]).slice().reverse();if(nativeList)Array.from(nativeList.querySelectorAll('.feature-row')).forEach((row,i)=>{const x=records[i];row.hidden=!!q&&!!x&&![x.book,...(x.spoiler?[]:[x.text,x.note])].join(' ').toLowerCase().includes(q)})}\n activity.hidden=mode!=='activity';if(!activity.hidden){const matches=rows.filter(x=>x&&typeof x==='object'&&(!q||[x.title,x.author,x.date].join(' ').toLowerCase().includes(q))).slice().sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));activityCount.textContent='Showing '+Math.min(activityLimit,matches.length)+' of '+matches.length+' sessions';activityList.replaceChildren();for(const x of matches.slice(0,activityLimit)){const item=e('article',undefined,'sl40-journal-entry');item.append(e('h4',x.title||'Reading session'),e('small',[x.author,x.date].filter(Boolean).join(' · ')),e('p',(x.minutes||0)+' min · '+(x.pages||0)+' pages'));if(activityEdit===x){const controls=e('div',undefined,'formgrid'),fields={};for(const [key,label,type,max] of [['date','Session date','date',localDateString()],['minutes','Minutes','number',1440],['pages','Pages','number',1000000]]){const wrap=e('label',label),field=e('input');field.type=type;field.value=x[key]??'';field.max=String(max);if(type==='number'){field.min='0';field.step='1'}wrap.append(field);controls.append(wrap);fields[key]=field}const status=e('p',undefined,'muted');status.setAttribute('role','status');const save=e('button','Save correction'),cancel=e('button','Cancel','secondary');save.type=cancel.type='button';cancel.onclick=()=>{activityEdit=null;paint()};save.onclick=()=>{if(trackerData!==owner||!root.isConnected||!sl63kCheck()||window.sl40UndoBusy?.()||!owner.sessions.includes(x)){status.textContent='Your library or reading session changed. Reopen the journal.';return}const next=sl40CorrectActivity(x,Object.fromEntries(Object.entries(fields).map(([k,v])=>[k,v.value])),localDateString(),validTrackerDate);if(!next){status.textContent='Enter a valid date and at least one minute or page.';return}const index=owner.sessions.indexOf(x);owner.sessions[index]=next;try{if(!persistTracker())throw Error('Save failed')}catch{owner.sessions[index]=x;status.textContent='Could not save the correction. Nothing changed.';return}activityEdit=null;paint()};item.append(controls,save,cancel,status)}else if(x.sessionKind==='tandem'){item.append(e('small','Tandem session · linked totals protected'))}else{const edit=e('button','Correct activity','secondary');edit.type='button';edit.onclick=()=>{activityEdit=x;paint()};item.append(edit)}activityList.append(item)}if(!matches.length)activityList.append(e('p',q?'No matching sessions.':'Log a reading session to start your activity history.','muted'));if(matches.length>activityLimit){const more=e('button','Show more sessions','secondary');more.type='button';more.onclick=()=>{activityLimit+=40;paint()};activityList.append(more)}}\n const only=['thoughts','highlights','activity'].includes(mode);for(const n of root.querySelectorAll(':scope > .sl-review-list,:scope > .sl-review-muted,:scope > .sl-collection-pager'))n.hidden=only;\n }\n search.addEventListener('input',()=>{thoughtLimit=100;editing=null;activityEdit=null;activityLimit=40;paint()});kind.addEventListener('change',()=>{thoughtLimit=100;editing=null;activityEdit=null;activityLimit=40;paint()});paint();const nativeList=document.getElementById('highlightList');if(highlights&&nativeList){watch=new MutationObserver(paint);watch.observe(nativeList,{childList:true});}\n}\n";
 html=html.slice(0,at)+helper+html.slice(at);
 const anchor="for(const c of [search,kind,sort])c.addEventListener(c===search?'input':'change',()=>{page=1;paint();});paint();}";
 assert.equal(html.split(anchor).length,2,'Native reading journal integration');
 html=html.replace(anchor,()=>anchor.slice(0,-1)+"sl40JournalExtras(root,search,kind);}");
 html=html.replace("['high','4 stars and above']","['high','4 stars and above'],['thoughts','Reading thoughts'],['highlights','Highlights'],['activity','Reading activity']");
 html=html.replace("slJournalNode('h2','Review journal')","slJournalNode('h2','Reading journal')");
 html=html.replace("Your own ratings and reading notes, gathered in one private space. Imported personal ratings are retained. No community score is inferred.","Your ratings, notes and favourite moments, all in one private space.");
 html=html.replace("reviews:'Review journal'","reviews:'Reading journal'");
 html=html.replace("function go(k){","function go(k){window.sl40ParkJournal?.();");
 html=html.replace("function renderExtra(){","function renderExtra(){window.sl40ParkJournal?.();");
 html=html.replace("function slRenderReviewJournal(host){host.replaceChildren();","function slRenderReviewJournal(host){window.sl40ParkJournal?.();host.replaceChildren();");
 const nativeStart=html.indexOf('function renderHighlights(){'),nativeEnd=html.indexOf('function deleteHighlight(',nativeStart);
 assert(nativeStart>=0&&nativeEnd>nativeStart,'Highlight renderer boundary');
 let native=html.slice(nativeStart,nativeEnd);
 native=native.replace("esc(x.text)+'</details>'","esc(x.text)+(x.note?'<p>'+esc(x.note)+'</p>':'')+'</details>'").replace("x.note?`<small>${esc(x.note)}</small>`","x.note&&!x.spoiler?`<small>${esc(x.note)}</small>`");
 html=html.slice(0,nativeStart)+native+html.slice(nativeEnd);

 }

 if(html.includes('function render(){')){
 const marker='bs=bookSort(bs);document.getElementById';
 assert.equal(html.split(marker).length,2,'Smart shelves filter anchor');
 html=html.replace(marker,"bs=bs.filter(b=>sl40SmartMatches(b,document.getElementById('sl40SmartShelf')?.value||'all',localDateString()));"+marker);
 const at=html.indexOf('function render(){');
 const helper=String.raw`function sl40SmartMatches(b,mode,today){
 if(mode.startsWith('saved:'))mode=mode.split(':')[1];if(mode.includes('+')){const parts=mode.split('+');return parts.length===2&&parts.every(v=>['owned','borrowed','wishlist','due','overdue','short','unrated'].includes(v)&&sl40SmartMatches(b,v,today));}if(mode==='all')return true;
 if(['owned','borrowed','wishlist'].includes(mode))return b.ownership===mode;
 if(mode==='short'){const pages=Number(b.total||b.pages);return b.shelf==='to-read'&&Number.isFinite(pages)&&pages>0&&pages<300;}
 if(mode==='unrated')return b.shelf==='read'&&!(Number(b.rating)>0&&Number(b.rating)<=5);
 if(!['due','overdue'].includes(mode)||b.ownership!=='borrowed'||!b.returnDue||!validTrackerDate(b.returnDue))return false;
 if(mode==='overdue')return b.returnDue<today;
 const days=(Date.parse(b.returnDue+'T00:00:00Z')-Date.parse(today+'T00:00:00Z'))/86400000;
 return days>=0&&days<=7;
 }
`;
 html=html.slice(0,at)+helper+html.slice(at);
 }
 // Extend existing reading challenges; older lifetime goals retain their meaning.
 if(html.includes('function renderQuests(){')){
 const options='<option value="pages">Read pages</option></select>';
 assert.equal(html.split(options).length,2,'Reading goal controls');
 html=html.replace(options,'<option value="pages">Pages in finished books</option><option value="logged-pages">Pages logged</option><option value="minutes">Reading minutes</option><option value="days">Active reading days</option></select><select id="sl40GoalPeriod" aria-label="Goal period"><option value="all">All time</option><option value="month">This month</option><option value="year">This year</option></select>');
 const marker="const n=counts[x.type]??0,p=sw860QuestProgress(n,x.target);";
 assert.equal(html.split(marker).length,2,'Goal progress anchor');
 html=html.replace(marker,"const n=sl40GoalCount(x,done,counts,localDateString(),trackerData.sessions||[]),p=sw860QuestProgress(n,x.target);");
 html=html.replace("series:'verified series finished'","series:'verified series finished','logged-pages':'pages logged',minutes:'minutes read',days:'active reading days'");
 html=html.replace("target,type});if(!persistTracker())return;document.getElementById('questName')","target,type,period:document.getElementById('sl40GoalPeriod').value});if(!persistTracker()){rollback();return;}document.getElementById('questName')");
 html=html.replace("trackerData.quests=trackerData.quests||[];trackerData.quests.push","if(!sl63kCheck())return;const rollback=slRC5Snapshot(['quests']);trackerData.quests=trackerData.quests||[];trackerData.quests.push");
 html=html.replace("esc(labels[x.type]||x.type)}</span>",()=> "esc(labels[x.type]||x.type)} · ${x.period==='month'?'This month':x.period==='year'?'This year':'All time'}</span>");
 const at=html.indexOf('function renderQuests(){');
 const helper=String.raw`function sl40GoalCount(goal,done,counts,today,sessions){
 const period=goal.period==='month'?today.slice(0,7):goal.period==='year'?today.slice(0,4):'';
 const valid=x=>typeof x==='string'&&x.length===10&&validTrackerDate(x)&&x<=today&&(!period||x.startsWith(period));
 const positive=(v,max=1000000)=>Number.isSafeInteger(Number(v))&&Number(v)>0&&Number(v)<=max?Number(v):0;
 const logs=(Array.isArray(sessions)?sessions:[]).filter(x=>x&&valid(x.date));
 if(goal.type==='logged-pages')return logs.reduce((n,x)=>n+positive(x.pages),0);
 if(goal.type==='minutes')return logs.reduce((n,x)=>n+positive(x.minutes,1440),0);
 if(goal.type==='days')return new Set(logs.filter(x=>positive(x.pages)||positive(x.minutes,1440)).map(x=>x.date)).size;
 if(!period||goal.type==='series')return counts[goal.type]??0;
 const rows=done.filter(r=>annualEventsFor(r).some(e=>!e.yearOnly&&valid(e.date)));
 if(goal.type==='books')return rows.length;
 if(goal.type==='pages')return rows.reduce((n,r)=>n+positive(swPages(r)),0);
 if(goal.type==='genres')return new Set(rows.flatMap(swGenres).map(g=>String(g).trim().toLowerCase()).filter(Boolean)).size;
 return 0;
 }
`;
 html=html.slice(0,at)+helper+html.slice(at);
 // Series completion goals remain lifetime because completion dates are not recorded separately.
 html=html.replace("type,period:document.getElementById('sl40GoalPeriod').value","type,period:type==='series'?'all':document.getElementById('sl40GoalPeriod').value");
 }

 // Standalones intentionally share Library; preserve the filter even for empty accounts.
 html=html.replace(".filter(([v])=>v!=='confirmed'||groups.confirmed.length).map", ".map");
 html=html.replace("[['search',''],['shelfFilter','all'],['sw934Type','all'],['booksSort','title']]","[['search',''],['shelfFilter','all'],['sw934Type','all'],['booksSort','title'],['sl40SmartShelf','all']]");
 html=html.replace("Your complete library, including series titles and standalone reads. Duplicate editions are grouped automatically.","All your books, in one place.");
 html=html.replace("Track your recorded finishes and missing published titles, regardless of whether a series is still publishing. Finishing all known titles is not proof that publication is complete.","See how far you have read and what comes next.");
 html=html.replace("Progress counts published main books. Extras and unconfirmed releases are excluded. Sorting does not change your recorded finishes.","Progress includes published main books.");

 // Enhance the final native collection editor, which supersedes the earlier
 // addToCustomShelf declaration. Keep its rename, remove, reorder and focus return.
 if(html.includes('function addToCustomShelf(i){')||html.includes('addToCustomShelf=editor;')){
 const start=html.indexOf('function editor(i){const owner=trackerData,shelf=owner.customShelves?.[i],profile=swPrefix;'),end=html.indexOf('addToCustomShelf=editor;',start);
 assert(start>=0&&end>start,'Native collection editor boundary');
 let editor=html.slice(start,end);
 const edit=(a,b)=>{assert.equal(editor.split(a).length,2,'Collection editor anchor: '+a.slice(0,80));editor=editor.replace(a,()=>b)};
 edit('show(shelf.name);','show(shelf.name);dialog.dataset.sl40ShelfEditor="true";dialog.addEventListener("close",()=>{delete dialog.dataset.sl40ShelfEditor},{once:true});');
 edit('let expected=JSON.stringify(shelf),drag=null;','let expected=JSON.stringify(shelf),drag=null;const chosen=new Set();results.className="sl40-shelf-picker-list";');
 edit("if(!sl63kCheck()){status.textContent='Your saved library changed. Reload before editing.';return false}return true","if(!sl63kCheck()){status.textContent='Your saved library changed. Reload before editing.';return false}if(typeof window.sl40UndoBusy!=='function'||window.sl40UndoBusy()){status.textContent='Finish your current reading session or import before editing shelves.';return false}return true");
 edit("dialog.append(name,rename,search,results,E('h3','Books in collection'),summary,members,status);",`const selection=E('p','','muted');selection.setAttribute('role','status');const add=B('Add selected books',()=>{if(!check())return;const existing=new Set(shelf.bookKeys||[]),available=new Map(rows().map(r=>[key(r),r.b]));const ids=[...chosen].filter(k=>available.has(k)&&!sw831Ids(available.get(k)).some(id=>existing.has(id)));if(ids.length!==chosen.size||!ids.length){status.textContent='Some selections changed. Search again before adding books.';draw();return}if(!save({bookKeys:[...existing,...ids]}))return;chosen.clear();draw();status.textContent=ids.length+' book'+(ids.length===1?'':'s')+' added.';search.focus({preventScroll:true})});add.classList.remove('secondary');function updateSelection(){selection.textContent=chosen.size+' selected';add.disabled=!chosen.size}dialog.append(name,rename,search,results,selection,add,E('h3','Books in collection'),summary,members,status);`);
 const oldSearch=editor.indexOf('results.replaceChildren();if(!search.value.trim())return;'),oldEnd=editor.indexOf('search.oninput=draw;',oldSearch);assert(oldSearch>=0&&oldEnd>oldSearch,'Collection search boundary');
 const newSearch=`results.replaceChildren();const existing=new Set(keys);const available=all.filter(r=>!sw831Ids(r.b).some(id=>existing.has(id)));const valid=new Set(available.map(key));for(const id of chosen)if(!valid.has(id))chosen.delete(id);const found=(search.value.trim()?sw907Search(available.map(r=>r.b),search.value):available.map(r=>r.b)).slice(0,60);if(!found.length)results.append(E('p','No additional matching books.','muted'));for(const b of found){const k=bookKey(b),label=E('label'),check=E('input');check.type='checkbox';check.checked=chosen.has(k);check.onchange=()=>{if(check.checked)chosen.add(k);else chosen.delete(k);updateSelection()};label.append(check,E('span',b.title+' · '+(b.author||'Unknown author')));results.append(label)}updateSelection()}`;
 editor=editor.slice(0,oldSearch)+newSearch+editor.slice(oldEnd);new Script(editor);html=html.slice(0,start)+editor+html.slice(end);
 }
 // A manual session may be recorded without a catalogue title. Keep the existing
 // timer and PDF callers: they explicitly fill duration/pages after opening.
 if(html.includes('function openSession(){')){
 const begin=html.indexOf('function openSession(){'),end=html.indexOf('function closeSession(){',begin);
 assert(end>begin,'Session dialog boundaries');
 let session=html.slice(begin,end);const choices="sel.innerHTML=sw833VisibleBooks().map";
 assert.equal(session.split(choices).length,2,'Session book options');
 session=session.replace(choices,"sel.innerHTML='<option value=\\\"\\\">No specific book</option>'+sw833VisibleBooks().map");
 assert.equal(session.split("document.getElementById('sessionMinutes').value=20").length,2,'Manual duration default');
 assert.equal(session.split("document.getElementById('sessionPages').value=10").length,2,'Manual pages default');
 session=session.replace("document.getElementById('sessionMinutes').value=20","document.getElementById('sessionMinutes').value=''").replace("document.getElementById('sessionPages').value=10","document.getElementById('sessionPages').value=''");
 new Script(session);html=html.slice(0,begin)+session+html.slice(end);
 }

 // One existing manual-session form supports historical logging and tandem reading.
 if(html.includes('function saveSession(){')){
 const helper=function sl40SessionEntries(primary,secondary,date,mood,thought){
  const inputs=secondary?[primary,secondary]:[primary],whole=(v,max)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
  if(inputs.some(x=>!x||typeof x.id!=='string'||!whole(x.minutes,1440)||!whole(x.pages,1000000)||(!x.minutes&&!x.pages)))return null;
  if(secondary&&(!primary.id||!secondary.id||primary.id===secondary.id))return null;
  if(inputs.reduce((n,x)=>n+x.minutes,0)>1440)return null;
  return inputs.map((x,i)=>({id:x.id,title:x.title||'Reading session',author:x.author||'',date,minutes:x.minutes,pages:x.pages,mood:i===0?mood:'',thought:i===0?thought:'',...(secondary?{sessionKind:'tandem'}:{})}));
 };
 const a=html.indexOf('function saveSession(){'),b=html.indexOf('\nfunction daysBetween(',a);assert.ok(b>a,'Manual session save boundary');
 const save=`function saveSession(){if(!sl63kCheck()||sw954Restoring||sw956ImportBusy)return;const by=id=>document.getElementById(id),date=by('sessionDate').value||localDateString(),today=localDateString();if(!validTrackerDate(date)||date>today){alert('Choose a valid session date, no later than today.');return}const books=sw833VisibleBooks(),make=(id,minutes,pages)=>{const b=books.find(x=>bookKey(x)===id);if(id&&!b)return null;return {id,title:b?.title||'Reading session',author:b?.author||'',minutes:Number(minutes),pages:Number(pages)}};const primary=make(by('sessionBook').value,by('sessionMinutes').value,by('sessionPages').value),second=by('sl40Tandem').open?make(by('sl40TandemBook').value,by('sl40TandemMinutes').value,by('sl40TandemPages').value):null;if(!primary||by('sl40Tandem').open&&!second){alert('Select books that are still in your library.');return}const entries=sl40SessionEntries(primary,second,date,by('sessionMood').value,by('sessionThought').value);if(!entries){alert('Enter time or pages for each session. For tandem reading, choose two different books and split the time between them (up to 24 hours total).');return}const rollback=slRC5Snapshot(['sessions','books']);try{trackerData.sessions.unshift(...entries);if(by('sl40SessionProgress').checked){for(const entry of entries){const b=books.find(x=>bookKey(x)===entry.id);if(!b||!entry.pages)continue;const t=getTrack(b);if(!['to-read','currently-reading'].includes(t.shelf))continue;const current=Math.max(0,+t.page||0),total=Math.max(0,+t.total||+b.pages||0),next=current+entry.pages;trackerData.books[entry.id]={...t,shelf:'currently-reading',page:total?Math.min(total,next):next,started:t.started||entry.date}}}if(!persistTracker())throw Error('Save failed')}catch{rollback();alert('Could not save the session. Your reading history and positions have not changed.');return}closeSession();renderReadingHub();renderInsights();render()}`;
 new Script(helper.toString()+'\n'+save);html=html.slice(0,a)+helper.toString()+'\n'+save+html.slice(b);
 const mark='<label>Thoughts / quote / moment</label>';
 assert.equal(html.split(mark).length,2,'Session options');
 html=html.replace(mark,'<label class="sl40-session-progress"><input id="sl40SessionProgress" type="checkbox" checked> Update current book progress</label><small class="muted">Past dates default to activity only. Enable progress updates explicitly if needed. Finished books keep their existing progress.</small><details id="sl40Tandem"><summary>Log two books in one session</summary><p class="muted">Split the minutes and pages between books. The totals are added once, with no shared time counted twice.</p><label for="sl40TandemBook">Second book</label><select id="sl40TandemBook"></select><div class="formgrid"><label>Minutes for second book<input id="sl40TandemMinutes" type="number" min="0" max="1440" inputmode="numeric"></label><label>Pages for second book<input id="sl40TandemPages" type="number" min="0" max="1000000" inputmode="numeric"></label></div></details>'+mark);
 const reset="document.getElementById('sessionThought').value='';";
 assert.equal(html.split(reset).length,2,'Reset session options');
 html=html.replace(reset,reset+"const progress=document.getElementById('sl40SessionProgress'),tandem=document.getElementById('sl40Tandem'),second=document.getElementById('sl40TandemBook');if(progress){progress.checked=true;const dateInput=document.getElementById('sessionDate');if(dateInput)dateInput.onchange=()=>{progress.checked=dateInput.value===localDateString()}}if(tandem)tandem.open=false;if(second)second.innerHTML='<option value=\"\">Choose second book</option>'+sw833VisibleBooks().map(b=>\`<option value=\"\${esc(bookKey(b))}\">\${esc(b.title)} · \${esc(b.author)}</option>\`).join('');for(const id of ['sl40TandemMinutes','sl40TandemPages']){const n=document.getElementById(id);if(n)n.value=''}");
 }
 // Scope Undo snapshots to the loaded library and guard stale or active-session restores.
 if(html.includes('const undoStack=[],originalPersist=persistTracker;')){
 const undoView="else if(active==='undo'){panel('Undo centre',`<p>Restore the previous saved reading state from this browser session. This includes shelf changes, notes and dates. Export a backup before restoring.</p><div id=\"sw7UndoList\">${undoStack.map((x,i)=>`<div class=\"sw7-row\">${esc(x.time)} <button data-undo=\"${i}\">Restore this state</button></div>`).reverse().join('')||'No saved changes in this session yet.'}</div>`);extra.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>{if(!confirm('Restore this earlier reading state? Later changes will be replaced.'))return;let old=trackerData,oldBase=JSON.parse(JSON.stringify(BASE));trackerData=JSON.parse(undoStack[+b.dataset.undo].raw);Object.assign(BASE,trackerData.libraryBase||{books:[],series:[],version:8});if(!persistTracker()){trackerData=old;Object.assign(BASE,oldBase);return}renderExtra()})}}",undoStackSource="const undoStack=[],originalPersist=persistTracker;persistTracker=function(){let previous;try{previous=swStorage.getItem(TRACK_KEY)}catch(e){}let ok=originalPersist();if(ok&&previous){try{if(previous!==JSON.stringify(trackerData)&&JSON.parse(previous)&&!Array.isArray(JSON.parse(previous))){undoStack.push({raw:previous,time:new Date().toLocaleString()});if(undoStack.length>12)undoStack.shift()}}catch(e){}}return ok};";
 assert.equal(html.split(undoView).length,2,'Undo centre view');assert.equal(html.split(undoStackSource).length,2,'Undo centre snapshots');
 html=html.replace(undoView,()=>"else if(active==='undo'){const entries=undoStack.filter(sl40UndoAvailable).slice().reverse();panel('Undo centre',`<p>Restore a previous saved reading state from this browser session. This changes the whole reading state, not just one book. Download a backup first.</p><div class=\"sl40-undo-actions\"><button type=\"button\" id=\"sl40UndoBackup\" class=\"secondary\">Backup settings</button></div><div id=\"sw7UndoList\">${entries.map((x,i)=>`<div class=\"sw7-row\"><span>${esc(x.time)}</span><button type=\"button\" data-undo=\"${i}\">Restore this state</button></div>`).join('')||'<p class=\"muted\">No restorable changes for this library in the current session.</p>'}</div><p id=\"sl40UndoStatus\" role=\"status\"></p>`);$('sl40UndoBackup').onclick=()=>window.sw878Navigate('settings');extra.querySelectorAll('[data-undo]').forEach(b=>{const entry=entries[Number(b.dataset.undo)];b.onclick=()=>{const status=$('sl40UndoStatus');if(!sl40UndoAvailable(entry)||!undoStack.includes(entry)||!sl63kCheck()){status.textContent='This saved state is no longer available for the current library.';return}if(sl40UndoBusy()){status.textContent='Finish or discard active reading sessions and complete any import or restoration first.';return}let next,current;try{current=swStorage.getItem(TRACK_KEY);next=JSON.parse(entry.raw);if(!next.libraryBase)throw Error('Missing catalogue');validateShelfwiseBackup({trackerData:next})}catch{status.textContent='This state could not be validated. Your library has not changed.';return}if(!confirm('Restore this earlier reading state? Later reading changes will be replaced.'))return;if(!sl40UndoAvailable(entry)||!undoStack.includes(entry)||!sl63kCheck()||sl40UndoBusy()||swStorage.getItem(TRACK_KEY)!==current){status.textContent='Your library or reading session changed. Reopen Undo centre and try again.';return}const old=trackerData,oldBase=JSON.parse(JSON.stringify(BASE));trackerData=next;Object.assign(BASE,next.libraryBase);if(!persistTracker()){trackerData=old;Object.assign(BASE,oldBase);sl101Invalidate();catalogMemo=null;finishSourceIndex=null;status.textContent='Could not restore this state. Your previous library is retained.';return}undoStack.length=0;sw831Refresh();renderExtra();const message=$('sl40UndoStatus');if(message)message.textContent='Earlier reading state restored.'}})}}").replace(undoStackSource,()=>"const undoStack=[],originalPersist=persistTracker;\nfunction sl40UndoScope(){try{return (swNative.getItem('sw8.active')||swProfile.id)===swProfile.id?swPrefix:null}catch{return null}}\nfunction sl40UndoAvailable(entry){return Boolean(entry&&entry.owner===trackerData&&entry.scope&&entry.scope===sl40UndoScope())}\nfunction sl40UndoBusy(){return Boolean(sw954Restoring||sw956ImportBusy||pdfSession||$('sessionBackdrop')?.style.display==='flex'||$('sw852Reset')?.disabled===false||document.querySelector('.sw852-timer[data-sl-timer-running=\"true\"]'))}\nwindow.sl40UndoBusy=sl40UndoBusy;\npersistTracker=function(){let previous,scope=sl40UndoScope();try{previous=swStorage.getItem(TRACK_KEY)}catch{}const ok=originalPersist();if(ok&&previous&&scope&&scope===sl40UndoScope()){try{const before=JSON.parse(previous);if(previous!==JSON.stringify(trackerData)&&before&&typeof before==='object'&&!Array.isArray(before)&&before.libraryBase){undoStack.push({raw:previous,time:new Date().toLocaleString(),scope,owner:trackerData});if(undoStack.length>12)undoStack.shift()}}catch{}}return ok};");
 for(const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(script[2].includes('function sl40UndoScope')&&!/type=["']module/.test(script[1]))new Script(script[2]);}
 }
 // Editorial book dossier: retain the native dialog, IDs, event handlers and metadata loader.
 if(html.includes('id="bookDetailsDescription"')){
 const description='<div class="book-details-description" id="bookDetailsDescription">';
 assert.equal(html.split(description).length,2,'Book dossier synopsis anchor');
 html=html.replace(description,'<h3 class="sl40-about-heading" id="sl40AboutHeading">About the book</h3><div class="book-details-description" id="bookDetailsDescription" aria-labelledby="sl40AboutHeading">');
 }
 const followHelpers="function sl40ValidFollows(ids){return Array.isArray(ids)&&ids.length<=2000&&ids.every(id=>typeof id==='string'&&id.trim()===id&&id.length>0&&id.length<=300)&&new Set(ids).size===ids.length}\nfunction sl40NextFollows(ids,id){if(!sl40ValidFollows(ids)||typeof id!=='string'||!id.trim()||id.trim()!==id||id.length>300)return null;const next=ids.includes(id)?ids.filter(v=>v!==id):[...ids,id];return sl40ValidFollows(next)?next:null}\nfunction sl40FollowingSeries(id){return (Array.isArray(trackerData.storyloomFollowedSeries)?trackerData.storyloomFollowedSeries:[]).includes(String(id))}\nfunction sl40ToggleSeries(id){if(!sl63kCheck()||typeof window.sl40UndoBusy!=='function'||window.sl40UndoBusy()||!BASE.series.some(s=>String(s.id)===String(id)))return false;const owner=trackerData,previous=owner.storyloomFollowedSeries,next=sl40NextFollows(previous??[],String(id));if(!next)return false;owner.storyloomFollowedSeries=next;try{if(!persistTracker())throw Error('Could not save');return true}catch{if(trackerData===owner){if(previous===undefined)delete owner.storyloomFollowedSeries;else owner.storyloomFollowedSeries=previous}return false}}\nfunction sl40SeriesFollowControl(s){const host=document.getElementById('mAuthor');if(!host)return;let button=document.getElementById('sl40FollowSeries');if(!button){button=document.createElement('button');button.id='sl40FollowSeries';button.type='button';button.className='secondary sl40-follow-series';host.after(button)}const status=document.getElementById('sl40FollowSeriesStatus')||document.createElement('small');status.id='sl40FollowSeriesStatus';status.setAttribute('role','status');button.after(status);status.textContent='';const owner=trackerData;const paint=()=>{const followed=sl40FollowingSeries(s.id);button.textContent=followed?'Following series':'Follow series';button.setAttribute('aria-pressed',String(followed))};paint();button.onclick=()=>{if(trackerData!==owner||activeId!==s.id||!sl40ToggleSeries(s.id)){status.textContent='Could not change following. Reload your library or finish your session first.';return}paint();status.textContent=sl40FollowingSeries(s.id)?'Added to your followed series.':'Removed from your followed series.';window.dispatchEvent(new Event('storyloom:series-follow'))}}";
 const smartValidator="function sl40ValidSmartRules(items){return Array.isArray(items)&&items.length<=200&&items.every(x=>x&&typeof x==='object'&&!Array.isArray(x)&&typeof x.name==='string'&&x.name===x.name.trim()&&x.name.length>0&&x.name.length<=60&&typeof x.mode==='string'&&x.mode.split('+').length<=2&&new Set(x.mode.split('+')).size===x.mode.split('+').length&&x.mode.split('+').every(v=>['owned','borrowed','wishlist','due','overdue','short','unrated'].includes(v)))&&new Set(items.map(x=>x.name)).size===items.length}";
 const smartBackupAnchor='function validateShelfwiseBackup(d){';if(html.includes('function validateShelfwiseBackup(')||html.includes('function addToCustomShelf(i){')){assert.equal(html.split(smartBackupAnchor).length,2,'Portable shelf backup validation');html=html.replace(smartBackupAnchor,()=>followHelpers+'\n'+smartValidator+'\n'+smartBackupAnchor+"if(d?.trackerData?.storyloomFollowedSeries!==undefined&&!sl40ValidFollows(d.trackerData.storyloomFollowedSeries))throw Error('Invalid followed series in backup.');if(d?.trackerData?.storyloomSmartShelves!==undefined&&!sl40ValidSmartRules(d.trackerData.storyloomSmartShelves))throw Error('Invalid saved shelves in backup.');");}
 if(html.includes('function openSeries(enc){')){const anchor="document.getElementById('mAuthor').textContent=s.author;";assert.equal(html.split(anchor).length,2,'Series follow control');html=html.replace(anchor,anchor+'sl40SeriesFollowControl(s);');}
 const runtime=function(){
 const D=document,main=D.querySelector('main');if(!main)return;
 main.classList.add('sl40-editorial');
 const dossier=D.getElementById('bookDetailsBackdrop');
 if(dossier){const actions=D.getElementById('bookDetailsActions');const classify=()=>{if(!actions)return;for(const n of actions.children){if(!n.matches('button,a'))continue;const primary=/^(Add to library|Track\s*\/\s*edit)$/i.test(n.textContent.trim());n.classList.toggle('sl40-book-primary',primary);n.classList.toggle('sl40-book-secondary',!primary)}};
 if(actions){classify();new MutationObserver(classify).observe(actions,{childList:true});}}

 const discover=D.getElementById('discoverPage');const trimDiscover=()=>{if(!discover)return;for(const a of discover.querySelectorAll('.discover-jumps a[href="#slStoryloomCollections"],.discover-jumps a[href="#slPublicDiscovery"]'))a.remove();const hub=discover.querySelector('#slStoryloomCollections');if(hub&&typeof window.slMountCollections==='function')hub.remove();};
 if(discover){trimDiscover();new MutationObserver(trimDiscover).observe(discover,{childList:true,subtree:true});}


 const library=D.getElementById('booksPage');
 if(library){
 const header=library.querySelector('.sectionhead'),grid=D.getElementById('bookGrid');
 if(header&&grid){
 const E=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 const B=(txt,fn)=>{const b=E('button','secondary',txt);b.type='button';b.onclick=fn;return b};
 const area=E('section','sl40-health');area.hidden=true;area.id='sl40LibraryHealth';area.setAttribute('aria-label','Library health');
 const heading=E('h3','','Library health'),description=E('p','muted','Review potential issues in your visible library. Nothing is changed automatically.'),summary=E('div','sl40-health-summary'),issues=E('div','sl40-health-results'),status=E('p','muted');status.setAttribute('role','status');
 let active='all',records=[];
 const definitions=[['duplicate','Possible duplicate editions'],['cover','Missing cover URL'],['synopsis','Missing description'],['author','Missing author'],['progress','Progress exceeds page count'],['finish','Finished without recorded date']];
 const norm=v=>String(v??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
 const missing=v=>!String(v??'').trim()||/^(unknown|unknown author|not supplied|n\/a)$/i.test(String(v).trim());
 function scan(){
 let rows;try{rows=sw833VisibleRows()}catch{status.textContent='Library could not be scanned. Try again.';return}
 records=[];const groups=new Map();const add=(kind,r)=>records.push({kind,r});
 for(const r of rows){const b=r.b,t=r.t||{};if(!b)continue;const title=norm(b.title),author=norm(b.author);if(title&&!missing(author)){const k=JSON.stringify([title,author]);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(r)}
 if(missing(b.author))add('author',r);if(!String(b.coverUrl||'').trim())add('cover',r);const local=typeof trackerData!=='undefined'?trackerData.localBookMetadata?.[bookKey(b)]:null;const cached=typeof bookDetailCache!=='undefined'&&typeof detailLookupKey==='function'?bookDetailCache[detailLookupKey(b)]?.info:null;if(!String(local?.description||cached?.description||b.description||'').trim())add('synopsis',r);
 const total=Number(t.total||b.pages),page=Number(t.page);if(Number.isFinite(total)&&total>0&&Number.isFinite(page)&&page>total)add('progress',r);
 if(t.shelf==='read'&&!t.finished&&!b.dateRead)add('finish',r)}
 for(const group of groups.values())if(new Set(group.map(r=>bookKey(r.b))).size>1)for(const r of group)add('duplicate',r);
 status.textContent=rows.length+' library titles scanned · '+new Set(records.map(x=>bookKey(x.r.b))).size+' titles to review. Missing details may still be available from other sources.';paint();
 }
 function paint(){summary.replaceChildren();for(const [key,label] of [['all','All findings'],...definitions]){const n=key==='all'?records.length:records.filter(x=>x.kind===key).length;const b=B(label+' · '+n,()=>{active=key;paint();summary.querySelector('[aria-pressed="true"]')?.focus()});b.setAttribute('aria-pressed',String(active===key));summary.append(b)}
 issues.replaceChildren();const selected=records.filter(x=>active==='all'||x.kind===active);if(!selected.length){issues.append(E('p','muted','No findings in this category.'));return}
 const list=E('div','sl40-health-list');for(const item of selected.slice(0,100)){const row=E('div','sl40-health-row'),copy=E('div','sl40-health-copy');copy.append(E('strong','',item.r.b.title||'Untitled book'),E('small','muted',(item.r.b.author||'Author unavailable')+' · '+definitions.find(d=>d[0]===item.kind)[1]));row.append(copy,B('Review book',()=>openBookDetails(safeEncode(bookKey(item.r.b)))));list.append(row)}issues.append(list);if(selected.length>100)issues.append(E('p','muted','Showing first 100 findings. Choose a category to narrow the list.'))}
 const toggle=B('Library health',()=>{area.hidden=!area.hidden;toggle.setAttribute('aria-expanded',String(!area.hidden));if(!area.hidden)scan()});toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',area.id);
 const controls=E('div','sl40-health-controls');controls.append(B('Refresh scan',scan),B('Close',()=>{area.hidden=true;toggle.setAttribute('aria-expanded','false');toggle.focus()}));area.append(heading,description,controls,status,summary,issues);header.append(toggle);grid.before(area);
 }
 }


 const seriesPage=D.getElementById('seriesPage');
 if(seriesPage){
 const grid=D.getElementById('seriesGrid'),header=seriesPage.querySelector('.sectionhead');
 if(grid&&header){
 const E=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 const B=(txt,fn)=>{const b=E('button','secondary',txt);b.type='button';b.onclick=fn;return b};
 const area=E('section','sl40-concierge');area.id='sl40Concierge';area.hidden=true;
 const tabs=E('div','sl40-concierge-tabs'),results=E('div','sl40-concierge-results'),status=E('p','muted');status.setAttribute('role','status');
 let mode='continue';
 const categories=[['continue','Continue reading'],['binge','Ready to binge'],['missing','Missing next book'],['caught','Caught up'],['ongoing','Still publishing'],['finished','Finished series'],['release','Release radar'],['following','Following series'],['author-release','Followed author releases'],['review','Needs verification'],['held','Paused / abandoned']];
 function classify(p){if(['abandoned','excluded','held'].includes(p.state))return 'held';if(p.state==='missing')return 'missing';if(p.state==='ready')return p.readingState==='not_started'?'binge':'continue';if(p.state==='reading')return 'continue';if(p.state==='waiting'&&p.readingState==='caught_up'&&p.total>0)return 'caught';if(p.state==='waiting')return 'ongoing';if(p.state==='finished')return 'finished';if(['review','order'].includes(p.state))return 'review';return ''}
 function safeSource(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
 function paint(){
 let rows;const followedAuthor=s=>typeof sl60IsFavourite==='function'&&(typeof sl61AuthorNames==='function'?sl61AuthorNames([s.author,...(Array.isArray(s.authors)?s.authors:[])]):[s.author]).some(name=>sl60IsFavourite(name));try{bookCatalog();rows=BASE.series.filter(s=>sw833SeriesBooks(s).length||(typeof sl40FollowingSeries==='function'&&sl40FollowingSeries(s.id))||followedAuthor(s)).map(s=>({s,m:meta(s),p:sl62dPath(s)}))}catch{status.textContent='Could not load series. Try again.';return}
 const groups=Object.fromEntries(categories.map(([k])=>[k,[]]));
 const follows=id=>typeof sl40FollowingSeries==='function'&&sl40FollowingSeries(id);for(const x of rows){const k=classify(x.p);if(k)groups[k].push(x);if(follows(x.s.id))groups.following.push(x);if(!['abandoned','excluded'].includes(x.p.state)){for(const title of sl62Planned(x.m)){if(!sw833SeriesExcluded(x.s,title.title)){const release={...x,release:title};groups.release.push(release);if(followedAuthor(x.s))groups['author-release'].push(release)}}}}
 for(const item of (Array.isArray(trackerData.watchlist)?trackerData.watchlist:[])){if(!item||!String(item.title||'').trim())continue;const date=typeof item.date==='string'&&item.date&&validTrackerDate(item.date)?item.date:'';groups.release.push({manual:true,s:{name:String(item.series||'Personal watchlist')},release:{title:String(item.title)},date})}
 tabs.replaceChildren();for(const [key,label] of categories){const b=B(label+' · '+groups[key].length,()=>{mode=key;paint();tabs.querySelector('[aria-pressed="true"]')?.focus()});b.setAttribute('aria-pressed',String(mode===key));tabs.append(b)}
 results.replaceChildren();const selected=groups[mode].sort((a,b)=>mode==='release'?String(a.date||'9999').localeCompare(String(b.date||'9999'))||a.s.name.localeCompare(b.s.name):a.s.name.localeCompare(b.s.name));status.textContent=mode==='release'?'Upcoming titles and your watchlist. Check release dates before buying.':mode==='author-release'?'Known series announcements from authors you follow. These are saved announcements, not live release alerts.':mode==='following'?'Series you follow. Release information is based on saved sources, not live alerts.':'Based on your library and recorded publication evidence.';
 if(!selected.length){results.append(E('p','muted',mode==='following'?'Follow a series from its reading-order details to keep it here.':mode==='author-release'?'No saved announcements from authors you follow yet. Follow authors in the author directory.':'Nothing in this category yet. Explore your series below.'));return}
 for(const x of selected.slice(0,100)){const row=E('article','sl40-concierge-row'),copy=E('div','sl40-concierge-copy');copy.append(E('h4','',x.release?x.release.title:x.s.name),E('p','muted',x.release?x.s.name+' · '+(x.s.author||''):(x.s.author||'')+' · '+x.p.finished+'/'+x.p.total+' known main books read'));
 if(x.manual){copy.append(E('p','muted',x.date?x.date+' · '+sw859DateStatus(x.date,localDateString()):'Date TBA'),E('p','muted','Your watchlist'));row.append(copy);if(x.date&&x.date>=localDateString()&&typeof sl40ReleaseCalendar==='function'){const calendar=B('Add to calendar',()=>{try{const data=sl40ReleaseCalendar({title:x.release.title,series:x.s.name,date:x.date});if(!data)throw Error('Invalid date');const url=URL.createObjectURL(new Blob([data],{type:'text/calendar;charset=utf-8'})),link=D.createElement('a');link.href=url;link.download='storyloom-release.ics';D.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);status.textContent='Calendar file created. Open it in your calendar to set a reminder.'}catch{status.textContent='Calendar file could not be created. Check your saved release date.'}});row.append(calendar)}results.append(row);continue}
 if(x.release){copy.append(E('p','muted',x.release.note+' · '+(x.release.optional?'Optional / companion':'Announced title')+' · Date TBA'));const url=safeSource(x.m.sourceUrl);if(url){const a=E('a','','Check saved source');a.href=url;a.target='_blank';a.rel='noopener noreferrer';copy.append(a)}}
 else if(x.p.next&&['ready','reading','missing'].includes(x.p.state))copy.append(E('p','','Next: '+x.p.next.title));
 const actions=E('div','sl40-concierge-actions');actions.append(B('View reading order',()=>openSeries(safeEncode(x.s.id))));if(typeof sl40ToggleSeries==='function'){const followed=follows(x.s.id),follow=B(followed?'Following':'Follow',()=>{if(sl40ToggleSeries(x.s.id)){paint()}else status.textContent='Could not change following. Finish your session or reload.'});follow.setAttribute('aria-label',(followed?'Unfollow ':'Follow ')+x.s.name);follow.setAttribute('aria-pressed',String(followed));actions.append(follow)}row.append(copy,actions);results.append(row)}
 if(selected.length>100)results.append(E('p','muted','Showing first 100 results.'));
 }
 const toggle=B('Series Concierge',()=>{area.hidden=!area.hidden;toggle.setAttribute('aria-expanded',String(!area.hidden));const radar=D.getElementById('seriesRadar')?.closest('.radar-panel');if(radar)radar.hidden=!area.hidden;if(!area.hidden)paint()});toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',area.id);
 area.append(E('h3','','Series Concierge'),E('p','muted','Your reading paths and saved publication announcements, together.'),B('Refresh',paint),tabs,status,results);header.append(toggle);grid.before(area);if(typeof window!=='undefined'&&typeof window.addEventListener==='function')for(const event of ['storyloom:series-follow','storyloom:author-follow'])window.addEventListener(event,()=>{if(!area.hidden)paint()});
 }
 }

 const authorPreference=D.getElementById('sl40AvoidAuthors');
 if(authorPreference){
 const preferenceKey='storyloom.ui.discovery.avoidAuthors',save=D.getElementById('sl40SavePreferences'),status=D.getElementById('sl40PreferenceStatus');
 try{authorPreference.value=swStorage.getItem(preferenceKey)||''}catch{}
 authorPreference.addEventListener('change',()=>renderRecommendations());
 if(save)save.onclick=()=>{try{swStorage.setItem(preferenceKey,authorPreference.value.trim());status.textContent='Preferences saved.'}catch{status.textContent='Preferences could not be saved.'}renderRecommendations()};
 D.getElementById('sw870Reset')?.addEventListener('click',()=>{authorPreference.value='';renderRecommendations()});
 }
 const insightStats=D.getElementById('insightStats');
 if(insightStats){
 const root=D.createElement('section');root.className='sl40-monthly';root.setAttribute('aria-label','Monthly reading summary');insightStats.after(root);
 const E=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 const month=E('input');month.type='month';month.setAttribute('aria-label','Reading month');month.value=localDateString().slice(0,7);
 const header=E('div','sl40-monthly-head');header.append(E('h3','','Your reading month'),month);
 const metrics=E('div','sl40-monthly-metrics'),actions=E('div','sl40-monthly-actions');root.append(header,metrics,actions);
 function paintMonth(){const period=month.value;if(!/^\d{4}-\d{2}$/.test(period))return;const rows=sw833VisibleRows(),events=readEventsInYear(rows,period.slice(0,4)).filter(e=>e.date.slice(0,7)===period),sessions=(Array.isArray(trackerData.sessions)?trackerData.sessions:[]).filter(x=>x&&typeof x.date==='string'&&x.date.slice(0,7)===period&&validTrackerDate(x.date));const count=v=>Number.isFinite(Number(v))&&Number(v)>0?Number(v):0;const minutes=sessions.reduce((n,x)=>n+count(x.minutes),0),pages=sessions.reduce((n,x)=>n+count(x.pages),0),days=new Set(sessions.filter(x=>count(x.minutes)||count(x.pages)).map(x=>x.date));metrics.replaceChildren();for(const [label,value] of [['Books finished',events.length],['Unique books',new Set(events.map(e=>bookKey(e.row.b))).size],['Minutes read',minutes],['Pages logged',pages],['Active days',days.size]]){const item=E('div','sl40-monthly-metric');item.append(E('strong','',String(value)),E('span','muted',label));metrics.append(item)}actions.replaceChildren();const b=E('button','secondary','View finished books');b.type='button';b.disabled=!events.length;b.onclick=()=>showInsightBooks('Books finished in '+period,events.map(e=>e.row));actions.append(b,E('small','muted','Based on recorded dates and sessions.'))}
 month.onchange=paintMonth;new MutationObserver(paintMonth).observe(insightStats,{childList:true});if(insightStats.getClientRects().length)paintMonth();
 }
 const goalType=D.getElementById('questType'),goalPeriod=D.getElementById('sl40GoalPeriod');if(goalType&&goalPeriod){const sync=()=>{goalPeriod.disabled=goalType.value==='series';if(goalPeriod.disabled)goalPeriod.value='all'};goalType.addEventListener('change',sync);sync()}
 const roots=['bookGrid','standaloneGrid'];
 // Reuse the existing tools rather than introduce a second bulk editor.
 const libraryToolsPage=D.getElementById('booksPage');
 if(libraryToolsPage){
 const header=libraryToolsPage.querySelector('.sectionhead'),bulk=D.getElementById('bulkBookList'),audit=D.getElementById('libraryIntegrityAudit'),shelves=D.getElementById('customShelfList');
 const bulkPanel=bulk?.closest('.panel'),auditPanel=audit?.parentElement,shelfPanel=shelves?.closest('.panel');
 if(header&&(bulkPanel||auditPanel||shelfPanel)){
 const details=D.createElement('details');details.className='sl40-library-tools';const summary=D.createElement('summary');summary.textContent='Manage library';details.append(summary);
 const intro=D.createElement('p');intro.className='muted';intro.textContent='Organize your books and personal shelves.';details.append(intro);
 for(const panel of new Set([bulkPanel,shelfPanel].filter(Boolean)))details.append(panel);if(auditPanel){const advanced=D.createElement('details'),label=D.createElement('summary');label.textContent='Advanced library repair';advanced.append(label,auditPanel);details.append(advanced)}
 header.after(details);const repairs=details.querySelector('details')||details;for(const node of [D.getElementById('enrichAllBooks'),header.querySelector('button[onclick="retryMissingCovers()"]'),D.getElementById('bookDetailsEnrichStatus')].filter(Boolean))repairs.append(node);const health=D.getElementById('sl40LibraryHealth');const healthToggle=header.querySelector('[aria-controls="sl40LibraryHealth"]');if(health&&healthToggle){const repair=details.querySelector('details')||details;repair.append(healthToggle,health)}
 details.addEventListener('toggle',()=>{if(!details.open)return;renderBulkBooks();renderCustomShelves()});
 }
 }


 // One library filter, with useful automatic shelves and loan status.
 if(libraryToolsPage){
 const header=libraryToolsPage.querySelector('.sectionhead'),grid=D.getElementById('bookGrid');
 if(header&&grid){
 const label=D.createElement('label');label.className='sl40-smart-shelf';label.textContent='My shelves ';
 const select=D.createElement('select');select.id='sl40SmartShelf';select.setAttribute('aria-label','My shelves');
 for(const [v,n] of [['all','All books'],['owned','Owned'],['borrowed','Borrowed'],['wishlist','Wishlist'],['due','Returns due within 7 days'],['overdue','Overdue returns'],['short','Short unread books'],['unrated','Finished, not rated']]){const o=D.createElement('option');o.value=v;o.textContent=n;select.append(o)}
 label.append(select);header.append(label);const key='storyloom.ui.smartShelf.v40';const ruleKey='storyloom.ui.smartRules.v40';const rules=new Map();const readRules=()=>{try{const portable=trackerData.storyloomSmartShelves;if(portable!==undefined)return sl40ValidSmartRules(portable)?portable:[];const legacy=JSON.parse(swStorage.getItem(ruleKey)||'[]');return sl40ValidSmartRules(legacy)?legacy:[]}catch{return []}};let rulesBaseline=JSON.stringify(readRules());for(const item of readRules())rules.set(item.name,item.mode);const rebuild=()=>{for(const o of [...select.options])if(o.value.startsWith('saved:'))o.remove();for(const [name,mode] of rules){const o=D.createElement('option');o.value='saved:'+mode+':'+name;o.textContent=name;select.append(o)}};rebuild();const manage=D.createElement('details');manage.className='sl40-smart-rules';const summary=D.createElement('summary');summary.textContent='Personalize shelves';const name=D.createElement('input');name.placeholder='Shelf name';name.maxLength=60;name.setAttribute('aria-label','Shelf name');const rule=D.createElement('select');rule.setAttribute('aria-label','Shelf rule');for(const o of [...select.options].filter(o=>o.value!=='all'&&!o.value.startsWith('saved:'))){const copy=D.createElement('option');copy.value=o.value;copy.textContent=o.textContent;rule.append(copy)}const second=rule.cloneNode(true);second.setAttribute('aria-label','Optional second shelf rule');const any=D.createElement('option');any.value='';any.textContent='No additional rule';second.prepend(any);second.value='';const save=D.createElement('button');save.type='button';save.textContent='Save shelf';const remove=D.createElement('button');remove.type='button';remove.className='secondary';remove.textContent='Remove saved shelf';const message=D.createElement('small');message.setAttribute('role','status');const persist=()=>{const next=[...rules].map(([name,mode])=>({name,mode}));if(!sl40ValidSmartRules(next)||!sl63kCheck()||typeof window.sl40UndoBusy!=='function'||window.sl40UndoBusy()||JSON.stringify(readRules())!==rulesBaseline)return false;const owner=trackerData,previous=owner.storyloomSmartShelves;owner.storyloomSmartShelves=next;try{if(!persistTracker())throw Error('save failed');rulesBaseline=JSON.stringify(next);return true}catch{if(trackerData===owner){if(previous===undefined)delete owner.storyloomSmartShelves;else owner.storyloomSmartShelves=previous}return false}};save.onclick=()=>{const n=name.value.trim();if(!n||n.length>60){message.textContent='Enter a shelf name up to 60 characters.';return}const modes=[...new Set([rule.value,second.value].filter(Boolean))];if(modes.length===2&&modes.every(v=>['owned','borrowed','wishlist'].includes(v))){message.textContent='Choose compatible ownership rules.';return}const mode=modes.join('+');const before=new Map(rules);rules.set(n,mode);if(!persist()){rules.clear();for(const [k,v] of before)rules.set(k,v);message.textContent='Could not save shelf. If your library changed, reload and try again.';return}rebuild();select.value='saved:'+mode+':'+n;select.onchange();name.value='';message.textContent='Shelf saved.'};remove.onclick=()=>{if(!select.value.startsWith('saved:')){message.textContent='Choose a saved shelf first.';return}const n=select.value.split(':').slice(2).join(':'),mode=rules.get(n);if(!rules.has(n)){message.textContent='Choose a saved shelf first.';return}rules.delete(n);if(!persist()){rules.set(n,mode);message.textContent='Could not remove shelf. If your library changed, reload and try again.';return}rebuild();select.value='all';select.onchange();message.textContent='Shelf removed.'};manage.append(summary,name,rule,second,save,remove,message);select.addEventListener('change',()=>{if(!select.value.startsWith('saved:'))return;const [,mode,...parts]=select.value.split(':');name.value=parts.join(':');const [a,b]=mode.split('+');rule.value=a;second.value=b||''});label.after(manage);try{const saved=swStorage.getItem(key);if([...select.options].some(o=>o.value===saved))select.value=saved}catch{}select.onchange=()=>{try{swStorage.setItem(key,select.value)}catch{}shelfwisePages.books=1;render()};
 }
 }
 // Keep reading order prominent; preserve research and planning as optional disclosures.
 const seriesDialog=D.getElementById('backdrop');
 if(seriesDialog){
 const modal=seriesDialog.querySelector('.modal'),intro=seriesDialog.querySelector('.modalintro'),grid=D.getElementById('mBookGrid'),evidence=D.getElementById('evidence'),links=D.getElementById('mLinks'),binge=D.getElementById('sw858Binge'),covers=D.getElementById('mCovers');
 if(modal&&intro&&grid){
 const extra=D.createElement('details');extra.className='sl40-series-extra';const label=D.createElement('summary');label.textContent='Sources & series planning';extra.append(label);
 for(const node of [evidence,links,binge].filter(Boolean))extra.append(node);
 grid.after(extra);
 if(covers){covers.hidden=true;covers.setAttribute('aria-hidden','true')}
 const order=grid.previousElementSibling;
 if(order?.classList.contains('sectionhead')){const copy=order.querySelector('p');if(copy)copy.remove()}
 new MutationObserver(()=>{if(seriesDialog.style.display==='none')extra.open=false}).observe(seriesDialog,{attributes:true,attributeFilter:['style']});
 }
 }
 // Shared pointer lighting for Series and Queue, including dynamically rendered rows.
 const lightingRoot=D.querySelector('main');if(lightingRoot){
 lightingRoot.addEventListener('pointermove',event=>{
 if(event.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches||D.documentElement.dataset.slMotion==='minimal')return;
 const card=event.target.closest?.('#seriesGrid > .sw868-series,#sw7Extra .sw37-queue-row');if(!card||card.classList.contains('sl978-dragging'))return;
 const box=card.getBoundingClientRect();card.style.setProperty('--sl-series-x',(event.clientX-box.left)+'px');card.style.setProperty('--sl-series-y',(event.clientY-box.top)+'px');
 },{passive:true});
 }
 // Series browsing: show the collection first and keep advanced reading paths accessible.
 if(seriesPage){
 const header=seriesPage.querySelector(':scope > .sectionhead'),grid=D.getElementById('seriesGrid'),radar=D.getElementById('seriesRadar')?.closest('.radar-panel');
 if(header&&grid){
 const intro=header.querySelector('p');if(intro)intro.textContent='Follow your series, find the next book and see your reading progress.';
 const label=seriesPage.querySelector(':scope > .sw-section-label');if(label&&label.textContent.trim()==='Browse your series collection')label.remove();
 const tools=D.createElement('div');tools.className='sl40-series-toolbar';
 const count=D.getElementById('seriesCount'),toggle=header.querySelector('[aria-controls="sl40Concierge"]');if(count)tools.append(count);if(toggle){toggle.textContent='Reading paths & releases';tools.append(toggle)}
 if(tools.children.length)header.after(tools);
 if(radar){const heading=radar.querySelector('h2');if(heading)heading.textContent='Filter by reading path';const copy=radar.querySelector('.sectionhead p');if(copy)copy.textContent='Choose a reading status to filter your series.'}
 }
 }
 // Atlas view mounts only inside Series, keeping existing navigation and filters.
 if(seriesPage){
 const head=seriesPage.querySelector(':scope > .sectionhead'),grid=D.getElementById('seriesGrid'),toolbar=seriesPage.querySelector('.sl40-series-toolbar');
 if(head&&grid){
 head.classList.add('sl-atlas-heading');const title=head.querySelector('h2');if(title)title.textContent='The Series Atlas';
 const syncPalette=()=>{const sample=getComputedStyle(D.body).getPropertyValue('--bg').trim(),probe=D.createElement('span');probe.style.color=sample;probe.hidden=true;D.body.append(probe);const rgb=getComputedStyle(probe).color.match(/[\\d.]+/g)?.map(Number)||[];probe.remove();const dark=D.body.classList.contains('sw54-dark')||(rgb.length>=3&&(.2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2])<125);seriesPage.dataset.atlasTone=dark?'dark':'light';const dialog=D.querySelector('#backdrop .modal');if(dialog)dialog.dataset.atlasTone=dark?'dark':'light'};
 const paletteWatch=new MutationObserver(syncPalette);paletteWatch.observe(D.documentElement,{attributes:true});paletteWatch.observe(D.body,{attributes:true});syncPalette();
 const atlasSearch=D.createElement('input');atlasSearch.type='search';atlasSearch.className='sl-atlas-search';atlasSearch.placeholder='Search series, authors or books…';atlasSearch.setAttribute('aria-label','Search series, authors or books');atlasSearch.value=D.getElementById('search').value;atlasSearch.addEventListener('input',()=>{const input=D.getElementById('search');input.value=atlasSearch.value;input.dispatchEvent(new Event('input',{bubbles:true}))});D.getElementById('search').addEventListener('input',()=>{atlasSearch.value=D.getElementById('search').value});grid.before(atlasSearch);const nativeSearch=D.getElementById('search');const nativeTools=nativeSearch?.closest('.tools');if(nativeTools){const syncSearchVisibility=()=>{atlasSearch.hidden=!!nativeSearch.getClientRects().length};new MutationObserver(syncSearchVisibility).observe(seriesPage,{attributes:true,attributeFilter:['hidden']});window.addEventListener('resize',syncSearchVisibility);syncSearchVisibility();}

 const view=D.createElement('div');view.className='sl-atlas-view';view.setAttribute('role','group');view.setAttribute('aria-label','Series layout');
 let preferred='index';try{preferred=swStorage.getItem('storyloom.series.atlasView')==='gallery'?'gallery':'index'}catch{}
 const buttons=[];function choose(v){seriesPage.dataset.atlasView=v;for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.view===v));try{swStorage.setItem('storyloom.series.atlasView',v)}catch{}}
 for(const [v,label] of [['index','Atlas'],['gallery','Gallery']]){const b=D.createElement('button');b.type='button';b.className='secondary';b.dataset.view=v;b.textContent=label;b.onclick=()=>choose(v);view.append(b);buttons.push(b)}
 (toolbar||head).append(view);choose(preferred);
 // Keep the overview header and browse index prominent, with advanced tools secondary.
 const radar=seriesPage.querySelector('.radar-panel'),concierge=D.getElementById('sl40Concierge');const browseTools=D.createElement('details');browseTools.className='sl-atlas-browse-tools';const browseSummary=D.createElement('summary');browseSummary.textContent='Reading paths & publication filters';browseTools.append(browseSummary);if(radar)browseTools.append(radar);if(concierge)browseTools.append(concierge);if(browseTools.children.length>1)grid.after(browseTools);
 const caption=D.createElement('p');caption.className='sl-atlas-public-note';caption.textContent='Explore these series without adding them to your library.';head.append(caption);
 const cols=D.createElement('div');cols.className='sl-atlas-columns';for(const label of ['Series','Publication status','Your progress','Next book','']){const span=D.createElement('span');span.textContent=label;cols.append(span)}grid.before(cols);
 const guest=D.createElement('button');guest.type='button';guest.className='sl-atlas-explore';guest.textContent='Explore a series';guest.onclick=()=>{const search=D.getElementById('search');if(search)search.focus();grid.scrollIntoView({block:'start'})};head.append(guest);
 const scope=D.createElement('div');scope.className='sl-atlas-scope';scope.setAttribute('role','group');scope.setAttribute('aria-label','Series collection');
 for(const [value,label] of [['library','My series'],['public','Explore series']]){const b=D.createElement('button');b.type='button';b.className='secondary';b.dataset.atlasScope=value;b.textContent=label;scope.append(b)}
 (toolbar||head).prepend(scope);
 const selectScope=value=>{seriesPage.dataset.atlasScope=value;D.getElementById('search').value='';atlasSearch.value='';D.getElementById('shelfFilter').value='all';sl62dSeriesFilter='all';shelfwisePages.series=1;render()};
 const syncScope=()=>{const active=seriesPage.dataset.atlasPublic==='true'?'public':'library';for(const b of scope.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.atlasScope===active))};
 new MutationObserver(syncScope).observe(seriesPage,{attributes:true,attributeFilter:['data-atlas-public']});syncScope();
 guest.onclick=()=>selectScope('public');
 seriesPage.addEventListener('click',e=>{const b=e.target.closest?.('[data-atlas-series]'),scopeBtn=e.target.closest?.('[data-atlas-scope]');if(b){b.focus({preventScroll:true});openSeries(b.dataset.atlasSeries);}else if(scopeBtn?.tagName==='BUTTON')selectScope(scopeBtn.dataset.atlasScope);else if(e.target.closest?.('[data-atlas-reset]')){D.getElementById('search').value='';atlasSearch.value='';D.getElementById('shelfFilter').value='all';sl62dSeriesFilter='all';shelfwisePages.series=1;render()}});

 }
 }
 if(seriesDialog){
 const modal=seriesDialog.querySelector('.modal'),grid=D.getElementById('mBookGrid');
 if(modal&&grid){
 modal.classList.add('sl-atlas-detail');modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','mTitle');
 const head=modal.querySelector('.modalhead');head?.classList.add('sl-atlas-heading');const close=D.getElementById('close');if(close){close.textContent='← Series';close.setAttribute('aria-label','Back to series');head.prepend(close);}
 const paint=()=>{
 if(seriesDialog.style.display!=='flex'||!activeSeriesDetail)return;
 const s=activeSeriesDetail,books=activeSeriesBooks,p=sl62dPath(s,books),next=slAtlasNext(p);for(const id of ['sl40FollowSeries','sl40FollowSeriesStatus']){const n=D.getElementById(id);if(n)n.hidden=!!s.atlasPublic;}
 const follow=D.getElementById('sl40FollowSeries'),author=D.getElementById('sl59SeriesAuthor'),authorActions=head.querySelector('.sl61r-series-actions');let actions=head.querySelector('.sl-atlas-detail-actions');if(!actions){actions=D.createElement('div');actions.className='sl-atlas-detail-actions';head.append(actions)}for(const n of [follow,author])if(n&&n.parentElement!==actions)actions.append(n);if(authorActions&&!authorActions.children.length)authorActions.remove();let hero=D.getElementById('slAtlasDetailHero');if(!hero){hero=D.createElement('section');hero.id='slAtlasDetailHero';head.after(hero)}
 hero.replaceChildren();const E=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
 const meta=E('div','sl-atlas-detail-meta'),status=E('span','sl-atlas-status',slAtlasStatus(p));status.dataset.status=p.publication==='verified_complete'?'complete':p.publication==='ongoing'?'ongoing':'uncertain';meta.append(status,E('span','',p.total?(s.atlasPublic?p.total+' listed main books':p.finished+' of '+p.total+' read'):'Main order unconfirmed'));if(!s.atlasPublic&&p.missing)meta.append(E('span','',p.missing+' missing'));hero.append(meta);
 if(next){const card=E('div','sl-atlas-next-card'),cover=E('span','sl-atlas-cover'),copy=E('div');cover.innerHTML=slAtlasCover(s,next,'M');copy.append(E('small','',p.verified?'Next in reading order':'Next listed book'),E('h3','',next.title),E('span','',next.owned?'In library':'Not in library'));const action=E('button','',next.owned?'View next book':'View book details');action.type='button';action.onclick=()=>openBookDetails(sl115BookKey(s,next));card.append(cover,copy,action);hero.append(card)}else hero.append(E('p','muted',!p.orderKnown?'Reading order needs verification. Review listed titles below.':p.next?sl62dLabels[p.state]||'Review your reading path.':p.publication==='ongoing'?'Caught up with listed books · awaiting publication':p.total?'All listed main books read.':'No confirmed reading order yet.'));
 const extra=modal.querySelector('.sl40-series-extra'),summary=D.getElementById('sl62SeriesSummary'),review=D.getElementById('sl45SeriesTools');if(extra){if(summary&&summary.parentElement!==extra)extra.append(summary);if(review&&review.parentElement!==extra)extra.append(review)}
 const filters=D.getElementById('sw897Filters');let filterBox=D.getElementById('slAtlasFilters');if(!filterBox){filterBox=E('details');filterBox.id='slAtlasFilters';filterBox.append(E('summary','','Filter reading order'));grid.before(filterBox)}if(filters&&filters.parentElement!==filterBox)filterBox.append(filters);
 let graph=D.getElementById('slAtlasRelationship');if(!graph){graph=E('details');graph.id='slAtlasRelationship';graph.append(E('summary','','Relationship map'));grid.after(graph)}if(graph.dataset.series!==String(s.id)){graph.dataset.series=String(s.id);graph.open=false}while(graph.children.length>1)graph.lastElementChild.remove();if(books.some(x=>x.book)){const map=E('button','secondary','Open interactive series map');map.type='button';map.onclick=()=>{renderRelationships();let idx=relationshipEntries.findIndex(e=>String(e[1].seriesId)===String(s.id));if(idx<0){const keys=new Set(books.filter(x=>x.book).map(x=>bookKey(x.book)));const owned=swRows().filter(r=>keys.has(bookKey(r.b)));if(owned.length){idx=relationshipEntries.length;relationshipEntries.push([s.name,{name:s.name,seriesId:s.id,author:s.author,books:owned}])}}if(idx>=0)toggleRelationship(idx)};graph.append(map)}else graph.append(E('p','muted','Add a book to your library to build your personal relationship map.'));
 const shown=books.filter(x=>sw897Match(x,sw897Filter));grid.querySelectorAll(':scope > .bookmini').forEach((row,i)=>{const x=shown[i];if(!x||row.dataset.atlasReady)return;row.dataset.atlasReady='1';const step=E('span','sl-atlas-step',x.number==null||x.number===''?'?':String(x.number));step.setAttribute('aria-label',x.number==null?'Order unconfirmed':'Book '+x.number);if(next&&x.title===next.title)step.dataset.next='true';row.prepend(step);const body=row.querySelector('.minibody'),title=body?.querySelector('h4'),badge=body?.querySelector('.shelf');if(title)title.textContent=x.title;if(badge){badge.textContent=x.kind==='upcoming'?'Announced':x.kind==='uncertain'?'Unconfirmed':x.book?(sl988HasFinished(x.book,getTrack(x.book))?'Finished':shelfNames[getTrack(x.book).shelf]||'Unread'):'Unread';const own=E('span','sl-atlas-membership',x.book?'In library':'Not in library');badge.after(own);if(next&&x.title===next.title)own.after(E('span','sl-atlas-membership','Next in order'))}});
 hydrateCovers(hero);hydrateCovers(grid);
 };
 let scheduled=false;const queue=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;paint()})};new MutationObserver(queue).observe(grid,{childList:true});new MutationObserver(queue).observe(seriesDialog,{attributes:true,attributeFilter:['style']});new MutationObserver(()=>{if(seriesDialog.style.display==='flex'){const close=D.getElementById('close');if(close)close.focus({preventScroll:true})}else{const graph=D.getElementById('slAtlasRelationship');if(graph)graph.open=false;const filters=D.getElementById('slAtlasFilters');if(filters)filters.open=false}}).observe(seriesDialog,{attributes:true,attributeFilter:['style']});
 seriesDialog.addEventListener('keydown',e=>{if(e.key==='Escape'&&D.getElementById('bookDetailsBackdrop')?.style.display!=='flex'){e.preventDefault();slAtlasCloseSeries()}});
 }
 }
 // Library: put browsing before maintenance. Move live controls, never clone them.
 if(libraryToolsPage){
 const page=libraryToolsPage,header=page.querySelector(':scope > .sectionhead'),grid=D.getElementById('bookGrid');
 if(header&&grid){
 const title=header.querySelector('h2'),intro=title?.parentElement,add=header.querySelector('button[onclick="openAddBook()"]'),tools=page.querySelector('.sl40-library-tools'),personalize=page.querySelector('.sl40-smart-rules');
 const top=D.createElement('div');top.className='sl40-library-title';if(title)top.append(title);const count=D.getElementById('bookCount');if(count)top.append(count);if(add)top.append(add);
 const filters=D.createElement('div');filters.className='sl40-library-filters';filters.setAttribute('role','group');filters.setAttribute('aria-label','Library filters');
 for(const id of ['sw934Type','booksSort','sl40SmartShelf']){const field=D.getElementById(id);if(!field)continue;const label=field.closest('label')||header.querySelector('label[for="'+id+'"]');const group=D.createElement('div');group.className='sl40-library-filter';if(label&&label.contains(field)){group.append(label)}else{if(label)group.append(label);group.append(field)}filters.append(group)}
 const clear=header.querySelector('.sl990-reset');if(clear)filters.append(clear);
 if(intro){const p=intro.querySelector('p');if(p&&p.textContent.trim()==='All your books, in one place.')p.remove()}
 header.prepend(top);header.append(filters);if(intro&&!intro.children.length)intro.remove();
 const mobileBar=D.getElementById('sl61pLibraryActions');if(mobileBar){const layout=D.getElementById('sl61pLayout');if(layout){layout.classList.add('sl40-library-view-switch');top.append(layout)}mobileBar.hidden=true;}
 const hint=D.getElementById('sl990TypeHint');if(hint){hint.classList.add('sl40-library-type-hint');const hintBox=D.createElement('details');hintBox.className='sl40-library-filter-help';const summary=D.createElement('summary');summary.textContent='About book types';hintBox.append(summary,hint);filters.after(hintBox)}

 // Preserve explanatory copy in reading order instead of leaving it below the filters.
 if(intro&&intro!==header&&intro.querySelector('p')){intro.classList.add('sl40-library-description');top.after(intro)}
 // Avoid a second competing Add button in the first-use guide while retaining Import.
 const dedupeGuide=()=>{const guide=page.querySelector(':scope > .sl-page-guide');if(!guide||!top.querySelector('.sl981-add'))return;for(const b of guide.querySelectorAll('button'))if(b.textContent.trim()==='Add a book')b.remove()};
 new MutationObserver(records=>{if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('.sl-page-guide')||n.querySelector?.('.sl-page-guide')))))dedupeGuide()}).observe(page,{childList:true,subtree:true});dedupeGuide();
 for(const child of [...header.children])if(child!==top&&child!==filters&&!child.children.length&&!child.textContent.trim())child.remove();
 if(tools){if(personalize)tools.append(personalize);grid.after(tools)}
 const refresh=()=>{for(const node of header.querySelectorAll(':scope > div:not(.sl40-library-title):not(.sl40-library-filters)')){if(!node.children.length&&!node.textContent.trim())node.remove()}};
 refresh();
 }
 }
 const update=()=>{for(const id of roots){const grid=D.getElementById(id);if(!grid||!grid.getClientRects().length)continue;for(const tile of grid.querySelectorAll(':scope > .tile')){const cover=tile.querySelector('.bookcover'),action=tile.querySelector('.tilefoot button');if(!cover||!action||cover.dataset.sl40Action)continue;cover.dataset.sl40Action='true';const button=D.createElement('button');button.type='button';button.className='sl40-cover-action';button.setAttribute('aria-label','View '+(tile.querySelector('h3')?.textContent||'book'));while(cover.firstChild)button.append(cover.firstChild);cover.append(button);button.onclick=()=>action.click()}}};
 let queued=false;const schedule=()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;update()})};
 for(const id of roots){const grid=D.getElementById(id);if(grid)new MutationObserver(schedule).observe(grid,{childList:true})}
 const pages=['booksPage','standalonePage'].map(id=>D.getElementById(id)).filter(Boolean);
 for(const page of pages)new MutationObserver(schedule).observe(page,{attributes:true,attributeFilter:['hidden','data-sl59-view']});
 schedule();
 };
 const js='('+runtime.toString()+')();';new Script(js);
 return html.replace('</body>','<style id="storyloom-editorial-v40">'+css+'</style><script>'+js+'</script></body>');
}
if(process.argv[1]&&new URL('file://'+process.argv[1]).pathname===new URL(import.meta.url).pathname){const p='index.html';writeFileSync(p,applyEditorial(readFileSync(p,'utf8'),readFileSync(new URL('./storyloom-editorial-v40.css',import.meta.url),'utf8')))}
