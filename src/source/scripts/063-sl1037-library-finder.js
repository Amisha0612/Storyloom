
(()=>{
const grid=document.getElementById('bookGrid');if(!grid)return;
const panel=document.createElement('section');panel.id='sl1037Finder';panel.hidden=true;grid.before(panel);
const make=(tag,text,parent)=>{const el=document.createElement(tag);el.textContent=text;if(parent)parent.append(el);return el};
const button=(text,fn,parent)=>{const el=make('button',text,parent);el.type='button';el.className='secondary';el.onclick=fn;return el};
let timer,expanded=false,lastQuery='';
function update(){const active=document.querySelector('.tab.active')?.dataset.tab,q=document.getElementById('search')?.value.trim()||'';if(active!=='books'||q.length<2){panel.hidden=true;return}if(q!==lastQuery){expanded=false;lastQuery=q}panel.hidden=false;panel.replaceChildren();make('h3','Find books beyond your library',panel);const own=bookCatalog().filter(b=>swSearchMatch(q,b.title,b.author,b.seriesName,b.alternateTitles));const matches=[];const seen=new Set();for(const series of BASE.series){for(const x of orderedKnown(series)){if(x.book||x.kind==='upcoming'||!swSearchMatch(q,x.title,series.author,series.name))continue;const key=workKey({title:x.title,author:series.author});if(seen.has(key))continue;seen.add(key);matches.push({series,x})}}
make('p',`${own.length} matching library records · ${matches.length} additional published catalogue matches. Library results below respect your current filters.`,panel);
for(const {series,x} of matches.slice(0,expanded?100:6)){const row=make('div','',panel);row.className='finder-row';const info=make('div','',row);make('strong',x.title,info);make('small',`${series.author||'Author unknown'} · ${series.name}${x.number!=null?' #'+x.number:''} · Not in library`,info);const actions=make('div','',row);actions.className='finder-actions';const key=sl115BookKey(series,x);button('View details',()=>openBookDetails(key),actions);button('Add to library',()=>sl115Add(key),actions)}
if(matches.length>6&&!expanded)button('Show more catalogue matches',()=>{expanded=true;update()},panel);if(matches.length>100&&expanded)make('p','Showing first 100 matches. Refine your search for more.',panel);
const actions=make('div','',panel);actions.className='finder-actions';const link=make('a','Search Goodreads ↗',actions);link.href='https://www.goodreads.com/search?q='+encodeURIComponent(q);link.target='_blank';link.rel='noopener noreferrer';button('Add another book',()=>{openAddBook();document.getElementById('sw8query').value=q;document.getElementById('newBookTitle').value=q},actions);
}
function schedule(){clearTimeout(timer);timer=setTimeout(update,180)}
const old=render;render=function(...args){const result=old.apply(this,args);schedule();return result};document.getElementById('search')?.addEventListener('input',schedule);schedule();
})();
