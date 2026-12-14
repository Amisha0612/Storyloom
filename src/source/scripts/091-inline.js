sl63uRecoveryStartup();
/* Storyloom event-driven motion v2 */
;(()=>{'use strict';
if(typeof window==='undefined'||!document.body||typeof MutationObserver!=='function'||typeof matchMedia!=='function')return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const active=new Set();
let route=document.body.dataset.sw844Page||'',routeFrame=0,searchFrame=0;
const stop=()=>{for(const a of active)a.cancel();active.clear();};
const visible=el=>!!el&&el.isConnected&&el.getClientRects().length>0&&!el.closest('[hidden],[aria-hidden="true"]');
const reveal=(el,delay=0,distance=4)=>{if(reduce.matches||!visible(el)||typeof el.animate!=='function')return;const a=el.animate([{opacity:.78,translate:'0 '+distance+'px'},{opacity:1,translate:'0 0'}],{duration:220,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'none'});active.add(a);a.onfinish=a.oncancel=()=>active.delete(a);};
const pageIds={reading:'readingPage',home:'readingPage',books:'booksPage',library:'booksPage',series:'seriesPage',discover:'discoverPage',settings:'settingsPage',insights:'insightsPage'};
const pageChange=()=>{const next=document.body.dataset.sw844Page||'';if(next===route)return;route=next;stop();cancelAnimationFrame(routeFrame);routeFrame=requestAnimationFrame(()=>{if(reduce.matches||/pdf/i.test(route))return;const page=document.getElementById(pageIds[route]||route+'Page');if(!visible(page))return;const heading=page.querySelector('h1,h2,.page-title');reveal(heading,0,5);});};
// Existing sw883Transition now owns page motion; avoid double animation.
const search=null; // unified actual-results observer below
if(search){let last='';new MutationObserver(()=>{cancelAnimationFrame(searchFrame);searchFrame=requestAnimationFrame(()=>{if(reduce.matches||!visible(search))return;const nodes=Array.from(search.children).filter(visible).slice(0,4);const signature=nodes.map(x=>x.textContent?.slice(0,180)).join('|');if(!signature||signature===last)return;last=signature;nodes.forEach((x,i)=>reveal(x,i*24,3));});}).observe(search,{childList:true});}
reduce.addEventListener?.('change',()=>{if(reduce.matches){stop();cancelAnimationFrame(routeFrame);cancelAnimationFrame(searchFrame);}});
})();

/* Storyloom persistent session and compact sync */
;(()=>{'use strict';
if(typeof window==='undefined'||!document.body)return;
const $=id=>document.getElementById(id);
// Only attempt restoration of an existing, still-bound, remembered session. Never synthesize credentials.
let initial=null,profile=null;try{initial=sl63hRemembered();profile=swProfile.id;}catch{}
if(initial&&initial.account===sl63hBoundAccount()&&!swProfile.demo){
 let attempts=0;
 const resume=()=>{if(swProfile.id!==profile||swProfile.demo||sl997Cloud.key||!sl63hRemembered()||sl63hBoundAccount()!==initial.account)return;
 if(sl997Cloud.busy||(typeof sl42Pending!=='undefined'&&sl42Pending)){if(++attempts<12)setTimeout(resume,500);return;}
 if(sl63hRemembered().token!==initial.token)return;
 if(!$('sl997CloudPanel')||!$('sl997Connect')){if(++attempts<12)setTimeout(resume,500);return;}
 Promise.resolve().then(()=>sl997Connect()).catch(()=>{});
 };
 setTimeout(resume,1800);
}
// A concise, honest home status. Full diagnostic text remains accessible under Account settings.
const host=$('slAccountLibraryStatus');
if(host){
 const message=host.querySelector('.slSyncMessage');if(message){
 const compact=document.createElement('span');compact.className='slHomeSyncCompact';
 message.after(compact);let last='';
 const refresh=()=>{const original=message.textContent.trim();const review=/different copies|differences:|review your library|cloud differs/i.test(original);
 const next=review?'Library sync needs review':original;
 if(next!==last){compact.textContent=next;last=next;}
 message.classList.toggle('slHomeSyncDetail',review);compact.hidden=!review;
 if(review)compact.title=original;else compact.removeAttribute('title');
 };
 new MutationObserver(refresh).observe(message,{childList:true,subtree:true,characterData:true});refresh();
 }
}
})();

