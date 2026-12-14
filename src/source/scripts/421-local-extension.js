(function installDockQuality(win=window){
 const doc=win.document;
 let dock=null,observer=null;
 function measure(){if(!dock?.isConnected)return;const r=dock.getBoundingClientRect();const visible=win.matchMedia('(max-width:760px)').matches&&r.width>0&&r.height>0&&win.getComputedStyle(dock).position==='fixed';if(visible)doc.documentElement.style.setProperty('--sl-dock-clearance',Math.ceil(r.height+12)+'px');else doc.documentElement.style.removeProperty('--sl-dock-clearance');}
 function start(){dock=doc.getElementById('sl40Dock');if(!dock)return;measure();if(typeof win.ResizeObserver==='function'){observer=new win.ResizeObserver(measure);observer.observe(dock);}win.addEventListener('resize',measure,{passive:true});
 doc.addEventListener('focusin',e=>{const target=e.target;if(!target?.getBoundingClientRect||!dock?.isConnected||dock.contains(target)||target.closest('dialog,[role="dialog"]')||!win.matchMedia('(max-width:760px)').matches)return;
 win.requestAnimationFrame(()=>{if(doc.activeElement!==target||!target.isConnected)return;const r=target.getBoundingClientRect(),d=dock.getBoundingClientRect();if(!r.width||!r.height||!d.width||!d.height||win.getComputedStyle(dock).position!=='fixed')return;if(r.bottom>d.top-4&&r.top<d.bottom&&r.right>d.left&&r.left<d.right)target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});});});
 }
 if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();