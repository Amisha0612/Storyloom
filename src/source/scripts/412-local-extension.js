(function(){
const specs={
compare:['Compare your reading years','Record dated book finishes to compare reading years.','Open library','books'],
books:['Build your library','Add a title you love, or import your existing Goodreads library.','Add a book','add'],
standalone:['Discover a standalone','Add a standalone title to build a shelf of stories that can be read on their own.','Browse collections','collections'],
authors:['Meet your authors','Add books to discover their authors and explore their other works.','Browse collections','collections'],
shelf:['Make this shelf yours','Add books first, then organize them into personal collections.','Add a book','add'],
favorites:['Keep your favourites close','Open a book in your library and mark it as a favourite.','Open library','books'],
tiers:['Create your personal hall of fame','Finish a book before ranking it in your personal tiers.','Open library','books'],
series:['Follow a story beyond one book','Add a series title to track its reading order and publication progress.','Browse collections','collections'],
complete:['Find a finished series','Add series books to see which series are complete.','Browse collections','collections'],
missing:['Keep track of the missing chapters','Add a series book to discover missing titles and track progress.','Open library','books'],
nextReads:['Find your next story','Add books to your want-to-read shelf. Recommendations prioritize verified complete series and standalones.','Browse collections','collections'],
insights:['Watch your reading life unfold','Log a reading session or mark a book finished to build your reading history.','Add a book','add'],
dna:['Discover your reading personality','Finish and rate books to reveal your favourite genres, moods and reading patterns.','Open library','books'],
personalQueue:['Plan your next chapter','Add books to your want-to-read shelf before organizing your queue.','Browse collections','collections'],
planner:['Make time for reading','Add a book, then choose a date to plan your next reading session.','Add a book','add'],
pdfReader:['Bring your own reading material','Open a PDF you have permission to use. You can enter a title without adding it to your library first.','Choose a PDF','pdf'],
reviews:['Remember what a story meant to you','Open a book and record your thoughts or review.','Open library','books'],
calendar:['Build your reading calendar','Record dated book finishes to populate your reading calendar.','Open library','books'],
wrapped:['Your year in stories','Record finish dates to build a personal year-in-books summary.','Open library','books'],
graph:['See how your stories connect','Add series books to explore relationships between titles.','Open library','books'],
awards:['Celebrate your reading milestones','Track books and sessions to unlock meaningful milestones.','Add a book','add'],
collections:['Explore beyond your library','Browse curated selections and add any book that interests you.','Add a book','add']
};
const pages={books:'booksPage',standalone:'standalonePage',authors:'booksPage',series:'seriesPage',complete:'completePage',missing:'missingPage',nextReads:'discoverPage',insights:'insightsPage',pdfReader:'pdfReaderPage'};
const el=(tag,cls,txt)=>{const n=document.createElement(tag);n.className=cls;if(txt)n.textContent=txt;return n};
let route='reading',queued=false;
function paint(){
 queued=false;
 const extra=document.getElementById('sw7Extra'),visible=n=>n&&!n.hidden&&!n.closest('[hidden]');
 const page=route==='authors'?document.getElementById('sl59Authors'):visible(extra)?extra:document.getElementById(pages[route]||route+'Page');
 const spec=specs[route];if(!spec){for(const n of document.querySelectorAll('.sl-page-guide'))n.remove();return;}if(!visible(page))return;let rows;try{rows=swRows()}catch{return}
 const finished=()=>rows.some(r=>sl988HasFinished(r.b,r.t));
 const series=()=>sl990BookTypes(rows.map(r=>r.b)).series.length>0;
 const eligible=()=>rows.some(swEligible);
 const dated=()=>rows.some(r=>annualEventsFor(r).some(e=>!e.yearOnly));
 const sessions=()=>Array.isArray(trackerData.sessions)&&trackerData.sessions.length>0;
 let needs=!rows.length, custom=spec;
 if(rows.length){
 if(['tiers','dna','awards'].includes(route))needs=!finished();
 if(['calendar'].includes(route))needs=!dated();
 if(['wrapped','compare'].includes(route))needs=!rows.some(r=>annualEventsFor(r).length);
 if(['series','complete','missing','graph'].includes(route))needs=!series();
 if(['nextReads','personalQueue','planner'].includes(route)){needs=!eligible();custom=['Find an eligible next read','Your library has no eligible unread book right now. Explore collections for confirmed standalones or the next unread book in a verified complete series.','Browse collections','collections']}
 }
 if(route==='insights'){needs=!finished()&&!sessions();custom=['Record your first reading activity','Log time or pages, or finish a book to reveal your reading patterns.','Log a session','session']}
 if(route==='standalone'&&rows.length){const empty=page?.querySelector('#standaloneGrid > .empty');needs=Boolean(empty);}

 if(route==='collections')needs=false; // Public catalogue has its own loading and recovery states.
 if(route==='favorites'&&page?.querySelector('.sl40-fav-empty'))needs=false;
 else if(route==='favorites'&&rows.length&&page?.textContent.includes('No favourites yet.')){const search=page.querySelector('input[type=search]');needs=!search?.value?.trim();}
 if(route==='authors'){const grid=page?.querySelector('.sl59-grid');if(grid?.children.length)needs=false;else if(grid){const search=page.querySelector('input[type=search]');needs=!search?.value?.trim();}}
 const filtered=route==='books'&&rows.length&&page?.querySelector('#bookGrid > .empty');
 if(filtered){needs=true;custom=['No matching books','Your library is safe. Clear your search and shelf filters to see your books again.','Clear filters','reset']}
 for(const n of document.querySelectorAll('.sl-page-guide'))if(n.parentElement!==page||!custom||!needs||n.dataset.guide!==custom[0])n.remove();
 if(!visible(page)||!custom||!needs||page.querySelector(':scope > .sl-page-guide'))return;
 const guide=el('aside','sl-page-guide');guide.dataset.guide=custom[0];guide.setAttribute('aria-label','Getting started');
 const copy=el('div','');copy.append(el('small','',rows.length?'YOUR NEXT STEP':'YOUR FIRST CHAPTER'),el('h3','',custom[0]),el('p','',custom[1]));
 const actions=el('div','sl-guide-actions');
 const addAction=(label,target)=>{const action=el('button','secondary',label);action.type='button';action.onclick=()=>{if(target==='add')openAddBook();else if(target==='session')openSession();else if(target==='pdf')document.getElementById('pdfFileInput')?.click();else if(target==='reset')sl990ResetLibrary();else window.sw878Navigate?.(target)};actions.append(action)};
 addAction(custom[2],custom[3]);if(!rows.length&&route==='books')addAction('Import library','settings');
 guide.append(copy,actions);const head=page.querySelector(':scope > .sectionhead');if(head)head.after(guide);else page.prepend(guide)
}
function schedule(){if(!queued){queued=true;setTimeout(paint,0)}}
window.slPageGuidance=k=>{route=k;schedule()};
// Observe only active destination and meaningful result-list changes. Cover loads,
// animated counters and background DOM updates must not rebuild library eligibility.
const resultSelector='#bookGrid,#standaloneGrid,.sl59-grid,.sl40-fav-empty';
const observe=()=>{const targets=[...new Set([...Object.values(pages),'sw7Extra','sl59Authors'])].map(id=>document.getElementById(id)).filter(Boolean);const observer=new MutationObserver(records=>{if(records.some(r=>{const t=r.target;if(t.closest?.('.sl-page-guide')||t.closest?.('[hidden]'))return false;const owner=t.closest?.('#sw7Extra,section[id$="Page"],#sl59Authors');if(owner&&owner.id!=='sw7Extra'&&owner.id!==pages[route]&&!(route==='authors'&&owner.id==='sl59Authors'))return false;if(r.type==='attributes')return targets.includes(t);return targets.includes(t)||t.matches?.(resultSelector)||[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1&&!n.matches?.('.sl-page-guide')&&n.matches?.(resultSelector));}))schedule()});for(const target of targets)observer.observe(target,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});new MutationObserver(()=>{const next=document.body.dataset.sw844Page;if(next&&next!==route){route=next;schedule()}}).observe(document.body,{attributes:true,attributeFilter:['data-sw844-page']});window.addEventListener('storyloom:library-data-changed',schedule);document.addEventListener('click',e=>{const tab=e.target.closest?.('.tab[data-tab]');if(tab&&!tab.closest('.sw7-original'))window.slPageGuidance(tab.dataset.tab==='discover'?'nextReads':tab.dataset.tab)},true);schedule()};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',observe,{once:true});else observe();
})();