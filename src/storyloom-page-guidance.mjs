import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
const runtime=function(){
const specs={
books:['Build your library','Add a title you love, or import your existing Goodreads library.','Add a book','add'],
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
pdfReader:['Bring your own reading material','Add a book to your library, then select it and open a PDF you have permission to use.','Add a book','add'],
reviews:['Remember what a story meant to you','Open a book and record your thoughts or review.','Open library','books'],
calendar:['Build your reading calendar','Log sessions and finish books to populate your calendar.','Add a book','add'],
wrapped:['Your year in stories','Record finish dates to build a personal year-in-books summary.','Open library','books'],
graph:['See how your stories connect','Add series books to explore relationships between titles.','Open library','books'],
awards:['Celebrate your reading milestones','Track books and sessions to unlock meaningful milestones.','Add a book','add'],
collections:['Explore beyond your library','Browse curated selections and add any book that interests you.','Add a book','add']
};
const pages={books:'booksPage',authors:'booksPage',series:'seriesPage',complete:'completePage',missing:'missingPage',nextReads:'discoverPage',insights:'insightsPage',pdfReader:'pdfReaderPage'};
const el=(tag,cls,txt)=>{const n=document.createElement(tag);n.className=cls;if(txt)n.textContent=txt;return n};
let route='reading',queued=false;
function paint(){queued=false;let rows;try{rows=swRows()}catch{return}const extra=document.getElementById('sw7Extra');const page=extra&&!extra.hidden?extra:document.getElementById(pages[route]||'');const spec=specs[route];const finished=rows.some(r=>r.t.shelf==='read'),series=rows.some(r=>r.b.seriesName||r.b.series),want=rows.some(r=>r.t.shelf==='to-read');const needs=!rows.length||(['tiers','dna','wrapped'].includes(route)&&!finished)||(['series','complete','missing','graph'].includes(route)&&!series)||(['personalQueue','planner'].includes(route)&&!want);for(const n of document.querySelectorAll('.sl-page-guide'))if(n.parentElement!==page||!spec||!needs)n.remove();if(!page||page.hidden||!spec||!needs||page.querySelector(':scope > .sl-page-guide'))return;const guide=el('aside','sl-page-guide');guide.setAttribute('aria-label','Getting started');const copy=el('div','');copy.append(el('small','',rows.length?'YOUR NEXT STEP':'YOUR FIRST CHAPTER'),el('h3','',spec[0]),el('p','',spec[1]));const action=el('button','secondary',spec[2]);action.type='button';action.onclick=()=>{if(spec[3]==='add')openAddBook();else window.sw878Navigate(spec[3])};guide.append(copy,action);const head=page.querySelector(':scope > .sectionhead');if(head)head.after(guide);else page.prepend(guide)}
function schedule(){if(!queued){queued=true;requestAnimationFrame(paint)}}
window.slPageGuidance=k=>{route=k;schedule()};
const targets=[...new Set([...Object.values(pages),'sw7Extra','readingPage'])].map(id=>document.getElementById(id)).filter(Boolean);const observer=new MutationObserver(records=>{if(records.some(r=>!r.target.closest?.('.sl-page-guide')))schedule()});for(const target of targets)observer.observe(target,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});schedule();
};
const css='.sl-page-guide{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:clamp(20px,3vw,36px);margin:20px 0 28px;background:color-mix(in srgb,var(--paper) 93%,var(--plum));border-radius:8px 28px 8px 28px;grid-column:1/-1;min-width:0;color:var(--ink)}.sl-page-guide h3{font-size:clamp(20px,2.5vw,30px);margin:8px 0}.sl-page-guide p{max-width:62ch;line-height:1.6;margin:0}.sl-page-guide small{letter-spacing:.12em;font-size:11px}.sl-page-guide button{flex-shrink:0;min-height:44px}@media(max-width:600px){.sl-page-guide{align-items:flex-start;flex-direction:column;gap:16px}}';
const file='index.html';let html=readFileSync(file,'utf8');const anchor='function go(k,slInternalDiscover=false){';if(html.split(anchor).length!==2)throw Error('Navigation anchor missing');html=html.replace(anchor,anchor+'window.slPageGuidance?.(k===\'discover\'?\'nextReads\':k);');const js='('+runtime.toString()+')();';new Script(js);writeFileSync(file,html.replace('</body>','<style id="sl-page-guidance">'+css+'</style><script>'+js+'</script></body>'));
