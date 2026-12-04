import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const paths=readdirSync('source/scripts').filter(f=>f.endsWith('.js')).map(f=>'source/scripts/'+f);
const home=paths.find(f=>f.includes('sl63i-onboarding-script'));let h=readFileSync(home,'utf8');
const start=h.indexOf('const openCloud=(id)=>');if(start<0)throw Error('Home cloud links not found');
console.log('ENTRY_SOURCE '+h.slice(start,start+1000).replace(/\n/g,' '));
const auth=paths.find(f=>readFileSync(f,'utf8').includes('function sl42Mount()'));let a=readFileSync(auth,'utf8');
for(const needle of ["$('sl42Toggle')","function sl42Mount()","function sl43Refresh()","function sl998Restore()","async function sl42Finish"]){const i=a.indexOf(needle);if(i>=0)console.log('ENTRY_TRACE '+needle+' '+a.slice(i,i+850).replace(/\n/g,' '));}
const imp=paths.find(f=>readFileSync(f,'utf8').includes("document.getElementById('backupFile').onchange=async"));
const z=readFileSync(imp,'utf8');let j=z.indexOf("document.getElementById('backupFile').onchange=async");for(let k=0;k<14000;k+=600)console.log('IMPORT_BODY '+k+' '+z.slice(j+k,j+k+600).replace(/\n/g,' '));
h += "\n;("+function(){
 const home=document.getElementById('readingPage');if(!home)return;
 let dialog=null,original=null,placeholder=null,observer=null;
 function close(){if(observer)observer.disconnect();observer=null;if(original&&placeholder?.parentNode)placeholder.replaceWith(original);if(dialog){dialog.close();dialog.remove();}dialog=null;original=null;placeholder=null;}
 function open(signup){
  if(dialog)return;
  const panel=document.getElementById('sl997CloudPanel'),identity=document.getElementById('sl42Identity');if(!panel||!identity){return false;}
  if(panel.dataset.accountState==='connected')return false;
  original=identity;placeholder=document.createComment('account form');identity.before(placeholder);
  dialog=document.createElement('dialog');dialog.setAttribute('aria-label',signup?'Create an account':'Sign in to Storyloom');
  dialog.style.cssText='width:min(94vw,480px);max-height:90dvh;overflow:auto;padding:20px;border:1px solid var(--line,#aaa);border-radius:18px;background:var(--card,#fff);color:var(--ink,#222)';
  const closeButton=document.createElement('button');closeButton.type='button';closeButton.textContent='Back to Home';closeButton.className='secondary';closeButton.onclick=close;
  const body=document.createElement('div');body.append(identity);dialog.append(closeButton,body);document.body.append(dialog);
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  identity.hidden=false;
  const toggle=document.getElementById('sl42Toggle');if(toggle&&((panel.dataset.sl44Mode==='signup')!==signup))toggle.click();
  dialog.showModal();
  observer=new MutationObserver(()=>{if(panel.dataset.accountState==='connected')close();});observer.observe(panel,{attributes:true,attributeFilter:['data-account-state']});
  return true;
 }
 home.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const label=b.querySelector('strong')?.textContent.trim()||b.textContent.trim();if(label!=='Sign in to Cloud'&&label!=='Create an account')return;if(open(label==='Create an account')){e.preventDefault();e.stopImmediatePropagation();}},true);
}.toString()+")();\n";
writeFileSync(home,h);execFileSync(process.execPath,['--check',home],{stdio:'inherit'});execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});
