(function(){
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
 })();