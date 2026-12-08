// Shared public catalogue only. No personal-library or authentication state.
export function createCatalogueSearch(load,{ttl=45000,emptyTTL=3000,capacity=128,clock=Date.now}={}){
 const cache=new Map(),inflight=new Map();let generation=0;
 const key=(q,expand)=>JSON.stringify([q,expand]);
 const copy=x=>structuredClone(x);
 async function search(spec,{expand=true}={}){
  const k=key(spec,expand),cached=cache.get(k);
  if(cached&&cached.expires>clock()){cache.delete(k);cache.set(k,cached);return copy(cached.result);}
  cache.delete(k);
  if(inflight.has(k))return copy(await inflight.get(k));
  const started=generation;
  const task=(async()=>{
   let result;
   try{result=await load(spec,{expand});if(expand&&result?.ok===false)throw Error('Expansion unavailable');}
   catch(e){if(!expand)throw e;result={...await load(spec,{expand:false}),expansionDeferred:true};}
   if(started===generation&&result?.ok!==false&&Array.isArray(result?.rows)&&!result.expansionDeferred){
    cache.set(k,{result:copy(result),expires:clock()+(result.rows.length?ttl:emptyTTL)});
    while(cache.size>capacity)cache.delete(cache.keys().next().value);
   }
   return result;
  })();
  if(inflight.size<capacity)inflight.set(k,task);
  try{return copy(await task);}finally{if(inflight.get(k)===task)inflight.delete(k);}
 }
 return {search,clear:()=>{generation++;cache.clear();inflight.clear();}};
}
// Series markers are hints, never evidence that a series is finished or a book standalone.
export function seriesHint(title){
 const m=String(title||'').match(/\(([^()]{1,120}),\s*#(\d{1,3}(?:\.\d{1,3})?)\)\s*$/);
 if(!m||!Number.isFinite(Number(m[2])))return null;
 return {name:m[1].trim(),position:Number(m[2]),verification:'unverified-title-label'};
}
export function annotate(result){
 if(!Array.isArray(result?.rows))return result;
 return {...result,rows:result.rows.map(r=>{
  const hint=seriesHint(r.title);
  return hint&&!r.seriesHint?{...r,seriesHint:hint}:r;
 })};
}
