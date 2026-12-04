import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const paths=readdirSync('source/scripts').filter(f=>f.endsWith('.js')).map(f=>'source/scripts/'+f);
const file=paths.find(f=>readFileSync(f,'utf8').includes("document.getElementById('backupFile').onchange=async"));let s=readFileSync(file,'utf8');
const anchor="alert('Backup restored successfully.'+imageWarning);location.reload();";
if(!s.includes(anchor))throw Error('Import completion not found');
s=s.replace(anchor,"sw954Restoring=false;unlock();unlock=()=>{};if(typeof sl997Cloud!=='undefined'&&sl997Cloud.key){try{await slImportCommitCloud();}catch(e){sl997CloudStatus('Local backup restored. Cloud save failed: '+e.message);alert('Your library is saved on this device, but cloud upload did not finish. '+e.message);return;}alert('Backup restored successfully.'+imageWarning);return;}alert('Backup restored successfully.'+imageWarning);location.reload();");
writeFileSync(file,s);
const auth=paths.find(f=>readFileSync(f,'utf8').includes('async function sl998Restore()'));let a=readFileSync(auth,'utf8');
a += "\n"+function slImportCommitCloudSource(){}.toString()+"\n";
a += `async function slImportCommitCloud(){
 if(!sl997Cloud.key||!sl997Cloud.fileAccount||sl997Cloud.fileAccount!==sl63hBoundAccount())throw Error('Account connection changed.');
 if(sl997Cloud.busy)throw Error('Another cloud operation is running.');
 const account=sl997Cloud.fileAccount,profile=swProfile.id;
 const local=sl997Snapshot(),remote=await sl997Api();
 if(swProfile.id!==profile||sl997Cloud.fileAccount!==account)throw Error('Account changed.');
 if(remote.revision){
  const plain=await sl997Decrypt(remote);const data=JSON.parse(plain);validateShelfwiseBackup(data);
  if(data.demoProfile)throw Error('Invalid demo snapshot.');
  if(sl998Same(plain,local)){sl997Cloud.revision=remote.revision;sl997Cloud.last=local;sl997CloudStatus('Library synchronized.');if(!sl997Cloud.timer)sl997Auto();return;}
  if(!slImportEmpty(data)&&!confirm('Your cloud library contains a different copy. Save the imported library as a new cloud revision? The previous cloud revision is retained.'))throw Error('Cloud copy retained. Review before publishing.');
  if(slImportEmpty(JSON.parse(local))&&!slImportEmpty(data))throw Error('Empty library cannot replace a populated cloud library.');
 }
 sl997Cloud.revision=remote.revision||0;sl997Cloud.last=null;
 await sl997Push(false);
 if(sl997Cloud.revision===null||!sl997Cloud.last||!sl998Same(local,sl997Cloud.last))throw Error('Upload was not confirmed.');
 const check=await sl997Api();
 if(check.revision!==sl997Cloud.revision||!sl998Same(await sl997Decrypt(check),local))throw Error('Cloud readback verification failed.');
 sl997CloudStatus('Library saved and verified in cloud.');if(!sl997Cloud.timer)sl997Auto();sl43Refresh();
}
function slImportEmpty(d){
 if(!d||d.demoProfile||!d.trackerData)return false;
 const t=d.trackerData;
 const empty=v=>v==null||Array.isArray(v)&&v.length===0||typeof v==='object'&&Object.keys(v).length===0;
 const allowed=new Set(['goal','libraryBase','books','sessions','rereadDates','customBooks','syncedBooks','goodreadsUserId']);
 if(!Object.keys(t).every(k=>allowed.has(k)||empty(t[k])))return false;
 return ['books','sessions','rereadDates','customBooks','syncedBooks'].every(k=>empty(t[k]))&&[d.base,t.libraryBase].every(b=>!b||Object.entries(b).every(([k,v])=>empty(v)))&&empty(d.overrides);
}
`;
writeFileSync(auth,a);execFileSync(process.execPath,['--check',file],{stdio:'inherit'});execFileSync(process.execPath,['--check',auth],{stdio:'inherit'});execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});console.log('IMPORT_CLOUD_COMMIT_READY');
