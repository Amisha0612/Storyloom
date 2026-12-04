function slAutoMergeReading(local,remote,baseline=null){
 const M=Symbol('missing'),conflicts=[],object=x=>x!==M&&x!==null&&typeof x==='object'&&!Array.isArray(x),equal=(a,b)=>a===M||b===M?a===b:sl998Equal(a,b),get=(x,k)=>object(x)&&Object.hasOwn(x,k)?x[k]:M,keys=(...xs)=>[...new Set(xs.filter(object).flatMap(x=>Object.keys(x)))].filter(k=>!['__proto__','constructor','prototype'].includes(k)),clone=x=>JSON.parse(JSON.stringify(x)),stamp=x=>typeof x?.updatedAt==='string'&&/^\d{4}-\d\d-\d\dT/.test(x.updatedAt)&&Number.isFinite(Date.parse(x.updatedAt))?Date.parse(x.updatedAt):null;
 const history=new Set(['rereadDates','readCountHistory','confirmedRereadYears']),derived=new Set(['coverCache','bookDetailCache','uiPreferences','portableCovers']);
 if(!local||!remote||local.demoProfile||remote.demoProfile||!object(local.trackerData)||!object(remote.trackerData)||!object(local.base)||!object(remote.base))return{merged:null,conflicts:['library']};
 const normalize=v=>{const x=slDeviceContentSnapshot(v);for(const k of derived)delete x[k];return x;};
 const l=normalize(local),r=normalize(remote),b=baseline&&!baseline.demoProfile?normalize(baseline):null;
 const outside=x=>{let v=clone(x);for(const k of ['books',...history])delete v.trackerData[k];return v;};
 if(!b&&!slDeviceReadingContentEqual(outside(l),outside(r)))return {merged:null,conflicts:['library structure or other settings']};
 function walk(a,x,y,p){
  if(equal(x,y))return x;
  if(b&&equal(x,a))return y;
  if(b&&equal(y,a))return x;
  if(p.length===3&&p[0]==='trackerData'&&history.has(p[1])){
   const kind=p[1];
   if(kind==='readCountHistory'&&[x,y].every(v=>v===M||Number.isSafeInteger(v)&&v>=0))return Math.max(x===M?0:x,y===M?0:y);
   const valid=v=>v===M||Array.isArray(v)&&v.every(n=>kind==='rereadDates'?typeof n==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(n)&&Number.isFinite(Date.parse(n+'T12:00:00Z')):/^\d{4}$/.test(String(n)));
   if(kind!=='readCountHistory'&&valid(x)&&valid(y)){
    const xx=x===M?[]:x,yy=y===M?[]:y,old=new Set(Array.isArray(a)?a.map(String):[]),xs=new Set(xx.map(String)),ys=new Set(yy.map(String));
    return [...new Set([...xx,...yy].map(String))].filter(v=>!b||!old.has(v)||xs.has(v)&&ys.has(v)).sort();
   }
  }
  if(p.length===3&&p[0]==='trackerData'&&p[1]==='books'&&object(x)&&object(y)){
   const xt=stamp(x),yt=stamp(y),newer=xt!==null&&yt!==null&&xt!==yt?(xt>yt?x:y):null,out=Object.create(null);
   for(const k of keys(a,x,y)){const av=get(a,k),lv=get(x,k),rv=get(y,k);let v;
    if(equal(lv,rv))v=lv;
    else if(b&&equal(lv,av))v=rv;
    else if(b&&equal(rv,av))v=lv;
    else if(!b&&(lv===M||rv===M))v=lv===M?rv:lv;
    else if(k==='readCount'&&[lv,rv].every(n=>Number.isSafeInteger(n)&&n>=0))v=Math.max(lv,rv);
    else if(newer&&/^(shelf|localShelfRemoved|rating|myRating|personalRating|progress|progressPages|currentPage|pagesRead|page|percent|percentRead|dateRead|dateStarted|startedAt|finishedAt|dateFinished|status|started|finished|lastPage|lastReadAt|updatedAt|dateAdded|pages|readDate|startDate|endDate|readStatus|completedAt|readingProgress|readingPage|readPages|lastPageRead|pageNumber|percentComplete|completed|finishDate|startedDate)$/.test(k))v=get(newer,k);
    else{conflicts.push(p.concat(k).join('.'));v=lv;}
    if(v!==M)out[k]=v;
   }return out;
  }
  if((object(x)&&object(y))||p.length===2&&p[0]==='trackerData'&&history.has(p[1])&&(object(x)||x===M)&&(object(y)||y===M)){
   if(b&&a!==M&&!object(a)){conflicts.push(p.join('.'));return x;}
   const out=Object.create(null);for(const k of keys(a,x,y)){const v=walk(get(a,k),get(x,k),get(y,k),p.concat(k));if(v!==M)out[k]=v;}return out;
  }
  if(!b&&(x===M||y===M)&&p[0]==='trackerData'&&['books',...history].includes(p[1]))return x===M?y:x;
  // Merge disjoint session additions with a trusted baseline; edits/deletions are resolved only by common history.
  if(b&&p.join('.')==='trackerData.sessions'&&[a,x,y].every(Array.isArray)&&[a,x,y].every(z=>z.every(v=>object(v)&&typeof v.id==='string'&&v.id)&&new Set(z.map(v=>v.id)).size===z.length)){
   const maps=[a,x,y].map(z=>Object.fromEntries(z.map(v=>[v.id,v]))),out=[];
   for(const id of keys(...maps)){const av=get(maps[0],id),lv=get(maps[1],id),rv=get(maps[2],id);let v;if(equal(lv,rv))v=lv;else if(equal(lv,av))v=rv;else if(equal(rv,av))v=lv;else{conflicts.push('trackerData.sessions.'+id);continue;}if(v!==M)out.push(v);}return out;
  }
  conflicts.push(p.join('.')||'snapshot');return x;
 }
 const merged=walk(b||M,l,r,[]);
 if(conflicts.length)return{merged:null,conflicts};
 // Cache and visual preferences are device-local, not conflict-resolution inputs.
 for(const k of derived)if(Object.hasOwn(local,k))merged[k]=clone(local[k]);
 merged.version=local.version||'10.38';merged.exportedAt=new Date().toISOString();
 return {merged,conflicts:[]};
}
const slAutoRestoreContexts=new WeakSet();
async function slAutoBaselineDB(){return new Promise((resolve,reject)=>{const q=indexedDB.open('storyloom-verified-sync-baselines',1);q.onupgradeneeded=()=>q.result.createObjectStore('baselines');q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);q.onblocked=()=>reject(Error('Baseline storage blocked'));});}
function slAutoBaselineKey(){return swProfile.id+':'+sl997Cloud.fileAccount;}
async function slAutoLoadBaseline(){let db;try{const key=slAutoBaselineKey(),account=sl997Cloud.fileAccount,cryptoKey=sl997Cloud.key;db=await slAutoBaselineDB();const row=await new Promise((resolve,reject)=>{const q=db.transaction('baselines','readonly').objectStore('baselines').get(key);q.onsuccess=()=>resolve(q.result);q.onerror=()=>reject(q.error);});if(!row||account!==sl997Cloud.fileAccount||cryptoKey!==sl997Cloud.key||key!==slAutoBaselineKey())return null;const plain=await sl997Decrypt(row),data=JSON.parse(plain);if(data.demoProfile)return null;validateShelfwiseBackup(data);return data;}catch{return null;}finally{db?.close();}}
async function slAutoSaveBaseline(plain){let db;try{if(!plain||!sl997Cloud.key||!sl997Cloud.fileAccount||swProfile.demo)return;const key=slAutoBaselineKey(),cryptoKey=sl997Cloud.key;const enc=await sl997Encrypt(plain);if(key!==slAutoBaselineKey()||cryptoKey!==sl997Cloud.key)return;db=await slAutoBaselineDB();if(key!==slAutoBaselineKey()||cryptoKey!==sl997Cloud.key)return;await new Promise((resolve,reject)=>{const tx=db.transaction('baselines','readwrite');tx.objectStore('baselines').put(enc,key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}catch{}finally{db?.close();}}
async function slAutoApplyMerge(local,remote,merged,guard){
 guard();if(!sl998Same(local,sl997Snapshot()))throw Error('Library changed during sync; automatic retry will preserve your changes.');
 const input=document.getElementById('backupFile');if(!input||typeof input.onchange!=='function')throw Error('Library restore handler unavailable.');
 const plain=JSON.stringify(merged),context={account:sl997Cloud.fileAccount,profile:swProfile.id,key:sl997Cloud.key,remote,plain,local,autoMerge:true};
 slAutoRestoreContexts.add(context);sl997Cloud.busy=false;
 try{const ok=await input.onchange({target:{files:[new File([plain],'storyloom-auto-merge.json',{type:'application/json'})],value:''},slCrossDeviceRestore:context});guard();if(!ok)throw Error('Automatic local reconciliation was not committed. Both copies remain safe.');}
 finally{slAutoRestoreContexts.delete(context);sl997Cloud.busy=true;}
 const current=sl997Snapshot();if(!slDeviceReadingContentEqual(JSON.parse(current),merged))throw Error('Reconciled data could not be verified locally. Cloud copy was not replaced.');
 return current;
}
