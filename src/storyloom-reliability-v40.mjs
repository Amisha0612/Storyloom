import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
export function connectionMessage(online){return online?'Connection restored. You can retry online searches.':'You are offline. Saved books remain available on this device. Online searches and sync may be unavailable.'}
export function applyReliability(html){
 const marker='storyloom-reliability-v40';
 if(html.includes('id="'+marker+'"'))return html;
 const replace=(a,b)=>{assert.equal(html.split(a).length,2,'V40 anchor: '+a.slice(0,90));html=html.replace(a,()=>b)};
 replace("r.textContent='Searching Open Library…';","r.setAttribute('aria-live','polite');if(navigator.onLine===false){r.textContent='You are offline. Enter the book details manually or retry when connected.';return}r.textContent='Searching Open Library…';");
 replace("if(token===sw830Request)r.textContent='Search unavailable. Add manually.'","if(token===sw830Request)r.textContent='Search unavailable. Try Search again or enter the book manually.'");
 replace("sl47Status=result.status+(result.ok?'':' · Try again or use Goodreads.')","sl47Status=result.status+(result.ok?'':' · Saved and previously loaded results remain available. Retry online search when ready.')");
 replace("sl47Status='Online search unavailable. Try again or use Goodreads.'","sl47Status='Online search unavailable. Previously loaded results are retained. Retry when ready.'");
 const runtime=function(message){
 let banner,timer;
 function render(online,initial=false){
 if(!banner){banner=document.createElement('div');banner.className='sl40-connection';banner.setAttribute('role','status');banner.setAttribute('aria-live','polite');banner.hidden=true;document.body.append(banner)}
 clearTimeout(timer);if(initial&&online){banner.hidden=true;return}
 banner.textContent=message(online);banner.hidden=false;if(online)timer=setTimeout(()=>{banner.hidden=true},4500);
 }
 window.addEventListener('online',()=>render(true));window.addEventListener('offline',()=>render(false));render(navigator.onLine!==false,true);
 };
 const js='('+runtime.toString()+')('+connectionMessage.toString()+');';
 new Script(js);
 const css='.sl40-connection{position:fixed;z-index:1000;inset:auto 16px 16px auto;max-width:min(400px,calc(100vw - 32px));padding:12px 16px;border:1px solid var(--line);background:var(--paper);color:var(--ink);border-radius:12px;box-shadow:0 4px 20px #0002;font-size:14px;line-height:1.5;pointer-events:none}.sl40-connection[hidden]{display:none!important}@media(max-width:760px){.sl40-connection{inset:auto 12px calc(88px + env(safe-area-inset-bottom)) 12px;max-width:none}}';
 replace('</body>','<style id="'+marker+'">'+css+'</style><script>'+js+'</script></body>');
 return html;
}
if(process.argv[1]&&new URL('file://'+process.argv[1]).pathname===new URL(import.meta.url).pathname){const file='index.html';writeFileSync(file,applyReliability(readFileSync(file,'utf8')))}
