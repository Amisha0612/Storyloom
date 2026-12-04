(()=>{
const host=document.querySelector('#pdfStage .sw844-pdf-scroll'),canvas=document.getElementById('pdfCanvas');if(!host||!canvas)return;
let pending=null,timer=0,touch=null,gesture=null,lastNative=0;
const ready=()=>pdfDoc&&!canvas.hidden&&!document.getElementById('pdfZoomIn').disabled;
const clamp=x=>Math.max(.1,Math.min(3,x));
function queue(scale){if(!ready()||!Number.isFinite(scale))return;pending={scale:clamp(scale),doc:pdfDoc,page:pdfCurrent,token:pdfRenderToken};clearTimeout(timer);timer=setTimeout(()=>{const p=pending;pending=null;if(!p||!ready()||p.doc!==pdfDoc||p.page!==pdfCurrent||p.token!==pdfRenderToken)return;pdfScale=p.scale;sl1038RefreshPdf();},100);}
function base(){return pending&&pending.doc===pdfDoc&&pending.token===pdfRenderToken?pending.scale:pdfScale;}
host.addEventListener('wheel',e=>{if(!ready()||!e.ctrlKey||e.metaKey)return;e.preventDefault();if(Date.now()-lastNative<250)return;const d=e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?host.clientHeight:1);queue(base()*Math.exp(Math.max(-.4,Math.min(.4,-d*.008))));},{passive:false});
host.addEventListener('gesturestart',e=>{if(!ready())return;e.preventDefault();lastNative=Date.now();gesture={scale:base(),doc:pdfDoc};},{passive:false});
host.addEventListener('gesturechange',e=>{if(!gesture||gesture.doc!==pdfDoc||!ready())return;e.preventDefault();lastNative=Date.now();queue(gesture.scale*e.scale);},{passive:false});
host.addEventListener('gestureend',e=>{if(gesture){e.preventDefault();lastNative=Date.now();gesture=null;}},{passive:false});
const distance=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
host.addEventListener('touchstart',e=>{if(ready()&&e.touches.length===2){touch={distance:distance(e.touches),scale:base(),doc:pdfDoc};if(e.cancelable)e.preventDefault();}else touch=null;},{passive:false});
host.addEventListener('touchmove',e=>{if(!touch||touch.doc!==pdfDoc||e.touches.length!==2||!ready())return;if(e.cancelable)e.preventDefault();if(touch.distance>0&&Date.now()-lastNative>250)queue(touch.scale*distance(e.touches)/touch.distance);},{passive:false});
for(const name of ['touchend','touchcancel'])host.addEventListener(name,()=>{touch=null;});
})();