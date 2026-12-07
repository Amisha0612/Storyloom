import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
export const surfaces=['readingPage','booksPage','standalonePage','seriesPage','completePage','missingPage','discoverPage','insightsPage','pdfReaderPage','sw7Extra','sl59Authors','bookDetailsBackdrop','backdrop','sw878Dialog'];
export function applyEditorial(html,css){
 if(html.includes('id="storyloom-editorial-v40"'))return html;
 for(const id of surfaces.filter(x=>!['sw7Extra','sl59Authors','sw878Dialog'].includes(x)))assert(html.includes('id="'+id+'"'),'Missing surface '+id);
 assert.equal(html.split('</body>').length,2);
 const oldFavourites="function favorites(root){title(root,'Your favourites','A shelf of books you love. Tap the heart on any book editor or card.');let box=E('div');filterControl(root,'Search favourites',q=>paint(q));root.append(box);function paint(q=''){box.replaceChildren();grid(box,visible().filter(r=>favorite(r)&&matches(r,q)),'No favourites yet. Open a book editor and tap the heart.')}paint()}";
 if(html.includes('function favorites(root)')){assert.equal(html.split(oldFavourites).length,2,'V40 favourites integration');html=html.replace(oldFavourites,()=>"function favorites(root){title(root,'Your favourites','A personal shelf of the stories you want to keep close.');const tools=E('div','sl40-fav-tools'),box=E('div'),status=E('p','muted sl40-fav-status');status.setAttribute('aria-live','polite');const input=filterControl(tools,'Search favourites',q=>paint(q));const clear=B('Clear search',()=>{input.value='';paint();input.focus()});clear.classList.add('secondary');tools.append(clear);root.append(tools,status,box);function paint(q=''){const all=visible().filter(favorite),filtered=all.filter(r=>matches(r,q));clear.hidden=!q.trim();status.textContent=q.trim()?filtered.length+' of '+all.length+' favourites':all.length+' favourite'+(all.length===1?'':'s');box.replaceChildren();if(filtered.length){grid(box,filtered);return;}const empty=E('div','sl40-fav-empty');empty.append(E('h3','',all.length?'No matching favourites':'Keep the stories you love'),E('p','muted',all.length?'Try another title or author.':'Mark a book as a favourite using the heart in its editor.'));const action=B(all.length?'Clear search':'Browse your library',()=>{if(all.length){input.value='';paint();input.focus()}else window.sw878Navigate('books')});empty.append(action);box.append(empty)}paint()}");const award="rows=visible().filter(r=>r.t.shelf==='read').sort((a,b)=>a.b.title.localeCompare(b.b.title))";assert.equal(html.split(award).length,2,'V40 awards historical finish integration');html=html.replace(award,"rows=visible().filter(r=>sl988HasFinished(r.b,r.t)).sort((a,b)=>a.b.title.localeCompare(b.b.title))");}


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
 const helper=`function sl40EditionInfo(b,info){
 const host=document.getElementById('bookDetailsFacts');if(!host)return;
 let root=document.getElementById('sl40EditionInfo');if(!root){root=document.createElement('details');root.id='sl40EditionInfo';host.after(root)}
 const current=bookKey(b),same=root.dataset.book===current;root.dataset.book=current;root.replaceChildren();if(!same)root.open=false;
 const e=(tag,txt)=>{const n=document.createElement(tag);n.textContent=txt;return n};
 const fields=[['Format',info?.format||b.format||b.binding],['Language',info?.language||b.language],['Publisher',info?.publisher||b.publisher],['ISBN',b.isbn13||b.isbn||info?.isbn13]];
 const present=fields.filter(([,v])=>typeof v==='string'&&v.trim());root.hidden=!present.length;
 const ids=new Set(sw831Ids(b)),variants=new Map();for(const item of [...BASE.books,...(trackerData.customBooks||[]),...(trackerData.syncedBooks||[])]){if(ids.has(bookKey(item)))variants.set(bookKey(item),item)}
 root.hidden=!present.length&&variants.size<2;if(root.hidden)return;root.append(e('summary',variants.size>1?'Editions · '+variants.size:'Edition details'));if(present.length){const list=e('dl','');for(const [k,v] of present){list.append(e('dt',k),e('dd',v))}root.append(list)}
 if(variants.size>1){root.append(e('p','Choose your preferred edition. Reading progress and PDF bookmarks stay as they are.'));const group=e('div','');group.className='sl40-edition-list';for(const item of variants.values()){const row=e('article','');const name=[item.format||item.binding,item.language,item.publisher].filter(Boolean).join(' · ')||item.title;row.append(e('strong',name),e('small',[Number(item.pages)>0?item.pages+' pages':'',item.isbn13||item.isbn||''].filter(Boolean).join(' · ')));const preferred=sw831Ids(b).map(id=>trackerData.books?.[id]).filter(Boolean).sort((a,c)=>String(c.updatedAt||'').localeCompare(String(a.updatedAt||''))).find(t=>Object.hasOwn(t,'preferredEdition'))?.preferredEdition||current;const chosen=variants.has(preferred)?preferred:current;if(bookKey(item)===chosen)row.append(e('small','Preferred edition'));else if(!b.sl115Catalogue){const button=e('button','Prefer this edition');button.type='button';button.className='secondary';button.onclick=()=>{if(!sl63kCheck()||sl40UndoBusy()||activeBookDetailsKey!==current)return;const latest=bookCatalog().find(x=>bookKey(x)===current);if(!latest||!sw831Ids(latest).includes(bookKey(item)))return;const rollback=slRC5Snapshot(['books']);const prior=trackerData.books[current]||getTrack(latest);trackerData.books[current]={...prior,preferredEdition:bookKey(item),updatedAt:new Date().toISOString()};if(!persistTracker()){rollback();return}sl40EditionInfo(latest,info)};row.append(button)}group.append(row)}root.append(group)}
 }\n`;
 html=html.slice(0,at)+helper+html.slice(at);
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

 if(html.includes('function journey(root){')){
 const marker="root.append(chart,results);function paint(y)";
 assert.equal(html.split(marker).length,2,'Journal integration');
 html=html.replace(marker,"root.append(chart,results);sl40Journal(root);function paint(y)");
 const at=html.indexOf('function journey(root){');
 const helper=String.raw`function sl40Journal(root){
 const section=document.createElement('section');section.className='sl40-journal';const e=(tag,txt)=>{const n=document.createElement(tag);if(txt!==undefined)n.textContent=txt;return n};
 const search=e('input');search.type='search';search.placeholder='Search your journal';search.setAttribute('aria-label','Search journal');
 const kind=e('select');kind.setAttribute('aria-label','Journal entry type');for(const [v,label] of [['all','All entries'],['note','Book notes'],['session','Reading thoughts'],['highlight','Highlights']]){const o=e('option',label);o.value=v;kind.append(o)}
 const controls=e('div');controls.className='sl40-journal-controls';controls.append(search,kind);const list=e('div');list.className='sl40-journal-list';const status=e('p');status.setAttribute('role','status');section.append(e('h3','Reading journal'),e('p','Your private notes and reading memories.'),controls,status,list);root.append(section);
 function paint(){const rows=sw833VisibleRows(),entries=[];
 for(const {b,t} of rows)if(String(t.note||'').trim())entries.push({kind:'note',title:b.title,author:b.author,text:t.note,key:bookKey(b)});
 for(const x of (trackerData.sessions||[]))if(x&&String(x.thought||'').trim())entries.push({kind:'session',title:x.title||'Reading session',author:x.author,text:x.thought,date:x.date});
 for(const x of (trackerData.highlights||[]))if(x&&String(x.text||'').trim())entries.push({kind:'highlight',title:x.book||'Highlight',text:x.text,note:x.note,spoiler:x.spoiler});
 const q=search.value.trim().toLowerCase(),matches=entries.filter(x=>(kind.value==='all'||x.kind===kind.value)&&(!q||[x.title,x.author,...(x.spoiler?[]:[x.text,x.note])].join(' ').toLowerCase().includes(q)));
 list.replaceChildren();status.textContent=matches.length+' entries';if(!matches.length){list.append(e('p',entries.length?'No matching entries.':'Add a note to a book or a thought when logging a reading session.'));return}
 for(const x of matches.slice(0,100)){const item=e('article');item.className='sl40-journal-entry';item.append(e('h4',x.title),e('small',[x.author,x.date,({note:'Book note',session:'Reading thought',highlight:'Highlight'})[x.kind]].filter(Boolean).join(' · ')));if(x.spoiler){const detail=e('details');detail.append(e('summary','Reveal spoiler'),e('p',x.text));if(x.note)detail.append(e('p',x.note));item.append(detail)}else{item.append(e('p',x.text));if(x.note)item.append(e('p',x.note))}if(x.key){const b=e('button','Edit note');b.type='button';b.className='secondary';b.onclick=()=>openTracker(safeEncode(x.key));item.append(b)}list.append(item)}if(matches.length>100)list.append(e('p','Showing the first 100 entries. Search to narrow your results.'));
 }
 search.oninput=paint;kind.onchange=paint;paint();
 }
`;
 html=html.slice(0,at)+helper+html.slice(at);
 }

 if(html.includes('function render(){')){
 const marker='bs=bookSort(bs);document.getElementById';
 assert.equal(html.split(marker).length,2,'Smart shelves filter anchor');
 html=html.replace(marker,"bs=bs.filter(b=>sl40SmartMatches(b,document.getElementById('sl40SmartShelf')?.value||'all',localDateString()));"+marker);
 const at=html.indexOf('function render(){');
 const helper=String.raw`function sl40SmartMatches(b,mode,today){
 if(mode.startsWith('saved:'))mode=mode.split(':')[1];if(mode==='all')return true;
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
 html=html.replace("esc(labels[x.type]||x.type)}</span>","esc(labels[x.type]||x.type)} · \${x.period==='month'?'This month':x.period==='year'?'This year':'All time'}</span>".replace('\\ Keep the existing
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
 // Scope Undo snapshots to the loaded library and guard stale or active-session restores.
 if(html.includes('const undoStack=[],originalPersist=persistTracker;')){
 const undoView="else if(active==='undo'){panel('Undo centre',`<p>Restore the previous saved reading state from this browser session. This includes shelf changes, notes and dates. Export a backup before restoring.</p><div id=\"sw7UndoList\">${undoStack.map((x,i)=>`<div class=\"sw7-row\">${esc(x.time)} <button data-undo=\"${i}\">Restore this state</button></div>`).reverse().join('')||'No saved changes in this session yet.'}</div>`);extra.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>{if(!confirm('Restore this earlier reading state? Later changes will be replaced.'))return;let old=trackerData,oldBase=JSON.parse(JSON.stringify(BASE));trackerData=JSON.parse(undoStack[+b.dataset.undo].raw);Object.assign(BASE,trackerData.libraryBase||{books:[],series:[],version:8});if(!persistTracker()){trackerData=old;Object.assign(BASE,oldBase);return}renderExtra()})}}",undoStackSource="const undoStack=[],originalPersist=persistTracker;persistTracker=function(){let previous;try{previous=swStorage.getItem(TRACK_KEY)}catch(e){}let ok=originalPersist();if(ok&&previous){try{if(previous!==JSON.stringify(trackerData)&&JSON.parse(previous)&&!Array.isArray(JSON.parse(previous))){undoStack.push({raw:previous,time:new Date().toLocaleString()});if(undoStack.length>12)undoStack.shift()}}catch(e){}}return ok};";
 assert.equal(html.split(undoView).length,2,'Undo centre view');assert.equal(html.split(undoStackSource).length,2,'Undo centre snapshots');
 html=html.replace(undoView,()=>"else if(active==='undo'){const entries=undoStack.filter(sl40UndoAvailable).slice().reverse();panel('Undo centre',`<p>Restore a previous saved reading state from this browser session. This changes the whole reading state, not just one book. Download a backup first.</p><div class=\"sl40-undo-actions\"><button type=\"button\" id=\"sl40UndoBackup\" class=\"secondary\">Backup settings</button></div><div id=\"sw7UndoList\">${entries.map((x,i)=>`<div class=\"sw7-row\"><span>${esc(x.time)}</span><button type=\"button\" data-undo=\"${i}\">Restore this state</button></div>`).join('')||'<p class=\"muted\">No restorable changes for this library in the current session.</p>'}</div><p id=\"sl40UndoStatus\" role=\"status\"></p>`);$('sl40UndoBackup').onclick=()=>window.sw878Navigate('settings');extra.querySelectorAll('[data-undo]').forEach(b=>{const entry=entries[Number(b.dataset.undo)];b.onclick=()=>{const status=$('sl40UndoStatus');if(!sl40UndoAvailable(entry)||!undoStack.includes(entry)||!sl63kCheck()){status.textContent='This saved state is no longer available for the current library.';return}if(sl40UndoBusy()){status.textContent='Finish or discard active reading sessions and complete any import or restoration first.';return}let next,current;try{current=swStorage.getItem(TRACK_KEY);next=JSON.parse(entry.raw);if(!next.libraryBase)throw Error('Missing catalogue');validateShelfwiseBackup({trackerData:next})}catch{status.textContent='This state could not be validated. Your library has not changed.';return}if(!confirm('Restore this earlier reading state? Later reading changes will be replaced.'))return;if(!sl40UndoAvailable(entry)||!undoStack.includes(entry)||!sl63kCheck()||sl40UndoBusy()||swStorage.getItem(TRACK_KEY)!==current){status.textContent='Your library or reading session changed. Reopen Undo centre and try again.';return}const old=trackerData,oldBase=JSON.parse(JSON.stringify(BASE));trackerData=next;Object.assign(BASE,next.libraryBase);if(!persistTracker()){trackerData=old;Object.assign(BASE,oldBase);sl101Invalidate();catalogMemo=null;finishSourceIndex=null;status.textContent='Could not restore this state. Your previous library is retained.';return}undoStack.length=0;sw831Refresh();renderExtra();const message=$('sl40UndoStatus');if(message)message.textContent='Earlier reading state restored.'}})}}").replace(undoStackSource,()=>"const undoStack=[],originalPersist=persistTracker;\nfunction sl40UndoScope(){try{return (swNative.getItem('sw8.active')||swProfile.id)===swProfile.id?swPrefix:null}catch{return null}}\nfunction sl40UndoAvailable(entry){return Boolean(entry&&entry.owner===trackerData&&entry.scope&&entry.scope===sl40UndoScope())}\nfunction sl40UndoBusy(){return Boolean(sw954Restoring||sw956ImportBusy||pdfSession||$('sessionBackdrop')?.style.display==='flex'||$('sw852Reset')?.disabled===false||document.querySelector('.sw852-timer[data-sl-timer-running=\"true\"]'))}\npersistTracker=function(){let previous,scope=sl40UndoScope();try{previous=swStorage.getItem(TRACK_KEY)}catch{}const ok=originalPersist();if(ok&&previous&&scope&&scope===sl40UndoScope()){try{const before=JSON.parse(previous);if(previous!==JSON.stringify(trackerData)&&before&&typeof before==='object'&&!Array.isArray(before)&&before.libraryBase){undoStack.push({raw:previous,time:new Date().toLocaleString(),scope,owner:trackerData});if(undoStack.length>12)undoStack.shift()}}catch{}}return ok};");
 for(const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(script[2].includes('function sl40UndoScope')&&!/type=["']module/.test(script[1]))new Script(script[2]);}
 }
 // Editorial book dossier: retain the native dialog, IDs, event handlers and metadata loader.
 if(html.includes('id="bookDetailsDescription"')){
 const description='<div class="book-details-description" id="bookDetailsDescription">';
 assert.equal(html.split(description).length,2,'Book dossier synopsis anchor');
 html=html.replace(description,'<h3 class="sl40-about-heading" id="sl40AboutHeading">About the book</h3><div class="book-details-description" id="bookDetailsDescription" aria-labelledby="sl40AboutHeading">');
 }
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
 const categories=[['continue','Continue reading'],['binge','Ready to binge'],['missing','Missing next book'],['caught','Caught up'],['ongoing','Still publishing'],['finished','Finished series'],['release','Release radar'],['review','Needs verification'],['held','Paused / abandoned']];
 function classify(p){if(['abandoned','excluded','held'].includes(p.state))return 'held';if(p.state==='missing')return 'missing';if(p.state==='ready')return p.readingState==='not_started'?'binge':'continue';if(p.state==='reading')return 'continue';if(p.state==='waiting'&&p.readingState==='caught_up'&&p.total>0)return 'caught';if(p.state==='waiting')return 'ongoing';if(p.state==='finished')return 'finished';if(['review','order'].includes(p.state))return 'review';return ''}
 function safeSource(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
 function paint(){
 let rows;try{bookCatalog();rows=BASE.series.filter(s=>sw833SeriesBooks(s).length).map(s=>({s,m:meta(s),p:sl62dPath(s)}))}catch{status.textContent='Could not load series. Try again.';return}
 const groups=Object.fromEntries(categories.map(([k])=>[k,[]]));
 for(const x of rows){const k=classify(x.p);if(k)groups[k].push(x);if(!['abandoned','excluded'].includes(x.p.state)){for(const title of sl62Planned(x.m)){if(!sw833SeriesExcluded(x.s,title.title))groups.release.push({...x,release:title})}}}
 for(const item of (Array.isArray(trackerData.watchlist)?trackerData.watchlist:[])){if(!item||!String(item.title||'').trim())continue;const date=typeof item.date==='string'&&item.date&&validTrackerDate(item.date)?item.date:'';groups.release.push({manual:true,s:{name:String(item.series||'Personal watchlist')},release:{title:String(item.title)},date})}
 tabs.replaceChildren();for(const [key,label] of categories){const b=B(label+' · '+groups[key].length,()=>{mode=key;paint();tabs.querySelector('[aria-pressed="true"]')?.focus()});b.setAttribute('aria-pressed',String(mode===key));tabs.append(b)}
 results.replaceChildren();const selected=groups[mode].sort((a,b)=>mode==='release'?String(a.date||'9999').localeCompare(String(b.date||'9999'))||a.s.name.localeCompare(b.s.name):a.s.name.localeCompare(b.s.name));status.textContent=mode==='release'?'Upcoming titles and your watchlist. Check release dates before buying.': 'Based on your library and recorded publication evidence. Discover eligibility is unchanged.';
 if(!selected.length){results.append(E('p','muted','Nothing in this category yet. Explore your series below.'));return}
 for(const x of selected.slice(0,100)){const row=E('article','sl40-concierge-row'),copy=E('div','sl40-concierge-copy');copy.append(E('h4','',x.release?x.release.title:x.s.name),E('p','muted',x.release?x.s.name+' · '+(x.s.author||''):(x.s.author||'')+' · '+x.p.finished+'/'+x.p.total+' known main books read'));
 if(x.manual){copy.append(E('p','muted',x.date?x.date+' · '+sw859DateStatus(x.date,localDateString()):'Date TBA'),E('p','muted','Your watchlist'));row.append(copy);results.append(row);continue}
 if(x.release){copy.append(E('p','muted',x.release.note+' · '+(x.release.optional?'Optional / companion':'Announced title')+' · Date TBA'));const url=safeSource(x.m.sourceUrl);if(url){const a=E('a','','Check saved source');a.href=url;a.target='_blank';a.rel='noopener noreferrer';copy.append(a)}}
 else if(x.p.next&&['ready','reading','missing'].includes(x.p.state))copy.append(E('p','','Next: '+x.p.next.title));
 row.append(copy,B('View reading order',()=>openSeries(safeEncode(x.s.id))));results.append(row)}
 if(selected.length>100)results.append(E('p','muted','Showing first 100 results.'));
 }
 const toggle=B('Series Concierge',()=>{area.hidden=!area.hidden;toggle.setAttribute('aria-expanded',String(!area.hidden));const radar=D.getElementById('seriesRadar')?.closest('.radar-panel');if(radar)radar.hidden=!area.hidden;if(!area.hidden)paint()});toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',area.id);
 area.append(E('h3','','Series Concierge'),E('p','muted','Your reading paths and saved publication announcements, together.'),B('Refresh',paint),tabs,status,results);header.append(toggle);grid.before(area);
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
 header.after(details);const health=D.getElementById('sl40LibraryHealth');const healthToggle=header.querySelector('[aria-controls="sl40LibraryHealth"]');if(health&&healthToggle){const repair=details.querySelector('details')||details;repair.append(healthToggle,health)}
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
 label.append(select);header.append(label);const key='storyloom.ui.smartShelf.v40';const ruleKey='storyloom.ui.smartRules.v40';const rules=new Map();try{for(const item of JSON.parse(swStorage.getItem(ruleKey)||'[]'))if(item&&typeof item.name==='string'&&['owned','borrowed','wishlist','due','overdue','short','unrated'].includes(item.mode)&&item.name.trim())rules.set(item.name,item.mode)}catch{}const rebuild=()=>{for(const o of [...select.options])if(o.value.startsWith('saved:'))o.remove();for(const [name,mode] of rules){const o=D.createElement('option');o.value='saved:'+mode+':'+name;o.textContent=name;select.append(o)}};rebuild();const manage=D.createElement('details');manage.className='sl40-smart-rules';const summary=D.createElement('summary');summary.textContent='Personalize shelves';const name=D.createElement('input');name.placeholder='Shelf name';name.maxLength=60;name.setAttribute('aria-label','Shelf name');const rule=D.createElement('select');rule.setAttribute('aria-label','Shelf rule');for(const o of [...select.options].filter(o=>o.value!=='all'&&!o.value.startsWith('saved:'))){const copy=D.createElement('option');copy.value=o.value;copy.textContent=o.textContent;rule.append(copy)}const save=D.createElement('button');save.type='button';save.textContent='Save shelf';const remove=D.createElement('button');remove.type='button';remove.className='secondary';remove.textContent='Remove saved shelf';const message=D.createElement('small');message.setAttribute('role','status');const persist=()=>{try{swStorage.setItem(ruleKey,JSON.stringify([...rules].map(([name,mode])=>({name,mode}))));return true}catch{return false}};save.onclick=()=>{const n=name.value.trim();if(!n){message.textContent='Enter a shelf name.';return}const before=new Map(rules);rules.set(n,rule.value);if(!persist()){rules.clear();for(const [k,v] of before)rules.set(k,v);message.textContent='Could not save shelf.';return}rebuild();select.value='saved:'+rule.value+':'+n;select.onchange();name.value='';message.textContent='Shelf saved.'};remove.onclick=()=>{if(!select.value.startsWith('saved:')){message.textContent='Choose a saved shelf first.';return}const n=select.value.split(':').slice(2).join(':'),mode=rules.get(n);rules.delete(n);if(!persist()){rules.set(n,mode);message.textContent='Could not remove shelf.';return}rebuild();select.value='all';select.onchange();message.textContent='Shelf removed.'};manage.append(summary,name,rule,save,remove,message);label.after(manage);try{const saved=swStorage.getItem(key);if([...select.options].some(o=>o.value===saved))select.value=saved}catch{}select.onchange=()=>{try{swStorage.setItem(key,select.value)}catch{}shelfwisePages.books=1;render()};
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
,' Keep the existing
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
 // Scope Undo snapshots to the loaded library and guard stale or active-session restores.
 if(html.includes('const undoStack=[],originalPersist=persistTracker;')){
 const undoView="else if(active==='undo'){panel('Undo centre',`<p>Restore the previous saved reading state from this browser session. This includes shelf changes, notes and dates. Export a backup before restoring.</p><div id=\"sw7UndoList\">${undoStack.map((x,i)=>`<div class=\"sw7-row\">${esc(x.time)} <button data-undo=\"${i}\">Restore this state</button></div>`).reverse().join('')||'No saved changes in this session yet.'}</div>`);extra.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>{if(!confirm('Restore this earlier reading state? Later changes will be replaced.'))return;let old=trackerData,oldBase=JSON.parse(JSON.stringify(BASE));trackerData=JSON.parse(undoStack[+b.dataset.undo].raw);Object.assign(BASE,trackerData.libraryBase||{books:[],series:[],version:8});if(!persistTracker()){trackerData=old;Object.assign(BASE,oldBase);return}renderExtra()})}}",undoStackSource="const undoStack=[],originalPersist=persistTracker;persistTracker=function(){let previous;try{previous=swStorage.getItem(TRACK_KEY)}catch(e){}let ok=originalPersist();if(ok&&previous){try{if(previous!==JSON.stringify(trackerData)&&JSON.parse(previous)&&!Array.isArray(JSON.parse(previous))){undoStack.push({raw:previous,time:new Date().toLocaleString()});if(undoStack.length>12)undoStack.shift()}}catch(e){}}return ok};";
 assert.equal(html.split(undoView).length,2,'Undo centre view');assert.equal(html.split(undoStackSource).length,2,'Undo centre snapshots');
 html=html.replace(undoView,()=>"else if(active==='undo'){const entries=undoStack.filter(sl40UndoAvailable).slice().reverse();panel('Undo centre',`<p>Restore a previous saved reading state from this browser session. This changes the whole reading state, not just one book. Download a backup first.</p><div class=\"sl40-undo-actions\"><button type=\"button\" id=\"sl40UndoBackup\" class=\"secondary\">Backup settings</button></div><div id=\"sw7UndoList\">${entries.map((x,i)=>`<div class=\"sw7-row\"><span>${esc(x.time)}</span><button type=\"button\" data-undo=\"${i}\">Restore this state</button></div>`).join('')||'<p class=\"muted\">No restorable changes for this library in the current session.</p>'}</div><p id=\"sl40UndoStatus\" role=\"status\"></p>`);$('sl40UndoBackup').onclick=()=>window.sw878Navigate('settings');extra.querySelectorAll('[data-undo]').forEach(b=>{const entry=entries[Number(b.dataset.undo)];b.onclick=()=>{const status=$('sl40UndoStatus');if(!sl40UndoAvailable(entry)||!undoStack.includes(entry)||!sl63kCheck()){status.textContent='This saved state is no longer available for the current library.';return}if(sl40UndoBusy()){status.textContent='Finish or discard active reading sessions and complete any import or restoration first.';return}let next,current;try{current=swStorage.getItem(TRACK_KEY);next=JSON.parse(entry.raw);if(!next.libraryBase)throw Error('Missing catalogue');validateShelfwiseBackup({trackerData:next})}catch{status.textContent='This state could not be validated. Your library has not changed.';return}if(!confirm('Restore this earlier reading state? Later reading changes will be replaced.'))return;if(!sl40UndoAvailable(entry)||!undoStack.includes(entry)||!sl63kCheck()||sl40UndoBusy()||swStorage.getItem(TRACK_KEY)!==current){status.textContent='Your library or reading session changed. Reopen Undo centre and try again.';return}const old=trackerData,oldBase=JSON.parse(JSON.stringify(BASE));trackerData=next;Object.assign(BASE,next.libraryBase);if(!persistTracker()){trackerData=old;Object.assign(BASE,oldBase);sl101Invalidate();catalogMemo=null;finishSourceIndex=null;status.textContent='Could not restore this state. Your previous library is retained.';return}undoStack.length=0;sw831Refresh();renderExtra();const message=$('sl40UndoStatus');if(message)message.textContent='Earlier reading state restored.'}})}}").replace(undoStackSource,()=>"const undoStack=[],originalPersist=persistTracker;\nfunction sl40UndoScope(){try{return (swNative.getItem('sw8.active')||swProfile.id)===swProfile.id?swPrefix:null}catch{return null}}\nfunction sl40UndoAvailable(entry){return Boolean(entry&&entry.owner===trackerData&&entry.scope&&entry.scope===sl40UndoScope())}\nfunction sl40UndoBusy(){return Boolean(sw954Restoring||sw956ImportBusy||pdfSession||$('sessionBackdrop')?.style.display==='flex'||$('sw852Reset')?.disabled===false||document.querySelector('.sw852-timer[data-sl-timer-running=\"true\"]'))}\npersistTracker=function(){let previous,scope=sl40UndoScope();try{previous=swStorage.getItem(TRACK_KEY)}catch{}const ok=originalPersist();if(ok&&previous&&scope&&scope===sl40UndoScope()){try{const before=JSON.parse(previous);if(previous!==JSON.stringify(trackerData)&&before&&typeof before==='object'&&!Array.isArray(before)&&before.libraryBase){undoStack.push({raw:previous,time:new Date().toLocaleString(),scope,owner:trackerData});if(undoStack.length>12)undoStack.shift()}}catch{}}return ok};");
 for(const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(script[2].includes('function sl40UndoScope')&&!/type=["']module/.test(script[1]))new Script(script[2]);}
 }
 // Editorial book dossier: retain the native dialog, IDs, event handlers and metadata loader.
 if(html.includes('id="bookDetailsDescription"')){
 const description='<div class="book-details-description" id="bookDetailsDescription">';
 assert.equal(html.split(description).length,2,'Book dossier synopsis anchor');
 html=html.replace(description,'<h3 class="sl40-about-heading" id="sl40AboutHeading">About the book</h3><div class="book-details-description" id="bookDetailsDescription" aria-labelledby="sl40AboutHeading">');
 }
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
 const categories=[['continue','Continue reading'],['binge','Ready to binge'],['missing','Missing next book'],['caught','Caught up'],['ongoing','Still publishing'],['finished','Finished series'],['release','Release radar'],['review','Needs verification'],['held','Paused / abandoned']];
 function classify(p){if(['abandoned','excluded','held'].includes(p.state))return 'held';if(p.state==='missing')return 'missing';if(p.state==='ready')return p.readingState==='not_started'?'binge':'continue';if(p.state==='reading')return 'continue';if(p.state==='waiting'&&p.readingState==='caught_up'&&p.total>0)return 'caught';if(p.state==='waiting')return 'ongoing';if(p.state==='finished')return 'finished';if(['review','order'].includes(p.state))return 'review';return ''}
 function safeSource(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
 function paint(){
 let rows;try{bookCatalog();rows=BASE.series.filter(s=>sw833SeriesBooks(s).length).map(s=>({s,m:meta(s),p:sl62dPath(s)}))}catch{status.textContent='Could not load series. Try again.';return}
 const groups=Object.fromEntries(categories.map(([k])=>[k,[]]));
 for(const x of rows){const k=classify(x.p);if(k)groups[k].push(x);if(!['abandoned','excluded'].includes(x.p.state)){for(const title of sl62Planned(x.m)){if(!sw833SeriesExcluded(x.s,title.title))groups.release.push({...x,release:title})}}}
 for(const item of (Array.isArray(trackerData.watchlist)?trackerData.watchlist:[])){if(!item||!String(item.title||'').trim())continue;const date=typeof item.date==='string'&&item.date&&validTrackerDate(item.date)?item.date:'';groups.release.push({manual:true,s:{name:String(item.series||'Personal watchlist')},release:{title:String(item.title)},date})}
 tabs.replaceChildren();for(const [key,label] of categories){const b=B(label+' · '+groups[key].length,()=>{mode=key;paint();tabs.querySelector('[aria-pressed="true"]')?.focus()});b.setAttribute('aria-pressed',String(mode===key));tabs.append(b)}
 results.replaceChildren();const selected=groups[mode].sort((a,b)=>mode==='release'?String(a.date||'9999').localeCompare(String(b.date||'9999'))||a.s.name.localeCompare(b.s.name):a.s.name.localeCompare(b.s.name));status.textContent=mode==='release'?'Upcoming titles and your watchlist. Check release dates before buying.': 'Based on your library and recorded publication evidence. Discover eligibility is unchanged.';
 if(!selected.length){results.append(E('p','muted','Nothing in this category yet. Explore your series below.'));return}
 for(const x of selected.slice(0,100)){const row=E('article','sl40-concierge-row'),copy=E('div','sl40-concierge-copy');copy.append(E('h4','',x.release?x.release.title:x.s.name),E('p','muted',x.release?x.s.name+' · '+(x.s.author||''):(x.s.author||'')+' · '+x.p.finished+'/'+x.p.total+' known main books read'));
 if(x.manual){copy.append(E('p','muted',x.date?x.date+' · '+sw859DateStatus(x.date,localDateString()):'Date TBA'),E('p','muted','Your watchlist'));row.append(copy);results.append(row);continue}
 if(x.release){copy.append(E('p','muted',x.release.note+' · '+(x.release.optional?'Optional / companion':'Announced title')+' · Date TBA'));const url=safeSource(x.m.sourceUrl);if(url){const a=E('a','','Check saved source');a.href=url;a.target='_blank';a.rel='noopener noreferrer';copy.append(a)}}
 else if(x.p.next&&['ready','reading','missing'].includes(x.p.state))copy.append(E('p','','Next: '+x.p.next.title));
 row.append(copy,B('View reading order',()=>openSeries(safeEncode(x.s.id))));results.append(row)}
 if(selected.length>100)results.append(E('p','muted','Showing first 100 results.'));
 }
 const toggle=B('Series Concierge',()=>{area.hidden=!area.hidden;toggle.setAttribute('aria-expanded',String(!area.hidden));const radar=D.getElementById('seriesRadar')?.closest('.radar-panel');if(radar)radar.hidden=!area.hidden;if(!area.hidden)paint()});toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',area.id);
 area.append(E('h3','','Series Concierge'),E('p','muted','Your reading paths and saved publication announcements, together.'),B('Refresh',paint),tabs,status,results);header.append(toggle);grid.before(area);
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
 header.after(details);const health=D.getElementById('sl40LibraryHealth');const healthToggle=header.querySelector('[aria-controls="sl40LibraryHealth"]');if(health&&healthToggle){const repair=details.querySelector('details')||details;repair.append(healthToggle,health)}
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
 label.append(select);header.append(label);const key='storyloom.ui.smartShelf.v40';const ruleKey='storyloom.ui.smartRules.v40';const rules=new Map();try{for(const item of JSON.parse(swStorage.getItem(ruleKey)||'[]'))if(item&&typeof item.name==='string'&&['owned','borrowed','wishlist','due','overdue','short','unrated'].includes(item.mode)&&item.name.trim())rules.set(item.name,item.mode)}catch{}const rebuild=()=>{for(const o of [...select.options])if(o.value.startsWith('saved:'))o.remove();for(const [name,mode] of rules){const o=D.createElement('option');o.value='saved:'+mode+':'+name;o.textContent=name;select.append(o)}};rebuild();const manage=D.createElement('details');manage.className='sl40-smart-rules';const summary=D.createElement('summary');summary.textContent='Personalize shelves';const name=D.createElement('input');name.placeholder='Shelf name';name.maxLength=60;name.setAttribute('aria-label','Shelf name');const rule=D.createElement('select');rule.setAttribute('aria-label','Shelf rule');for(const o of [...select.options].filter(o=>o.value!=='all'&&!o.value.startsWith('saved:'))){const copy=D.createElement('option');copy.value=o.value;copy.textContent=o.textContent;rule.append(copy)}const save=D.createElement('button');save.type='button';save.textContent='Save shelf';const remove=D.createElement('button');remove.type='button';remove.className='secondary';remove.textContent='Remove saved shelf';const message=D.createElement('small');message.setAttribute('role','status');const persist=()=>{try{swStorage.setItem(ruleKey,JSON.stringify([...rules].map(([name,mode])=>({name,mode}))));return true}catch{return false}};save.onclick=()=>{const n=name.value.trim();if(!n){message.textContent='Enter a shelf name.';return}const before=new Map(rules);rules.set(n,rule.value);if(!persist()){rules.clear();for(const [k,v] of before)rules.set(k,v);message.textContent='Could not save shelf.';return}rebuild();select.value='saved:'+rule.value+':'+n;select.onchange();name.value='';message.textContent='Shelf saved.'};remove.onclick=()=>{if(!select.value.startsWith('saved:')){message.textContent='Choose a saved shelf first.';return}const n=select.value.split(':').slice(2).join(':'),mode=rules.get(n);rules.delete(n);if(!persist()){rules.set(n,mode);message.textContent='Could not remove shelf.';return}rebuild();select.value='all';select.onchange();message.textContent='Shelf removed.'};manage.append(summary,name,rule,save,remove,message);label.after(manage);try{const saved=swStorage.getItem(key);if([...select.options].some(o=>o.value===saved))select.value=saved}catch{}select.onchange=()=>{try{swStorage.setItem(key,select.value)}catch{}shelfwisePages.books=1;render()};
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
));
 const at=html.indexOf('function renderQuests(){');
 const helper=String.raw`function sl40GoalCount(goal,done,counts,today,sessions){
 const period=goal.period==='month'?today.slice(0,7):goal.period==='year'?today.slice(0,4):'';
 const valid=x=>typeof x==='string'&&x.length===10&&validTrackerDate(x)&&x<=today&&(!period||x.startsWith(period));
 const positive=v=>Number.isFinite(Number(v))&&Number(v)>0?Number(v):0;
 const logs=sessions.filter(x=>x&&valid(x.date));
 if(goal.type==='logged-pages')return logs.reduce((n,x)=>n+positive(x.pages),0);
 if(goal.type==='minutes')return logs.reduce((n,x)=>n+positive(x.minutes),0);
 if(goal.type==='days')return new Set(logs.filter(x=>positive(x.pages)||positive(x.minutes)).map(x=>x.date)).size;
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
 // Scope Undo snapshots to the loaded library and guard stale or active-session restores.
 if(html.includes('const undoStack=[],originalPersist=persistTracker;')){
 const undoView="else if(active==='undo'){panel('Undo centre',`<p>Restore the previous saved reading state from this browser session. This includes shelf changes, notes and dates. Export a backup before restoring.</p><div id=\"sw7UndoList\">${undoStack.map((x,i)=>`<div class=\"sw7-row\">${esc(x.time)} <button data-undo=\"${i}\">Restore this state</button></div>`).reverse().join('')||'No saved changes in this session yet.'}</div>`);extra.querySelectorAll('[data-undo]').forEach(b=>b.onclick=()=>{if(!confirm('Restore this earlier reading state? Later changes will be replaced.'))return;let old=trackerData,oldBase=JSON.parse(JSON.stringify(BASE));trackerData=JSON.parse(undoStack[+b.dataset.undo].raw);Object.assign(BASE,trackerData.libraryBase||{books:[],series:[],version:8});if(!persistTracker()){trackerData=old;Object.assign(BASE,oldBase);return}renderExtra()})}}",undoStackSource="const undoStack=[],originalPersist=persistTracker;persistTracker=function(){let previous;try{previous=swStorage.getItem(TRACK_KEY)}catch(e){}let ok=originalPersist();if(ok&&previous){try{if(previous!==JSON.stringify(trackerData)&&JSON.parse(previous)&&!Array.isArray(JSON.parse(previous))){undoStack.push({raw:previous,time:new Date().toLocaleString()});if(undoStack.length>12)undoStack.shift()}}catch(e){}}return ok};";
 assert.equal(html.split(undoView).length,2,'Undo centre view');assert.equal(html.split(undoStackSource).length,2,'Undo centre snapshots');
 html=html.replace(undoView,()=>"else if(active==='undo'){const entries=undoStack.filter(sl40UndoAvailable).slice().reverse();panel('Undo centre',`<p>Restore a previous saved reading state from this browser session. This changes the whole reading state, not just one book. Download a backup first.</p><div class=\"sl40-undo-actions\"><button type=\"button\" id=\"sl40UndoBackup\" class=\"secondary\">Backup settings</button></div><div id=\"sw7UndoList\">${entries.map((x,i)=>`<div class=\"sw7-row\"><span>${esc(x.time)}</span><button type=\"button\" data-undo=\"${i}\">Restore this state</button></div>`).join('')||'<p class=\"muted\">No restorable changes for this library in the current session.</p>'}</div><p id=\"sl40UndoStatus\" role=\"status\"></p>`);$('sl40UndoBackup').onclick=()=>window.sw878Navigate('settings');extra.querySelectorAll('[data-undo]').forEach(b=>{const entry=entries[Number(b.dataset.undo)];b.onclick=()=>{const status=$('sl40UndoStatus');if(!sl40UndoAvailable(entry)||!undoStack.includes(entry)||!sl63kCheck()){status.textContent='This saved state is no longer available for the current library.';return}if(sl40UndoBusy()){status.textContent='Finish or discard active reading sessions and complete any import or restoration first.';return}let next,current;try{current=swStorage.getItem(TRACK_KEY);next=JSON.parse(entry.raw);if(!next.libraryBase)throw Error('Missing catalogue');validateShelfwiseBackup({trackerData:next})}catch{status.textContent='This state could not be validated. Your library has not changed.';return}if(!confirm('Restore this earlier reading state? Later reading changes will be replaced.'))return;if(!sl40UndoAvailable(entry)||!undoStack.includes(entry)||!sl63kCheck()||sl40UndoBusy()||swStorage.getItem(TRACK_KEY)!==current){status.textContent='Your library or reading session changed. Reopen Undo centre and try again.';return}const old=trackerData,oldBase=JSON.parse(JSON.stringify(BASE));trackerData=next;Object.assign(BASE,next.libraryBase);if(!persistTracker()){trackerData=old;Object.assign(BASE,oldBase);sl101Invalidate();catalogMemo=null;finishSourceIndex=null;status.textContent='Could not restore this state. Your previous library is retained.';return}undoStack.length=0;sw831Refresh();renderExtra();const message=$('sl40UndoStatus');if(message)message.textContent='Earlier reading state restored.'}})}}").replace(undoStackSource,()=>"const undoStack=[],originalPersist=persistTracker;\nfunction sl40UndoScope(){try{return (swNative.getItem('sw8.active')||swProfile.id)===swProfile.id?swPrefix:null}catch{return null}}\nfunction sl40UndoAvailable(entry){return Boolean(entry&&entry.owner===trackerData&&entry.scope&&entry.scope===sl40UndoScope())}\nfunction sl40UndoBusy(){return Boolean(sw954Restoring||sw956ImportBusy||pdfSession||$('sessionBackdrop')?.style.display==='flex'||$('sw852Reset')?.disabled===false||document.querySelector('.sw852-timer[data-sl-timer-running=\"true\"]'))}\npersistTracker=function(){let previous,scope=sl40UndoScope();try{previous=swStorage.getItem(TRACK_KEY)}catch{}const ok=originalPersist();if(ok&&previous&&scope&&scope===sl40UndoScope()){try{const before=JSON.parse(previous);if(previous!==JSON.stringify(trackerData)&&before&&typeof before==='object'&&!Array.isArray(before)&&before.libraryBase){undoStack.push({raw:previous,time:new Date().toLocaleString(),scope,owner:trackerData});if(undoStack.length>12)undoStack.shift()}}catch{}}return ok};");
 for(const script of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){if(script[2].includes('function sl40UndoScope')&&!/type=["']module/.test(script[1]))new Script(script[2]);}
 }
 // Editorial book dossier: retain the native dialog, IDs, event handlers and metadata loader.
 if(html.includes('id="bookDetailsDescription"')){
 const description='<div class="book-details-description" id="bookDetailsDescription">';
 assert.equal(html.split(description).length,2,'Book dossier synopsis anchor');
 html=html.replace(description,'<h3 class="sl40-about-heading" id="sl40AboutHeading">About the book</h3><div class="book-details-description" id="bookDetailsDescription" aria-labelledby="sl40AboutHeading">');
 }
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
 const categories=[['continue','Continue reading'],['binge','Ready to binge'],['missing','Missing next book'],['caught','Caught up'],['ongoing','Still publishing'],['finished','Finished series'],['release','Release radar'],['review','Needs verification'],['held','Paused / abandoned']];
 function classify(p){if(['abandoned','excluded','held'].includes(p.state))return 'held';if(p.state==='missing')return 'missing';if(p.state==='ready')return p.readingState==='not_started'?'binge':'continue';if(p.state==='reading')return 'continue';if(p.state==='waiting'&&p.readingState==='caught_up'&&p.total>0)return 'caught';if(p.state==='waiting')return 'ongoing';if(p.state==='finished')return 'finished';if(['review','order'].includes(p.state))return 'review';return ''}
 function safeSource(v){try{const u=new URL(v);return u.protocol==='https:'&&!u.username&&!u.password?u.href:''}catch{return ''}}
 function paint(){
 let rows;try{bookCatalog();rows=BASE.series.filter(s=>sw833SeriesBooks(s).length).map(s=>({s,m:meta(s),p:sl62dPath(s)}))}catch{status.textContent='Could not load series. Try again.';return}
 const groups=Object.fromEntries(categories.map(([k])=>[k,[]]));
 for(const x of rows){const k=classify(x.p);if(k)groups[k].push(x);if(!['abandoned','excluded'].includes(x.p.state)){for(const title of sl62Planned(x.m)){if(!sw833SeriesExcluded(x.s,title.title))groups.release.push({...x,release:title})}}}
 for(const item of (Array.isArray(trackerData.watchlist)?trackerData.watchlist:[])){if(!item||!String(item.title||'').trim())continue;const date=typeof item.date==='string'&&item.date&&validTrackerDate(item.date)?item.date:'';groups.release.push({manual:true,s:{name:String(item.series||'Personal watchlist')},release:{title:String(item.title)},date})}
 tabs.replaceChildren();for(const [key,label] of categories){const b=B(label+' · '+groups[key].length,()=>{mode=key;paint();tabs.querySelector('[aria-pressed="true"]')?.focus()});b.setAttribute('aria-pressed',String(mode===key));tabs.append(b)}
 results.replaceChildren();const selected=groups[mode].sort((a,b)=>mode==='release'?String(a.date||'9999').localeCompare(String(b.date||'9999'))||a.s.name.localeCompare(b.s.name):a.s.name.localeCompare(b.s.name));status.textContent=mode==='release'?'Upcoming titles and your watchlist. Check release dates before buying.': 'Based on your library and recorded publication evidence. Discover eligibility is unchanged.';
 if(!selected.length){results.append(E('p','muted','Nothing in this category yet. Explore your series below.'));return}
 for(const x of selected.slice(0,100)){const row=E('article','sl40-concierge-row'),copy=E('div','sl40-concierge-copy');copy.append(E('h4','',x.release?x.release.title:x.s.name),E('p','muted',x.release?x.s.name+' · '+(x.s.author||''):(x.s.author||'')+' · '+x.p.finished+'/'+x.p.total+' known main books read'));
 if(x.manual){copy.append(E('p','muted',x.date?x.date+' · '+sw859DateStatus(x.date,localDateString()):'Date TBA'),E('p','muted','Your watchlist'));row.append(copy);results.append(row);continue}
 if(x.release){copy.append(E('p','muted',x.release.note+' · '+(x.release.optional?'Optional / companion':'Announced title')+' · Date TBA'));const url=safeSource(x.m.sourceUrl);if(url){const a=E('a','','Check saved source');a.href=url;a.target='_blank';a.rel='noopener noreferrer';copy.append(a)}}
 else if(x.p.next&&['ready','reading','missing'].includes(x.p.state))copy.append(E('p','','Next: '+x.p.next.title));
 row.append(copy,B('View reading order',()=>openSeries(safeEncode(x.s.id))));results.append(row)}
 if(selected.length>100)results.append(E('p','muted','Showing first 100 results.'));
 }
 const toggle=B('Series Concierge',()=>{area.hidden=!area.hidden;toggle.setAttribute('aria-expanded',String(!area.hidden));const radar=D.getElementById('seriesRadar')?.closest('.radar-panel');if(radar)radar.hidden=!area.hidden;if(!area.hidden)paint()});toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',area.id);
 area.append(E('h3','','Series Concierge'),E('p','muted','Your reading paths and saved publication announcements, together.'),B('Refresh',paint),tabs,status,results);header.append(toggle);grid.before(area);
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
 header.after(details);const health=D.getElementById('sl40LibraryHealth');const healthToggle=header.querySelector('[aria-controls="sl40LibraryHealth"]');if(health&&healthToggle){const repair=details.querySelector('details')||details;repair.append(healthToggle,health)}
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
 label.append(select);header.append(label);const key='storyloom.ui.smartShelf.v40';const ruleKey='storyloom.ui.smartRules.v40';const rules=new Map();try{for(const item of JSON.parse(swStorage.getItem(ruleKey)||'[]'))if(item&&typeof item.name==='string'&&['owned','borrowed','wishlist','due','overdue','short','unrated'].includes(item.mode)&&item.name.trim())rules.set(item.name,item.mode)}catch{}const rebuild=()=>{for(const o of [...select.options])if(o.value.startsWith('saved:'))o.remove();for(const [name,mode] of rules){const o=D.createElement('option');o.value='saved:'+mode+':'+name;o.textContent=name;select.append(o)}};rebuild();const manage=D.createElement('details');manage.className='sl40-smart-rules';const summary=D.createElement('summary');summary.textContent='Personalize shelves';const name=D.createElement('input');name.placeholder='Shelf name';name.maxLength=60;name.setAttribute('aria-label','Shelf name');const rule=D.createElement('select');rule.setAttribute('aria-label','Shelf rule');for(const o of [...select.options].filter(o=>o.value!=='all'&&!o.value.startsWith('saved:'))){const copy=D.createElement('option');copy.value=o.value;copy.textContent=o.textContent;rule.append(copy)}const save=D.createElement('button');save.type='button';save.textContent='Save shelf';const remove=D.createElement('button');remove.type='button';remove.className='secondary';remove.textContent='Remove saved shelf';const message=D.createElement('small');message.setAttribute('role','status');const persist=()=>{try{swStorage.setItem(ruleKey,JSON.stringify([...rules].map(([name,mode])=>({name,mode}))));return true}catch{return false}};save.onclick=()=>{const n=name.value.trim();if(!n){message.textContent='Enter a shelf name.';return}const before=new Map(rules);rules.set(n,rule.value);if(!persist()){rules.clear();for(const [k,v] of before)rules.set(k,v);message.textContent='Could not save shelf.';return}rebuild();select.value='saved:'+rule.value+':'+n;select.onchange();name.value='';message.textContent='Shelf saved.'};remove.onclick=()=>{if(!select.value.startsWith('saved:')){message.textContent='Choose a saved shelf first.';return}const n=select.value.split(':').slice(2).join(':'),mode=rules.get(n);rules.delete(n);if(!persist()){rules.set(n,mode);message.textContent='Could not remove shelf.';return}rebuild();select.value='all';select.onchange();message.textContent='Shelf removed.'};manage.append(summary,name,rule,save,remove,message);label.after(manage);try{const saved=swStorage.getItem(key);if([...select.options].some(o=>o.value===saved))select.value=saved}catch{}select.onchange=()=>{try{swStorage.setItem(key,select.value)}catch{}shelfwisePages.books=1;render()};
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
