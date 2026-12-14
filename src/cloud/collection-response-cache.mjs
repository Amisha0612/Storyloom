import {createCatalogueResponseCache} from './catalogue-response-cache.mjs';

export function isAnonymousCollectionRequest(req,url){
 if(req.method!=='GET'||url.pathname!=='/api/collection-books'||url.searchParams.getAll('ids').length!==1||[...url.searchParams.keys()].some(k=>k!=='ids'))return false;
 const h=Object.fromEntries(Object.entries(req.headers||{}).map(([k,v])=>[k.toLowerCase(),v]));
 return !['authorization','cookie','proxy-authorization','range'].some(k=>Object.hasOwn(h,k))&&!/no-cache|no-store/i.test(String(h['cache-control']||''))&&!/no-cache/i.test(String(h.pragma||''));
}
export function createCollectionResponseCache(options={}){
 const cache=createCatalogueResponseCache({...options,cacheable:v=>v.complete===true});
 return {async get(req,url,ids,load){
  const publicRequest=isAnonymousCollectionRequest(req,url);
  const canonical=[...ids].sort();
  const loadResult=async()=>{
   const rows=await load(canonical);
   const byId=new Map(rows.filter(r=>r&&canonical.includes(r.workId)).map(r=>[r.workId,r]));
   return {rows:canonical.map(id=>byId.get(id)).filter(Boolean),complete:byId.size===canonical.length};
  };
  const result=publicRequest?await cache.get(JSON.stringify(canonical),loadResult):await loadResult();
  const byId=new Map(result.rows.map(r=>[r.workId,r]));
  return {rows:ids.map(id=>byId.get(id)).filter(Boolean),cacheable:publicRequest&&result.complete};
 }};
}
