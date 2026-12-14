(()=>{'use strict';
// Same-document history only. No change to profile data, saved library or reading progress.
const $=id=>document.getElementById(id),phone=matchMedia('(max-width:760px), (pointer:coarse) and (max-width:1000px) and (max-height:500px)');
if(!window.history?.pushState||!window.sw878Navigate)return;
const key='sl61uRoute',session=Math.random().toString(36).slice(2),scrolls=new Map();let sequence=0,current=null,restoring=false,enabled=false,pending=false;
const route=()=>({page:document.body.dataset.sw844Page||'reading',authors:document.body.dataset.sw844Page==='books'&&!!$('sl59Authors')&&!$('sl59Authors').hidden});
const same=(a,b)=>!!a&&!!b&&a.page===b.page&&a.authors===b.authors;
const state=(r,id)=>({...(history.state&&typeof history.state==='object'?history.state:{}),[key]:{...r,id,session}});
const remember=()=>{if(enabled&&current&&!restoring){scrolls.set(current.id,Math.max(0,window.scrollY||0));if(scrolls.size>200)scrolls.delete(scrolls.keys().next().value)}};
const initialise=()=>{if(enabled||!phone.matches)return;try{const r=route();current={...r,id:++sequence,session};history.replaceState(state(r,current.id),'');enabled=true;scrolls.set(current.id,window.scrollY||0)}catch{enabled=false}};
// Store position on actual scroll, not after a destination has reset it to zero.
window.addEventListener('scroll',()=>{if(same(route(),current))remember()},{passive:true});
const sync=()=>{pending=false;if(restoring)return;initialise();if(!enabled)return;const r=route();if(same(r,current))return;try{current={...r,id:++sequence,session};history.pushState(state(r,current.id),'');scrolls.set(current.id,0)}catch{enabled=false}};
const schedule=()=>{if(!pending){pending=true;queueMicrotask(sync)}};
new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['data-sw844-page']});if($('sl59Authors'))new MutationObserver(schedule).observe($('sl59Authors'),{attributes:true,attributeFilter:['hidden']});
// A hardware/browser Back must not abandon a form or close a live PDF implicitly.
function activeOverlay(){return [...document.querySelectorAll('dialog[open],#trackerBackdrop,#bookDetailsBackdrop,#backdrop,#insightDetailBackdrop,#relationshipGraphBackdrop')].filter(n=>!n.hidden&&getComputedStyle(n).display!=='none'&&n.getClientRects().length).sort((a,b)=>Number(a.matches('dialog[open]'))-Number(b.matches('dialog[open]'))||(Number(getComputedStyle(a).zIndex)||0)-(Number(getComputedStyle(b).zIndex)||0)).at(-1)}
window.addEventListener('popstate',e=>{const dest=e.state?.[key];if(e.state?.slDetail||document.querySelector('#bookDetailsBackdrop.sl-detail-screen[style*="flex"],#backdrop.sl-detail-screen[style*="flex"]'))return;if(!enabled||dest?.session!==session||!current)return;if(dest.id===current.id&&same(dest,route()))return;const backward=dest.id<current.id,overlay=backward&&phone.matches?activeOverlay():null;if(overlay){try{history.pushState(state(current,current.id),'')}catch{}if(overlay.id==='trackerBackdrop'){closeTracker();return}if(overlay.id==='bookDetailsBackdrop'){closeBookDetails();return}if(overlay.id==='backdrop'){$('close')?.click();return}if(overlay.id==='insightDetailBackdrop'||overlay.id==='relationshipGraphBackdrop'){overlay.querySelector('.modalclose, .modalhead button, button')?.click();return}if(overlay.matches('dialog[open]')){if(typeof overlay.requestClose==='function')overlay.requestClose();else{const cancel=new Event('cancel',{cancelable:true});if(overlay.dispatchEvent(cancel))overlay.close()}}return}
 if(backward&&phone.matches&&typeof sw844PdfFullscreen==='function'&&sw844PdfFullscreen()){try{history.pushState(state(current,current.id),'')}catch{}sw844ExitPdf();return}
 restoring=true;current=dest;const y=scrolls.get(dest.id)||0;try{if(dest.authors&&dest.page==='books'&&window.sl59OpenAuthors)window.sl59OpenAuthors();else window.sw878Navigate(dest.page)}finally{requestAnimationFrame(()=>{window.scrollTo({top:y,behavior:'instant'});restoring=false;})}});
phone.addEventListener('change',()=>{initialise();schedule()});initialise();
})();