/* Storyloom actual-component result motion v3 */
;(()=>{'use strict';
if(typeof window==='undefined'||!document.body||typeof MutationObserver!=='function')return;
const reduce=matchMedia('(prefers-reduced-motion: reduce)'),watched=new WeakSet(),frames=new Map();
function attach(root){if(!root||watched.has(root))return;watched.add(root);
 const observer=new MutationObserver(records=>{if(reduce.matches||!root.isConnected||!root.getClientRects().length)return;
  const added=records.flatMap(r=>Array.from(r.addedNodes)).filter(n=>n.nodeType===1);
  if(!added.length)return;
  cancelAnimationFrame(frames.get(root));frames.set(root,requestAnimationFrame(()=>{frames.delete(root);if(reduce.matches||!root.isConnected||!root.getClientRects().length)return;
   const candidates=added.flatMap(n=>n.matches('.tile,.bookmini,button,.sl61s-author-result')?[n]:Array.from(n.querySelectorAll('.tile,.bookmini,button,.sl61s-author-result'))).filter(n=>n.isConnected&&n.getClientRects().length);
   [...new Set(candidates)].slice(0,5).forEach((n,i)=>{n.style.setProperty('--sl-result-delay',i*24+'ms');n.classList.add('slMotionResult');n.addEventListener('animationend',()=>{n.classList.remove('slMotionResult');n.style.removeProperty('--sl-result-delay')},{once:true});});
  }));
 });observer.observe(root,{childList:true,subtree:false});
}
const bind=()=>['sw878Results','slumpResult','sw8results','sw54Results'].forEach(id=>attach(document.getElementById(id)));
bind();document.addEventListener('click',()=>requestAnimationFrame(bind),{passive:true});
reduce.addEventListener?.('change',()=>{if(reduce.matches){for(const f of frames.values())cancelAnimationFrame(f);frames.clear();document.querySelectorAll('.slMotionResult').forEach(n=>{n.classList.remove('slMotionResult');n.style.removeProperty('--sl-result-delay')});}});
})();


;(()=>{if(typeof window==='undefined'||typeof document==='undefined'||typeof MutationObserver==='undefined'||typeof NodeFilter==='undefined'||window.slInlineReadingNotes)return;window.slInlineReadingNotes=true;
const marker=/\s*Reading note:\s*([^\n]+?)\s*$/i;
const ignored='script,style,textarea,input,select,option,button,a,[contenteditable="true"],strong.sl-inline-reading-note';
function format(n){if(n.nodeType!==3||!n.parentElement||n.parentElement.closest(ignored))return;const text=n.nodeValue||'',m=marker.exec(text);if(!m||!m[1]||m[1].length>600||!/[.!?]$/.test(m[1]))return;const tail=m[1].trim();if(!/^(?:Book \d|Part of|Can be read|With a |No cliffhanger|Contains a cliffhanger)/i.test(tail))return;const before=text.slice(0,m.index),frag=document.createDocumentFragment();if(before){frag.append(document.createTextNode(before.trimEnd()),document.createElement('br'),document.createElement('br'));}const strong=document.createElement('strong');strong.className='sl-inline-reading-note';strong.textContent=tail;frag.append(strong);n.replaceWith(frag);}
function scan(node){if(node.nodeType===3){format(node);return;}if(node.nodeType!==1||node.closest(ignored)||!String(node.textContent||'').includes('Reading note:'))return;const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);const found=[];for(let t=walker.nextNode();t;t=walker.nextNode())if(t.nodeValue.includes('Reading note:'))found.push(t);found.forEach(format);}
function start(){if(!document.body)return;scan(document.body);new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')format(r.target);else for(const n of r.addedNodes)scan(n);}}).observe(document.body,{subtree:true,childList:true,characterData:true});}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();

