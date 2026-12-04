/* Apply the active reading profile's appearance before the first visible content. */
(function(){
'use strict';
const doc=document,root=doc.documentElement;
function readEarlyAppearance(store,matchDark,hour){
 let id='',dark=!!matchDark,palette='',cached=null,mode='';
 try{
  id=store.getItem('sw8.active')||'';
  if(!/^[a-zA-Z0-9_-]{1,100}$/.test(id))return {id:'',dark,palette:'',background:dark?'#171421':'#fbf8f2'};
  const prefix='sw8.'+id+'.',flag=store.getItem(prefix+'shelfwise.ui.theme');
  if(flag==='1'||flag==='0')dark=flag==='1';
  const raw=store.getItem(prefix+'shelfwise.ui.palette')||'';
  if(/^[a-zA-Z0-9_-]{1,40}$/.test(raw))palette=raw;
  try{cached=JSON.parse(store.getItem(prefix+'storyloom.appearance.bootstrap.v1')||'null');}catch{}
  if(cached&&['light','dark','system','schedule'].includes(cached.mode)){
   mode=cached.mode;
   if(mode==='system')dark=!!matchDark;
   else if(mode==='schedule'&&Number.isInteger(cached.start)&&Number.isInteger(cached.end)&&cached.start>=0&&cached.start<=23&&cached.end>=0&&cached.end<=23)dark=cached.start===cached.end|| (cached.start>cached.end?hour>=cached.start||hour<cached.end:hour>=cached.start&&hour<cached.end);
   else if(mode==='light'||mode==='dark')dark=mode==='dark';
  }
 }catch{}
 const fallback=dark?'#171421':'#fbf8f2';
 const color=cached&&cached.dark===dark&&cached.palette===palette?cached.background:'';
 const safe=typeof color==='string'&&(/^(#[a-f0-9]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0(?:\.\d+)?|1(?:\.0+)?))?\s*\))$/i.test(color));
 return {id,dark,palette,mode,background:safe?color:fallback};
}
let initial;
try{initial=readEarlyAppearance(window.localStorage,matchMedia('(prefers-color-scheme: dark)').matches,new Date().getHours());}catch{initial={dark:false,palette:'',background:'#fbf8f2'};}
root.style.setProperty('--sl-boot-background',initial.background);
root.style.setProperty('--sl-boot-ink',initial.dark?'#f5eff9':'#372e3e');
root.dataset.slBootDark=initial.dark?'1':'0';
root.classList.add('sl-theme-boot');
let finished=false;
function reveal(){if(finished)return;finished=true;root.classList.remove('sl-theme-boot');root.style.removeProperty('--sl-boot-background');root.style.removeProperty('--sl-boot-ink');delete root.dataset.slBootDark;}
window.slThemeBoot={initial,reveal,readEarlyAppearance};
// A bounded fail-open guard prevents a startup error from hiding the app.
setTimeout(reveal,3200);
})();