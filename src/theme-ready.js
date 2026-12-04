(()=>{'use strict';
const doc=document,root=doc.documentElement,body=doc.body;
let pending=false,last='';
function save(){
 pending=false;
 try{
 const id=localStorage.getItem('sw8.active')||'';
 if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id))return;
 const prefix='sw8.'+id+'.',dark=body.classList.contains('sw54-dark'),palette=localStorage.getItem(prefix+'shelfwise.ui.palette')||'';
 const css=getComputedStyle(body),bg=css.getPropertyValue('--bg').trim()||css.backgroundColor;
 const background=bg&&bg!=='transparent'&&bg!=='rgba(0, 0, 0, 0)'?bg:(dark?'#171421':'#fbf8f2');
 let mode='',start=null,end=null;
 // Appearance Studio has a profile-scoped preference record. Read only appearance-related keys.
 for(let i=0;i<localStorage.length;i++){
  const k=localStorage.key(i)||'';
  if(!k.startsWith(prefix)||!/(?:appearance|studio|theme)/i.test(k)||k.endsWith('bootstrap.v1'))continue;
  const value=localStorage.getItem(k)||'';
  if(!value.startsWith('{')||value.length>24000)continue;
  try{const p=JSON.parse(value);if(p&&['light','dark','system','schedule'].includes(p.mode)){mode=p.mode;start=Number.isInteger(p.start)?p.start:null;end=Number.isInteger(p.end)?p.end:null;break;}}catch{}
 }
 const data=JSON.stringify({dark,palette,background,mode,start,end});
 if(data!==last){localStorage.setItem(prefix+'storyloom.appearance.bootstrap.v1',data);last=data;}
 }catch{}
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(save);}}
function ready(){requestAnimationFrame(()=>{save();window.slThemeBoot?.reveal();new MutationObserver(schedule).observe(body,{attributes:true,attributeFilter:['class','style','data-sw37-theme','data-sl105-theme','data-sl105-mode']});new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['style','class','data-theme']});matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change',schedule);document.addEventListener('change',schedule);document.addEventListener('visibilitychange',()=>{if(!doc.hidden)schedule();});});}
if(doc.readyState==='loading')doc.addEventListener('DOMContentLoaded',ready,{once:true});else ready();
})();