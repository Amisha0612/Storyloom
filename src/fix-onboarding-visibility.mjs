import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const file='source/scripts/089-sl63i-onboarding-script.js';let s=readFileSync(file,'utf8');
const bad="parent.style.setProperty('display',connected?'none':'','important');";
assert(s.includes(bad),'Expected overbroad hide rule not found');
s=s.replace(bad,"/* Never hide an onboarding container. Individual controls are handled below. */");
const anchor='root.append(c,actions)';
assert(s.includes(anchor),'Cloud prompt nodes not found');
s=s.replace(anchor,"c.dataset.slCloudPrompt='1';actions.dataset.slCloudPrompt='1';root.append(c,actions)");
s += "\n;("+function(){
 const roots=['sl63iHome','sl63iLibrary'];
 function refresh(){
  const panel=document.getElementById('sl997CloudPanel');
  const signed=panel?.dataset.accountState==='connected';
  for(const id of roots){
   const root=document.getElementById(id);if(!root)continue;
   root.style.removeProperty('display');
   for(const child of root.querySelectorAll('[data-sl-cloud-prompt]')){child.hidden=!!signed;child.style.display=signed?'none':'';}
   let recovery=root.querySelector('[data-sl-cloud-recovery]');
   if(!recovery){
    recovery=document.createElement('div');recovery.dataset.slCloudRecovery='1';recovery.className='sl63i-actions';
    const b=document.createElement('button');b.type='button';b.className='secondary';b.textContent='Import your saved library';b.onclick=()=>document.getElementById('backupFile')?.click();
    const retry=document.createElement('button');retry.type='button';retry.className='secondary';retry.textContent='Restore from cloud';retry.onclick=()=>{if(typeof sl998Restore==='function')sl998Restore();};
    recovery.append(b,retry);root.append(recovery);
   }
   recovery.hidden=!signed;recovery.style.display=signed?'':'none';
  }
 }
 let pending=false;const observer=new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;refresh();});});observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-account-state']});refresh();
}.toString()+")();\n";
assert(!s.includes(bad),'Unsafe container hide remains');assert(s.includes("c.dataset.slCloudPrompt='1';actions.dataset.slCloudPrompt='1'"));
writeFileSync(file,s);execFileSync(process.execPath,['--check',file],{stdio:'inherit'});execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});console.log('ONBOARDING_VISIBILITY_GUARDS_PASSED');
