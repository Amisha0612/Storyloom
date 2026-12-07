import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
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
 try{if(revoke&&prior?.token&&prior.token!==sl997Cloud.token&&prior.session)fetch(slCloudApiURL('api/logout'),{method:'POST',cache:'no-store',credentials:'omit',redirect:'error',headers:{Authorization:'Bearer '+prior.token}}).catch(()=>{});if(revoke)sl997Disconnect(true,false);else{clearInterval(sl997Cloud.timer);Object.assign(sl997Cloud,{token:'',key:null,fileKeys:null,fileAccount:null,session:false,revision:null,last:null,timer:null})}}catch{}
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

export {slPrivacyBound,slPrivacyValidSession,slPrivacyGuest,slPrivacyVisible};
export function applyAccountPrivacy(html){
 if(html.includes('id="storyloom-account-privacy-v40"'))return html;
 const patch=(a,b)=>{assert.equal(html.split(a).length,2,'Account privacy anchor: '+a.slice(0,90));html=html.replace(a,()=>b)};
 const profile="const swProfile=swProfiles.find(p=>p.id===(()=>{try{return swNative.getItem('sw8.active')}catch(e){return null}})())||swProfiles[0]||{id:'fresh',name:'New reader'};";
 const helpers=[slPrivacyBound,slPrivacyValidSession,slPrivacyGuest,slPrivacyVisible,slPrivacyBoot,slPrivacyGate,slPrivacyEpoch,slPrivacySessionCurrent,slPrivacyWriteSession,slPrivacyKeyTransfer,slPrivacyRouteAccount,slPrivacyRememberVerified,slPrivacyLeave,slPrivacyResume].map(f=>f.toString()).join('\n');
 patch(profile,helpers+"\nconst slPrivacyInitial=slPrivacyBoot();const swProfile=slPrivacyInitial.profile;let slPrivacySession=slPrivacyInitial.session,slPrivacyAuthorized=false,slPrivacyLeaving=false;if(slPrivacySession)slPrivacyGate(true);");
 const modern=html.includes('function slAccountVisibleProfiles(){');
 if(modern){
 patch("function slAccountVisibleProfiles(){return slAccountHasLibrary()?[swProfile]:swProfiles;}","function slAccountVisibleProfiles(){return slPrivacyVisible(swProfiles,swProfile,slPrivacyAuthorized,swNative);}");
 patch("function slAccountFirstSelect(accountId){","function slAccountFirstSelect(accountId){if(slPrivacyLeaving)throw Error('Sign-in was cancelled.');const latest=JSON.parse(swNative.getItem('sw8.profiles')||'[]');if(!Array.isArray(latest))throw Error('Could not open your library.');swProfiles=latest.filter(p=>p&&typeof p.id==='string'&&/^[a-zA-Z0-9_-]+$/.test(p.id)&&typeof p.name==='string');if(slPrivacyBound(swProfile,swNative)===''){swNative.setItem('storyloom.guestProfile',swProfile.id);sessionStorage.removeItem('storyloom.signedOut.v40');}");
 patch("if(!bound&&!swProfile.demo)return false;","if(slPrivacyLeaving)throw Error('Sign-in was cancelled.');");
 patch("if(slAccountFirstSelect(v.accountId))return;","if(await (navigator.locks?.request?navigator.locks.request('storyloom-account-profile-'+v.accountId,()=>slAccountFirstSelect(v.accountId)):slAccountFirstSelect(v.accountId)))return;");
 patch("if(!sw957SwitchProfile(match.id))throw Error('Could not open your saved library. Your data remains unchanged.');","if(slPrivacyBound(match,swNative)!==accountId||!sl63kCheck()||slPrivacyLeaving)throw Error('Could not open your saved library.');sw890Flush();swNative.setItem('sw8.active',match.id);slPrivacyGate(true);location.reload();");
 // Keep popup failures distinct from deliberate cancellation; offer an explicit retry.
 const googleStart=html.indexOf(" $('sl42Google').onclick=");
 const googleEnd=html.indexOf(" $('sl42EmailForm').onsubmit",googleStart);
 assert(googleStart>=0&&googleEnd>googleStart,'Google sign-in handler boundary');
 const originalGoogle=html.slice(googleStart,googleEnd);
 assert(originalGoogle.includes('signInWithPopup'),'Expected Firebase popup flow');
 // Explicit full-page alternative, only for ordinary sign-in. Linking requires the existing authenticated flow.
 const googleReplacement=originalGoogle.replace('const r=await auth.signInWithPopup(client,provider);',`let r;try{r=await auth.signInWithPopup(client,provider)}catch(error){if(!same()||slPrivacyLeaving)throw error;const code=error?.code||'';if(['auth/popup-closed-by-user','auth/cancelled-popup-request','auth/popup-blocked'].includes(code)){status(code==='auth/popup-blocked'?'Your browser blocked Google sign-in.':'The Google sign-in window closed before authentication completed.');if(!link){const alternative=document.getElementById('sl40GoogleRedirect');if(alternative)alternative.hidden=false}return}throw error}`);
 assert.notEqual(originalGoogle,googleReplacement,'Google popup recovery hook');
 html=html.slice(0,googleStart)+googleReplacement+html.slice(googleEnd);
 const redirectRuntime=function(){
  const key='storyloom.googleRedirect.v40';
  function mount(){
   const google=document.getElementById('sl42Google'),panel=document.getElementById('sl997CloudPanel');
   if(!google||!panel||document.getElementById('sl40GoogleRedirect'))return;
   const alternative=document.createElement('button');alternative.id='sl40GoogleRedirect';alternative.type='button';alternative.className='secondary';alternative.hidden=true;alternative.textContent='Continue with Google in this tab';google.after(alternative);
   alternative.onclick=async()=>{
    if(sl42Pending||sl997Cloud.busy||slPrivacyLeaving||panel.dataset.sl42Link==='1'||panel.dataset.sl42Enabled!=='1')return;
    sl42Pending=true;alternative.disabled=true;google.disabled=true;
    try{
     const {auth,client}=await sl42Sdk();
     const remember=!!document.getElementById('sl42Remember')?.checked;
     await auth.setPersistence(client,remember?auth.browserLocalPersistence:auth.browserSessionPersistence);
     const provider=new auth.GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
     sessionStorage.setItem(key,JSON.stringify({profile:swProfile.id,epoch:slPrivacyEpoch(swProfile.id),at:Date.now(),remember}));
     await auth.signInWithRedirect(client,provider);
    }catch(error){sessionStorage.removeItem(key);sl997CloudStatus(sl42Error(error));}
    finally{sl42Pending=false;alternative.disabled=false;google.disabled=panel.dataset.sl42Enabled!=='1'}
   };
   let marker;try{marker=JSON.parse(sessionStorage.getItem(key)||'null')}catch{}
   if(!marker)return;
   sessionStorage.removeItem(key);
   if(marker.profile!==swProfile.id||marker.epoch!==slPrivacyEpoch(swProfile.id)||!Number.isFinite(marker.at)||Date.now()-marker.at>900000||marker.at>Date.now()||slPrivacyLeaving)return;
   const resume=async()=>{
    if(sl42Pending||sl997Cloud.busy||slPrivacyLeaving){sl997CloudStatus('Sign-in is already in progress. Try again when it finishes.');return}
    sl42Pending=true;alternative.disabled=true;google.disabled=true;
    try{
     const {auth,client}=await sl42Sdk(),result=await auth.getRedirectResult(client);
     if(!result?.user){sl997CloudStatus('Google sign-in did not return a session. Try again.');alternative.hidden=false;return}
     if(slPrivacyLeaving||swProfile.id!==marker.profile||slPrivacyEpoch(swProfile.id)!==marker.epoch){await auth.signOut(client);return}
     const remember=document.getElementById('sl42Remember');if(remember)remember.checked=marker.remember===true;
     await sl42Finish(result.user,false);
    }catch(error){sl997CloudStatus(sl42Error(error));alternative.hidden=false}
    finally{sl42Pending=false;alternative.disabled=false;google.disabled=panel.dataset.sl42Enabled!=='1'}
   };
   void resume();
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  new MutationObserver(mount).observe(document.body,{childList:true,subtree:true});
 };
 const redirectScript='('+redirectRuntime.toString()+')();';new Script(redirectScript);html=html.replace('</body>','<style>#sl40GoogleRedirect[hidden]{display:none!important}#sl40GoogleRedirect{min-height:44px;width:100%}</style><script>'+redirectScript+'</script></body>');

 const switchStart=html.indexOf('function sl43SwitchAccount(){'),switchEnd=html.indexOf('function sl43OrganizeAccount(',switchStart);assert(switchStart>=0&&switchEnd>switchStart,'Account switch boundary');html=html.slice(0,switchStart)+"function sl43SwitchAccount(){return sl42SignOut();}\n"+html.slice(switchEnd);
 const logoutStart=html.indexOf('async function sl42SignOut(){'),logoutEnd=html.indexOf('function sl42Mount(){',logoutStart);assert(logoutStart>=0&&logoutEnd>logoutStart,'Sign-out boundary');html=html.slice(0,logoutStart)+"async function sl42SignOut(){return slPrivacyLeave(true)}\n"+html.slice(logoutEnd);
 }else patch("for(const p of swProfiles){let b=document.createElement('button');b.textContent=p.name+(p.id===swProfile.id?' (active)':'');","for(const p of slPrivacyVisible(swProfiles,swProfile,slPrivacyAuthorized,swNative)){let b=document.createElement('button');b.textContent=slPrivacyBound(swProfile,swNative)?'My library':p.name+(p.id===swProfile.id?' (active)':'');");
 patch("function sw957SwitchProfile(id){if(id===swProfile.id)return false;","function sw957SwitchProfile(id){if(id===swProfile.id)return false;const p=swProfiles.find(x=>x.id===id);if(!p||slPrivacyBound(p,swNative)!==''||slPrivacyBound(swProfile,swNative)!==''){alert('Sign in or sign out to change account libraries.');return false;}");
 patch("function sw8Create(name,demo=false){","function sw8Create(name,demo=false){if(slPrivacyBound(swProfile,swNative)!==''){alert('Your account has one library. Sign out to use guest mode.');return;}");

 patch("function sw8Start(){","function sw8Start(){if(slPrivacyBound(swProfile,swNative)!==''){alert('Your account has one library.');return;}");
 patch("JSON.stringify([{id:'fresh',name}])","JSON.stringify(swProfiles.map(p=>p.id==='fresh'?{...p,name}:p))");
 patch("function sl63kWrite(k,v,remove=false){","function sl63kWrite(k,v,remove=false){if(slPrivacyLeaving)throw Error('Library is closed.');");
 patch("function sl63kCheck(){","function sl63kCheck(){if(slPrivacyLeaving)return false;");
 patch("swProfiles.find(x=>x.demo!==true)","swProfiles.find(x=>x.demo!==true&&slPrivacyBound(x,swNative)==='')");
 html=html.replace("Manage your local profiles, imports and reading preferences.","Manage your library, imports and reading preferences.");
 patch("const list=document.getElementById('sw8profiles');list.replaceChildren();","const signed=slPrivacyAuthorized&&!!slPrivacyBound(swProfile,swNative);root.classList.toggle('sl40-account-owned',signed);root.querySelectorAll('.sw83choice').forEach(section=>{if(section.querySelector('#sw8name,button[onclick^=sw8Create]'))section.hidden=signed});if(!welcome)document.getElementById('sw8intro').textContent=signed?'Your private account library.':'Guest reading stays on this browser. Sign in to sync a private library.';const list=document.getElementById('sw8profiles');list.replaceChildren();");
 patch("const remote=await sl997Api();if(remote.revision===0)","const remote=await sl997Api();if(await (navigator.locks?.request?navigator.locks.request('storyloom-account-profile-'+account.accountId,()=>slPrivacyRouteAccount(account,remote,remember)):slPrivacyRouteAccount(account,remote,remember)))return;if(remote.revision===0)");
 patch("swStorage.setItem('storyloom.cloud.boundAccount',account.accountId);","if(slPrivacyLeaving)throw Error('Sign-in was cancelled.');swStorage.setItem('storyloom.cloud.boundAccount',account.accountId);slPrivacyRememberVerified(account.accountId,remember,"+(modern?"!!(credential||remembered?.provider==='firebase'||swStorage.getItem('storyloom.firebase.connected'))":"false")+");");
 if(!modern)patch("host.querySelector('#sl997Disconnect').onclick=()=>{if(!sl997Cloud.busy)sl997Disconnect();else sl997CloudStatus('A cloud request is in progress. Disconnect after it completes.');};","host.querySelector('#sl997Disconnect').onclick=()=>slPrivacyLeave(true);");
 const apiStart=html.indexOf("async function sl997Api("),apiEnd=html.indexOf("function sl997B64(",apiStart);assert(apiStart>=0&&apiEnd>apiStart,'Cloud API boundary');let api=html.slice(apiStart,apiEnd);assert(api.includes("sl63hRememberWrite(null);"),'Revocation hook');api=api.replace("sl63hRememberWrite(null);","if(slPrivacyAuthorized)slPrivacyLeave(false);sl63hRememberWrite(null);");html=html.slice(0,apiStart)+api+html.slice(apiEnd);
 html=html.replaceAll("fetch(slCloudApiURL('api/logout'),{method:'POST',cache:'no-store'","fetch(slCloudApiURL('api/logout'),{method:'POST',keepalive:true,cache:'no-store'");
 const runtime=function(){
  const check=()=>{if(slPrivacySession&&!slPrivacySessionCurrent())slPrivacyLeave(false);else if(!slPrivacySession){const binding=slPrivacyBound(swProfile,swNative);if(binding){slPrivacyGate(true);slPrivacyLeaving=true;location.reload()}}};
  window.addEventListener('storage',e=>{if(e.key===null||e.key==='storyloom.accountEpoch.'+swProfile.id||e.key==='sw8.active'||e.key===swPrefix+'storyloom.cloud.boundAccount'||e.key===swPrefix+'storyloom.firebase.connected')check()});window.addEventListener('pagehide',()=>{if(slPrivacyAuthorized)slPrivacyGate(true)});window.addEventListener('pageshow',()=>{check();if(slPrivacyAuthorized&&!slPrivacyLeaving&&slPrivacySessionCurrent())slPrivacyGate(false)});document.addEventListener('visibilitychange',()=>{if(!document.hidden)check()});
  function init(){const host=document.getElementById('sl997CloudPanel');if(host&&!host.querySelector('#sl40AccountLogout')){const b=document.createElement('button');b.id='sl40AccountLogout';b.type='button';b.className='secondary';b.textContent='Sign out';b.onclick=()=>slPrivacyLeave(true);host.prepend(b)}const b=document.getElementById('sl40AccountLogout');if(b)b.hidden=!slPrivacyAuthorized||!!sl997Cloud.key;}
  const status=sl997CloudStatus;sl997CloudStatus=function(...args){const r=status.apply(this,args);init();return r};init();if(slPrivacySession&&!slPrivacySession.native)slPrivacyResume();if(slPrivacySession?.native&&typeof slStartupRestoreAutomatically==='function')slStartupRestoreAutomatically();
  if(slPrivacySession){const gate=document.createElement('section');gate.id='sl40AccountGate';gate.setAttribute('aria-label','Open your library');const title=document.createElement('h2');title.textContent='Opening your library';const copy=document.createElement('p');copy.textContent='Sign in to see your private books.';const guest=document.createElement('button');guest.type='button';guest.textContent='Continue as guest';guest.onclick=()=>slPrivacyLeave(true);gate.append(title,copy,guest);document.body.append(gate)}
  setInterval(check,30000);
 };
 const js='('+runtime.toString()+')();';new Script(js);
 const style='<style id="storyloom-account-privacy-v40">#sl40AccountGate{display:none}html[data-sl40-account-gate="locked"] body>:not(#sl40AccountGate):not(script):not(style){display:none!important}html[data-sl40-account-gate="locked"] #sl40AccountGate{display:grid!important;gap:14px;justify-items:center;max-width:420px;margin:15vh auto;padding:24px;text-align:center;color:var(--ink)}#sl40AccountGate button{min-height:44px}#sl40AccountLogout[hidden]{display:none!important}</style>';
 patch('</head>',style+'</head>');patch('</body>','<script>'+js+'</script></body>');
 for(const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))if(match[2].includes('slPrivacyInitial')||match[2].includes('async function sl997Connect('))if(!/type=["']module/.test(match[1]))new Script(match[2]);
 return html;
}
if(process.argv[1]&&new URL('file://'+process.argv[1]).pathname===new URL(import.meta.url).pathname){const p='index.html';writeFileSync(p,applyAccountPrivacy(readFileSync(p,'utf8')))}
