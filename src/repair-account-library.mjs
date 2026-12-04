import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const paths=readdirSync('source/scripts').filter(f=>f.endsWith('.js')).map(f=>'source/scripts/'+f);
const home='source/scripts/089-sl63i-onboarding-script.js',style='source/styles/057-sl63i-onboarding-style.css';
const replace=(s,a,b)=>{assert(s.includes(a),'Missing repair anchor: '+a.slice(0,120));return s.replace(a,b);};
let css=readFileSync(style,'utf8');
css=replace(css,'#readingPage.sl63i-empty>:not(#sl63iHome){display:none!important}','');
css+='\n#slAccountLibraryStatus{grid-column:1/-1;min-width:0;margin:8px 0;padding:12px;border:1px solid var(--line);border-radius:12px;background:var(--paper);color:var(--ink)}#slAccountLibraryStatus[hidden]{display:none!important}#slHomeGlobalSearch{grid-column:1/-1;}\n';
writeFileSync(style,css);
let h=readFileSync(home,'utf8');
h=replace(h,"home.classList.toggle('sl63i-empty',clean);","home.classList.remove('sl63i-empty');");
h=replace(h,"first.hidden=!clean;second.hidden=!empty;","first.hidden=!clean;second.hidden=!empty;");
h += "\n;("+function(){
 const home=document.getElementById('readingPage');if(!home)return;
 const status=document.createElement('section');status.id='slAccountLibraryStatus';status.setAttribute('role','status');status.hidden=true;
 const line=document.createElement('p');line.style.margin='0 0 8px';
 const restore=document.createElement('button');restore.type='button';restore.className='secondary';restore.textContent='Import saved library';restore.onclick=()=>document.getElementById('backupFile')?.click();
 status.append(line,restore);home.prepend(status);
 function paint(){
  const signed=typeof sl997Cloud!=='undefined'&&!!sl997Cloud.key&&!!sl997Cloud.fileAccount;
  home.classList.remove('sl63i-empty');
  const count=typeof bookCatalog==='function'?bookCatalog().length:0;
  status.hidden=!signed;restore.hidden=count>0;
  const next=window.slAccountImportStatus||(count?('Your library · '+count+' books'):'Your account is connected. Import a backup to restore your books.');
  if(line.textContent!==next)line.textContent=next;
  for(const root of [document.getElementById('sl63iHome'),document.getElementById('sl63iLibrary')])if(root){
   for(const node of root.querySelectorAll('[data-sl-cloud-prompt]')){node.hidden=signed;node.style.display=signed?'none':'';}
  }
 }
 window.slAccountImportReport=(msg)=>{window.slAccountImportStatus=msg;paint();const out=document.getElementById('sl997Status');if(out&&msg)out.textContent=msg;};
 let queued=false;function schedule(){if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;try{paint()}catch(e){console.warn('Library status refresh:',e.message);}});}
 new MutationObserver(schedule).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['data-account-state','data-sw844-page']});
 document.addEventListener('change',schedule);document.addEventListener('click',schedule);schedule();
}.toString()+")();\n";
writeFileSync(home,h);
const file=paths.find(f=>readFileSync(f,'utf8').includes("document.getElementById('backupFile').onchange=async"));
let s=readFileSync(file,'utf8');
s=replace(s,"payload.portableCovers=await exportPortableCovers()","payload.portableCovers=label==='pre-restore'?[]:await exportPortableCovers()");
s=replace(s,"let f=e.target.files[0];if(!f||sw954Restoring)return;","let f=e.target.files[0];if(!f||sw954Restoring)return;window.slAccountImportReport?.('Checking your backup…');");
s=replace(s,"e.target.value='';syncMessage('Finish the cloud request before restoring a backup.','error');return","e.target.value='';window.slAccountImportReport?.('Cloud request in progress. Try importing again when it finishes.');syncMessage('Finish the cloud request before restoring a backup.','error');return");
s=replace(s,"if(!confirm(backupPreview(d,incoming)))return;","if(!confirm(backupPreview(d,incoming))){window.slAccountImportReport?.('Import cancelled. Your library is unchanged.');return;}window.slAccountImportReport?.('Saving a safety copy and restoring reading data…');");
s=replace(s,"await restorePortableCovers(d.portableCovers);","await Promise.race([restorePortableCovers(d.portableCovers),new Promise((_,reject)=>setTimeout(()=>reject(Error('Image restore timed out')),4000))]);");
s=replace(s,"try{await slImportCommitCloud();}catch(e)","try{window.slAccountImportReport?.('Reading data restored. Saving to cloud…');await slImportCommitCloud();window.slAccountImportReport?.('Library saved and verified in cloud.');}catch(e)");
s=replace(s,"sl997CloudStatus('Local backup restored. Cloud save failed: '+e.message);","window.slAccountImportReport?.('Local library restored. Cloud save failed: '+e.message);sl997CloudStatus('Local backup restored. Cloud save failed: '+e.message);");
s=replace(s,"alert('Backup import failed: '+(err.message||'The file could not be read.'));","window.slAccountImportReport?.('Backup import failed: '+(err.message||'Unreadable file'));alert('Backup import failed: '+(err.message||'The file could not be read.'));");
writeFileSync(file,s);
const auth=paths.find(f=>readFileSync(f,'utf8').includes('async function slImportCommitCloud()'));let a=readFileSync(auth,'utf8');
const old="if(!slImportEmpty(data)&&!confirm('Your cloud library contains a different copy. Save the imported library as a new cloud revision? The previous cloud revision is retained.'))throw Error('Cloud copy retained. Review before publishing.');";
assert(a.includes(old));
a=replace(a,old,"if(!slImportEmpty(data)&&!confirm('Your cloud library contains a different copy. Save the imported library as a new cloud revision? The previous cloud revision is retained.'))throw Error('Cloud copy retained. Review before publishing.');");
a=replace(a,"if(sl997Cloud.revision===null||!sl997Cloud.last||!sl998Same(local,sl997Cloud.last))throw Error('Upload was not confirmed.');","if(sl997Cloud.revision===null||!sl997Cloud.last||!sl998Same(local,sl997Cloud.last))throw Error(sl997Cloud.message||'Upload was not confirmed.');");
writeFileSync(auth,a);
for(const f of [home,file,auth])execFileSync(process.execPath,['--check',f],{stdio:'inherit'});
execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});
console.log('ACCOUNT_LIBRARY_REPAIR_APPLIED');
