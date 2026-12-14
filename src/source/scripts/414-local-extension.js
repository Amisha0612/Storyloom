(function(message){
 let banner,timer;
 function render(online,initial=false){
 if(!banner){banner=document.createElement('div');banner.className='sl40-connection';banner.setAttribute('role','status');banner.setAttribute('aria-live','polite');banner.hidden=true;document.body.append(banner)}
 clearTimeout(timer);if(initial&&online){banner.hidden=true;return}
 banner.textContent=message(online);banner.hidden=false;if(online)timer=setTimeout(()=>{banner.hidden=true},4500);
 }
 window.addEventListener('online',()=>render(true));window.addEventListener('offline',()=>render(false));render(navigator.onLine!==false,true);
 })(function connectionMessage(online){return online?'Connection restored. You can retry online searches.':'You are offline. Saved books remain available on this device. Online searches and sync may be unavailable.'});