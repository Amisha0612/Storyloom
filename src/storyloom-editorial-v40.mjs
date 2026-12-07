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
 const runtime=function(){
 const D=document,main=D.querySelector('main');if(!main)return;
 main.classList.add('sl40-editorial');
 const discover=D.getElementById('discoverPage');const trimDiscover=()=>{if(!discover)return;for(const a of discover.querySelectorAll('.discover-jumps a[href="#slStoryloomCollections"],.discover-jumps a[href="#slPublicDiscovery"]'))a.remove();const hub=discover.querySelector('#slStoryloomCollections');if(hub&&typeof window.slMountCollections==='function')hub.remove();};
 if(discover){trimDiscover();new MutationObserver(trimDiscover).observe(discover,{childList:true,subtree:true});}

 const roots=['bookGrid','standaloneGrid'];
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
