// Public catalogue response cache, process-local and intentionally short-lived.
// Never pass private, authenticated or explicit refresh requests to this cache.
export function createCatalogueResponseCache({ttl=15000,capacity=128,clock=Date.now,cacheable}={}){
 const entries=new Map(),pending=new Map();
 function clear(){entries.clear();pending.clear();}
 async function get(key,load){
  const previous=entries.get(key);
  if(previous&&previous.expires>clock()){
   entries.delete(key);entries.set(key,previous);return structuredClone(previous.value);
  }
  entries.delete(key);
  if(pending.has(key))return structuredClone(await pending.get(key));
  // Schedule the loader after installing its identity in pending. An invalidated
  // in-flight request can finish for its caller but cannot repopulate the cache.
  const task=Promise.resolve().then(load).then(value=>{
   if(pending.get(key)===task&&cacheable(value)){
    entries.set(key,{value:structuredClone(value),expires:clock()+ttl});
    while(entries.size>capacity)entries.delete(entries.keys().next().value);
   }
   return value;
  });
  if(pending.size<capacity)pending.set(key,task);
  try{return structuredClone(await task);}finally{if(pending.get(key)===task)pending.delete(key);}
 }
 return {get,clear};
}
