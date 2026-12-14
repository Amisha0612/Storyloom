(()=>{if(!window.storyloomProviderBackoff){window.storyloomProviderBackoff=(function installProviderBackoff(target=window,clock=Date.now){
 const original=target.fetch;const gates=new Map();
 const stats={googleBooks:{sent:0,paused:0,rateLimited:0,unavailable:0},goodreadsProxy:{sent:0,paused:0,rateLimited:0,unavailable:0},openLibrarySearch:{sent:0,paused:0,rateLimited:0,unavailable:0}};
 function identify(input,init){
  try{
   const u=new URL(typeof input==='string'||input instanceof URL?input:input.url,target.location.href);
   if(u.protocol!=='https:'||u.username||u.password||u.port||String(init?.method||input?.method||'GET').toUpperCase()!=='GET')return null;
   const h=new Headers(init?.headers||input?.headers);if(h.has('authorization')||h.has('cookie')||h.has('proxy-authorization')||(init?.credentials||input?.credentials)==='include')return null;
   if(u.hostname==='www.googleapis.com'&&u.pathname==='/books/v1/volumes'&&!u.searchParams.has('key')&&!u.searchParams.has('access_token'))return 'googleBooks';
   if(u.hostname==='proxy.cors.dev'&&/^\/https:\/\/www\.goodreads\.com\/book\/show\/\d+(?:[.\w-]*)\/?$/.test(u.pathname)&&!u.search)return 'goodreadsProxy';
   if(u.hostname==='openlibrary.org'&&u.pathname==='/search.json')return 'openLibrarySearch';
  }catch{}return null;
 }
 function delay(response,failures){
  const base=response.status===429?10000:5000;
  const ceiling=response.status===429?60000:30000;
  const value=response.headers.get('retry-after');let ms=Math.min(ceiling,base*2**Math.min(6,failures-1));
  if(value!==null&&value.trim()!==''){const seconds=Number(value);const candidate=Number.isFinite(seconds)&&seconds>=0?seconds*1000:Date.parse(value)-clock();if(Number.isFinite(candidate))ms=Math.max(ms,candidate);}
  // Bound the cooldown to a day; no timer or retry is scheduled.
  return Math.min(24*60*60*1000,ms);
 }
 async function wrapped(input,init){
  const provider=identify(input,init);if(!provider)return original.apply(this,arguments);
  const signal=init?.signal||input?.signal;if(signal?.aborted)throw signal.reason||new DOMException('Aborted','AbortError');
  const active=gates.get(provider);
  if(active&&active.until>clock()){
   stats[provider].paused++;
   return new Response(null,{status:active.status,headers:{'retry-after':String(Math.ceil((active.until-clock())/1000)),'cache-control':'no-store'}});
  }
  stats[provider].sent++;
  const response=await original.apply(this,arguments);
  if(response.status===429||response.status===503){
   stats[provider][response.status===429?'rateLimited':'unavailable']++;
   const prior=gates.get(provider);
   const failures=prior&&prior.status===response.status&&clock()-prior.until<120000?prior.failures+1:1;
   const until=clock()+delay(response,failures);
   if(!prior||until>=prior.until)gates.set(provider,{until,status:response.status,failures});
  }else if(response.ok&&(!gates.get(provider)||gates.get(provider).until<=clock())){
   gates.delete(provider);
  }
  return response;
 }
 target.fetch=wrapped;
 return {report:()=>Object.fromEntries(Object.entries(stats).map(([name,s])=>[name,{...s,cooldownSeconds:Math.max(0,Math.ceil(((gates.get(name)?.until||0)-clock())/1000))}]))};
})(window);}})();