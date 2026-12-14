function atlasHideLegacyTabs(doc){
 const selector='.sw7-sub button[data-series-view]';
 for(const b of doc.querySelectorAll(selector)){
  if(!['series','complete','missing'].includes(b.dataset.seriesView))continue;
  if(!b.hidden)b.hidden=true;
  if(b.style.getPropertyValue('display')!=='none'||b.style.getPropertyPriority('display')!=='important')b.style.setProperty('display','none','important');
  if(b.getAttribute('aria-hidden')!=='true')b.setAttribute('aria-hidden','true');
 }
}
function atlasWatchLegacyTabs(){
 const selector='.sw7-sub button[data-series-view]';const sync=()=>atlasHideLegacyTabs(document);sync();
 const observer=new MutationObserver(records=>{if(records.some(r=>r.type==='attributes'?r.target.matches?.(selector):[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches?.('.sw7-sub,'+selector)||n.closest?.('.sw7-sub')||n.querySelector?.('.sw7-sub,'+selector)))))sync()});
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['style','hidden','data-series-view','aria-hidden']});
}
if(document.body)atlasWatchLegacyTabs();else document.addEventListener("DOMContentLoaded",atlasWatchLegacyTabs,{once:true});