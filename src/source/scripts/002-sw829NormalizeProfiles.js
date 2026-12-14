
const swNative=(()=>{try{return window.localStorage}catch(e){return {getItem(){return null},setItem(){throw Error('Browser storage unavailable')},removeItem(){throw Error('Browser storage unavailable')}}}})();
let swProfiles;try{swProfiles=JSON.parse(swNative.getItem('sw8.profiles')||'[]')}catch(e){swProfiles=[]}if(!Array.isArray(swProfiles))swProfiles=[];swProfiles=swProfiles.filter(p=>p&&typeof p.name==='string'&&typeof p.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(p.id));
// Keep one visible demo profile; retain redundant profile storage for recovery.
function sw829NormalizeProfiles(profiles,active){const demos=profiles.filter(p=>p.demo===true);const keep=demos.find(p=>p.id===active)||demos[0];return profiles.filter((p,i)=>profiles.findIndex(q=>q.id===p.id)===i&&(p.demo!==true||p.id===keep?.id));}
try{const normalized=sw829NormalizeProfiles(swProfiles,swNative.getItem('sw8.active'));if(normalized.length!==swProfiles.length){swNative.setItem('sw8.profiles',JSON.stringify(normalized));swProfiles=normalized;}}catch(e){swProfiles=sw829NormalizeProfiles(swProfiles,null);}
function slPrivacyBound(profile, storage){try{const prefix='sw8.'+profile.id+'.',bound=storage.getItem(prefix+'storyloom.cloud.boundAccount')||'',linked=storage.getItem(prefix+'storyloom.firebase.connected')||'';if(bound&&linked&&bound!==linked)return null;const account=bound||linked;return account&&!/^[a-f0-9]{32}$/.test(account)?null:account}catch{return null}}
function slPrivacyValidSession(session,profile,account,epoch,now){return !!session&&session.profile===profile&&session.account===account&&/^[a-f0-9]{32}$/.test(account||'')&&/^[a-f0-9]{64}$/.test(session.token||'')&&session.epoch===epoch&&Number.isFinite(session.until)&&session.until>now}
function slPrivacyGuest(profiles,active,remembered,storage){const local=profiles.filter(p=>!p.demo&&slPrivacyBound(p,storage)==='');const p=local.find(x=>x.id===active)||local.find(x=>x.id===remembered)||local[0];if(p)return p;let id='guest';for(let i=0;i<100;i++){const bound=slPrivacyBound({id},storage);if(!profiles.some(x=>x.id===id)&&bound==='')return {id,name:'Guest library',demo:false};if(bound===null)break;id='guest-'+Math.random().toString(36).slice(2,12)}return {id:'guest-'+Math.random().toString(36).slice(2,12),name:'Guest library',demo:false}}
function slPrivacyVisible(profiles,current,authorized,storage){const bound=slPrivacyBound(current,storage);if(bound===null)return [];if(bound!=='')return authorized?[current]:[];return profiles.filter(p=>slPrivacyBound(p,storage)==='')}
function slPrivacyBoot(){
 let active='',guest='',session=null,blocked=false;
 try{active=swNative.getItem('sw8.active')||'';guest=swNative.getItem('storyloom.guestProfile')||'';session=JSON.parse(sessionStorage.getItem('storyloom.accountSession.v40')||'null');blocked=sessionStorage.getItem('storyloom.signedOut.v40')==='1'}catch{}
 const profile=swProfiles.find(p=>p.id===active),account=profile&&slPrivacyBound(profile,swNative);if(!swProfiles.some(p=>p.id==='fresh'))try{if(slPrivacyBound({id:'fresh'},swNative)===''&&swNative.getItem('sw8.fresh.shelfwise.tracker.v1'))swProfiles.push({id:'fresh',name:'Guest library',demo:false})}catch{}
 if(profile&&account&&!blocked){
  let epoch='',remembered=null;try{epoch=swNative.getItem('storyloom.accountEpoch.'+profile.id)||'';remembered=JSON.parse(swNative.getItem('sw8.'+profile.id+'.storyloom.cloud.rememberedSession')||'null')}catch{}
  if(slPrivacyValidSession(session,profile.id,account,epoch,Date.now())&&session.handoff)return {profile,session};
  let marker='';try{marker=swNative.getItem('sw8.'+profile.id+'.storyloom.firebase.connected')||''}catch{}
  if(marker===account||remembered?.account===account&&/^[a-f0-9]{64}$/.test(remembered.token||''))return {profile,session:{profile:profile.id,account,epoch,native:true}};
  if(slPrivacyValidSession(session,profile.id,account,epoch,Date.now()))return {profile,session};
 }
 if(profile&&profile.demo&&slPrivacyBound(profile,swNative)==='')return {profile,session:null};
 const local=slPrivacyGuest(swProfiles,active,guest,swNative);
 if(!swProfiles.some(p=>p.id===local.id))swProfiles.push(local);
 try{sessionStorage.removeItem('storyloom.accountSession.v40');swNative.setItem('sw8.profiles',JSON.stringify(swProfiles));swNative.setItem('storyloom.guestProfile',local.id);if(!profile||account==='')swNative.setItem('sw8.active',local.id)}catch{}
 return {profile:local,session:null};
}
function slPrivacyGate(locked){if(locked)document.documentElement.setAttribute('data-sl40-account-gate','locked');else document.documentElement.removeAttribute('data-sl40-account-gate')}
function slPrivacyEpoch(profile){try{return swNative.getItem('storyloom.accountEpoch.'+profile)||''}catch{return null}}
function slPrivacySessionCurrent(){try{const v=slPrivacySession,account=slPrivacyBound(swProfile,swNative),epoch=slPrivacyEpoch(swProfile.id);return !!v&&typeof account==='string'&&/^[a-f0-9]{32}$/.test(account)&&epoch!==null&&swNative.getItem('sw8.active')===swProfile.id&&(v.native?v.profile===swProfile.id&&v.account===account&&v.epoch===epoch:slPrivacyValidSession(v,swProfile.id,account,epoch,Date.now()))}catch{return false}}
function slPrivacyWriteSession(session){sessionStorage.setItem('storyloom.accountSession.v40',JSON.stringify(session));sessionStorage.removeItem('storyloom.signedOut.v40')}
async function slPrivacyKeyTransfer(mode,nonce,value){
 const db=await new Promise((resolve,reject)=>{const r=indexedDB.open('StoryloomAccountHandoff',1);r.onupgradeneeded=()=>r.result.createObjectStore('handoffs');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Could not open your library.'))});
 try{return await new Promise((resolve,reject)=>{const tx=db.transaction('handoffs','readwrite'),store=tx.objectStore('handoffs');let result=null;const sweep=store.openCursor();sweep.onsuccess=()=>{const c=sweep.result;if(c){if(!c.value||c.value.until<=Date.now())c.delete();c.continue();}};if(mode==='put')store.put(value,nonce);else{const r=store.get(nonce);r.onsuccess=()=>{result=r.result||null;store.delete(nonce)}}tx.oncomplete=()=>resolve(result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Library handoff interrupted'))})}finally{db.close()}
}
async function slPrivacyRouteAccount(account,remote,remember){
 const accountId=account.accountId;
 if(slPrivacyLeaving)throw Error('Sign-in was cancelled.');
 if(slPrivacyBound(swProfile,swNative)===accountId)return false;
 if(slPrivacyBound(swProfile,swNative)!==''||swProfile.demo)throw Error('Sign out before opening another account.');
 if(!/^[a-f0-9]{32}$/.test(accountId)||!sl63kCheck())throw Error('Could not verify your account.');
 // Validate the remote before touching any account profile, and never import guest records.
 let data=null,incoming=null;
 if(remote.revision){data=JSON.parse(await sl997Decrypt(remote));incoming=validateShelfwiseBackup(data);if(data.demoProfile)throw Error('Cannot open a sample library.')}
 const oldProfiles=swNative.getItem('sw8.profiles'),oldActive=swNative.getItem('sw8.active'),directory=JSON.parse(oldProfiles||'[]');if(!Array.isArray(directory))throw Error('Could not open your library.');
 const match=directory.find(p=>!p.demo&&slPrivacyBound(p,swNative)===accountId);
 const target=match||{id:'account-'+crypto.randomUUID(),name:'My library',demo:false};
 const prefix='sw8.'+target.id+'.',nonce=crypto.randomUUID(),until=Date.now()+90000;
 const session={profile:target.id,account:accountId,token:sl997Cloud.token,session:!!sl997Cloud.session,remember:!!remember,epoch:slPrivacyEpoch(target.id)||'',until:Date.now()+12*3600000,handoff:nonce};
 const written=[];
 try{
  await slPrivacyKeyTransfer('put',nonce,{profile:target.id,account:accountId,key:sl997Cloud.key,fileKeys:sl997Cloud.fileKeys,until});
  if(slPrivacyLeaving||!sl63kCheck()||swNative.getItem('sw8.active')!==oldActive||swNative.getItem('sw8.profiles')!==oldProfiles)throw Error('Your library changed. Please sign in again.');
  if(!match){
   const empty={books:{},sessions:[],rereadDates:{},libraryBase:{books:[],series:[],version:8},goal:12};
   const plan=data?slRC3RestorePlan(data,incoming,empty,empty.libraryBase,{}):{nextTracker:empty,nextOverrides:{}};
   for(const [k,v] of [['shelfwise.tracker.v1',JSON.stringify(plan.nextTracker)],['seriesShelf.v5.overrides',JSON.stringify(plan.nextOverrides)],['storyloom.cloud.boundAccount',accountId]]){if(swNative.getItem(prefix+k)!==null)throw Error('Account library already exists.');swNative.setItem(prefix+k,v);written.push(prefix+k)}
   swNative.setItem('sw8.profiles',JSON.stringify([...directory,target]));
  }
  swNative.setItem('storyloom.guestProfile',swProfile.id);
  slPrivacyWriteSession(session);
  swNative.setItem('sw8.active',target.id);
 }catch(e){try{sessionStorage.removeItem('storyloom.accountSession.v40');for(const k of written)swNative.removeItem(k);if(oldProfiles!==null)swNative.setItem('sw8.profiles',oldProfiles);if(oldActive!==null)swNative.setItem('sw8.active',oldActive);await slPrivacyKeyTransfer('take',nonce)}catch{}throw e}
 slPrivacyGate(true);location.reload();return true
}
function slPrivacyRememberVerified(account,remember,native=false){
 if(slPrivacyLeaving)throw Error('Sign-in was cancelled.');
 if(slPrivacyBound(swProfile,swNative)!==account)throw Error('Your account does not match this library.');
 const session={profile:swProfile.id,account,token:sl997Cloud.token,session:!!sl997Cloud.session,remember:!!remember,epoch:slPrivacyEpoch(swProfile.id)||'',until:Date.now()+12*3600000};
 slPrivacyWriteSession(session);slPrivacySession=native?{profile:session.profile,account,epoch:session.epoch,native:true}:session;slPrivacyAuthorized=true;
 // Native authentication owns remembered-session metadata and renewal.
 slPrivacyGate(false);
}
function slPrivacyLeave(revoke=true){
 if(slPrivacyLeaving)return;slPrivacyGate(true);
 const prior=slPrivacySession,account=slPrivacyBound(swProfile,swNative);
 if(account&&slPrivacyAuthorized&&revoke){try{sw890Flush()}catch{}}
 slPrivacyLeaving=true;slPrivacyAuthorized=false;
 try{sessionStorage.removeItem('storyloom.accountSession.v40');sessionStorage.setItem('storyloom.signedOut.v40','1')}catch{}
 let ownsActive=false;try{ownsActive=swNative.getItem('sw8.active')===swProfile.id}catch{}if(account&&(revoke||ownsActive)&&(!prior||prior.epoch===slPrivacyEpoch(swProfile.id))){try{swNative.setItem('storyloom.accountEpoch.'+swProfile.id,crypto.randomUUID());swNative.setItem(swPrefix+'storyloom.cloud.boundAccount',account);swNative.removeItem(swPrefix+'storyloom.cloud.rememberedSession');swNative.removeItem(swPrefix+'storyloom.firebase.connected');}catch{}}
 try{if(revoke&&prior?.token&&prior.token!==sl997Cloud.token&&prior.session)fetch(slCloudApiURL('api/logout'),{method:'POST',keepalive:true,cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+prior.token}}).catch(()=>{});if(revoke)sl997Disconnect(true,false);else{clearInterval(sl997Cloud.timer);Object.assign(sl997Cloud,{token:'',key:null,fileKeys:null,fileAccount:null,session:false,revision:null,last:null,timer:null})}}catch{}
 try{const guest=slPrivacyGuest(swProfiles,'',swNative.getItem('storyloom.guestProfile'),swNative);if(!swProfiles.some(p=>p.id===guest.id))swProfiles.push(guest);swNative.setItem('sw8.profiles',JSON.stringify(swProfiles));swNative.setItem('storyloom.guestProfile',guest.id);if(ownsActive)swNative.setItem('sw8.active',guest.id)}catch{}
 if(revoke&&typeof sl42SDKPromise!=='undefined'&&sl42SDKPromise){Promise.race([sl42Sdk().then(({auth,client})=>auth.signOut(client)).catch(()=>{}),new Promise(r=>setTimeout(r,1500))]).finally(()=>location.reload());}else location.reload();
}
async function slPrivacyResume(){
 if(!slPrivacySession||slPrivacySession.native)return;
 try{
  if(!slPrivacySessionCurrent())throw Error('Sign-in expired.');
  const session=slPrivacySession;const response=await fetch(slCloudApiURL('api/account'),{method:'GET',cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000),headers:{Authorization:'Bearer '+session.token}});
  if(!response.ok)throw Error('Sign in again.');
  const account=await response.json();if(account.accountId!==session.account||!slPrivacySessionCurrent())throw Error('Account changed.');
  let handoff=null;if(session.handoff){handoff=await slPrivacyKeyTransfer('take',session.handoff);delete session.handoff;slPrivacyWriteSession(session)}
  if(handoff&&handoff.until>Date.now()&&handoff.account===session.account&&handoff.profile===session.profile){
   Object.assign(sl997Cloud,{token:session.token,key:handoff.key,fileKeys:handoff.fileKeys,fileAccount:session.account,session:session.session});
   const remote=await sl997Api();if(!slPrivacySessionCurrent())throw Error('Account changed.');
   if(!remote.revision)sl997Cloud.revision=0;
   else{const plain=await sl997Decrypt(remote);const data=JSON.parse(plain);validateShelfwiseBackup(data);if(data.demoProfile)throw Error('Invalid account library.');if(sl998Same(plain,sl997Snapshot())){sl997Cloud.revision=remote.revision;sl997Cloud.last=plain}else sl997Cloud.revision=null}
   if(session.remember&&session.session)sl63hRememberWrite({token:session.token,account:session.account});
  }
  if(!slPrivacySessionCurrent())throw Error('Account changed.');
  slPrivacyAuthorized=true;slPrivacyGate(false);sl997CloudStatus(sl997Cloud.key?'Your library is open.':'Your library is open. Sign in to resume cloud sync.');
 }catch{slPrivacyLeave(false)}
}
const slPrivacyInitial=slPrivacyBoot();const swProfile=slPrivacyInitial.profile;let slPrivacySession=slPrivacyInitial.session,slPrivacyAuthorized=false,slPrivacyLeaving=false;if(slPrivacySession)slPrivacyGate(true);
const swPrefix='sw8.'+swProfile.id+'.'+(swProfile.demo===true?'demoSandbox.':'');
// sl63k: protect the loaded profile against stale tracker writes from other tabs.
const sl63kTrack='shelfwise.tracker.v1',slRC2Series='seriesShelf.v5.overrides',slRC2Protected=[sl63kTrack,slRC2Series,'seriesShelf.v4.overrides','seriesShelf.v3.overrides'],slRC2Baseline=new Map();let sl63kStale=false;
for(const k of slRC2Protected){try{slRC2Baseline.set(k,swNative.getItem(swPrefix+k))}catch{}}
function sl63kNotify(){if(!document.body)return;let n=document.getElementById('sl63kConflict');if(n)return;n=document.createElement('section');n.id='sl63kConflict';n.setAttribute('role','alert');n.style.cssText='position:fixed;z-index:2147483646;top:env(safe-area-inset-top,0px);left:0;right:0;background:var(--card,#fff);color:var(--ink,#222);border:2px solid var(--accent,#a96d61);padding:12px;box-shadow:0 4px 20px #0003;max-height:40dvh;overflow:auto';const message=document.createElement('p');message.textContent='Your library or series corrections changed in another tab, or the saved state could not be verified. Saving here is paused to protect the newer copy. Export a recovery backup of this tab’s library, copy any unsaved form fields separately, then reload. Review before restoring an older backup over newer data.';message.style.margin='0 0 8px';const backup=document.createElement('button');backup.type='button';backup.textContent='Export recovery backup';backup.onclick=()=>downloadShelfwiseBackup('stale-tab-recovery');const reload=document.createElement('button');reload.type='button';reload.className='secondary';reload.textContent='Reload latest library';reload.onclick=()=>{if(confirm('Reload the latest saved library? Unsaved changes in this tab may be lost.'))location.reload()};n.append(message,backup,reload);document.body.append(n)}
function sl63kCheck(){if(slPrivacyLeaving)return false;if(sl63kStale){sl63kNotify();return false}try{for(const k of slRC2Protected){if(!slRC2Baseline.has(k)||swNative.getItem(swPrefix+k)!==slRC2Baseline.get(k)){sl63kStale=true;sl63kNotify();return false}}return true}catch{sl63kStale=true;sl63kNotify();return false}}
function sl63kWrite(k,v,remove=false){if(slPrivacyLeaving)throw Error('Library is closed.');const guarded=slRC2Protected.includes(k);if(guarded&&!sl63kCheck())throw Error('Library or series corrections changed, or storage is unavailable; reload before saving.');if(remove)swNative.removeItem(swPrefix+k);else swNative.setItem(swPrefix+k,v);if(guarded)slRC2Baseline.set(k,remove?null:String(v))}
const swStorage={getItem:k=>swNative.getItem(swPrefix+k),setItem:(k,v)=>sl63kWrite(k,v),removeItem:k=>sl63kWrite(k,null,true),get length(){return Object.keys(swNative).filter(k=>k.startsWith(swPrefix)).length},key:i=>Object.keys(swNative).filter(k=>k.startsWith(swPrefix))[i]?.slice(swPrefix.length)};
window.addEventListener('storage',e=>{if(e.key===null||slRC2Protected.some(k=>e.key===swPrefix+k))sl63kCheck()});window.addEventListener('focus',sl63kCheck);document.addEventListener('visibilitychange',()=>{if(!document.hidden)sl63kCheck()});
