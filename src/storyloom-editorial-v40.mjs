import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
export const surfaces=['readingPage','booksPage','standalonePage','seriesPage','completePage','missingPage','discoverPage','insightsPage','pdfReaderPage','sw7Extra','sl59Authors','bookDetailsBackdrop','backdrop','sw878Dialog'];
export function applyEditorial(html,css){
 if(html.includes('id="storyloom-editorial-v40"'))return html;
 for(const id of surfaces.filter(x=>!['sw7Extra','sl59Authors','sw878Dialog'].includes(x)))assert(html.includes('id="'+id+'"'),'Missing surface '+id);
 assert.equal(html.split('</body>').length,2);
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
