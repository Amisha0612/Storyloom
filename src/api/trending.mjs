import {normalizeTrending,openLibraryTrendingURL} from '../cloud/trending-feed.mjs';
let cache=null,inflight=null,lastFailure=0;
const TTL=6*60*60*1000, RETRY=5*60*1000, STALE=24*60*60*1000;
export default async function trending(req,res){
 const send=(status,data,policy='no-store')=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':policy,'X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data))};
 if(req.method!=='GET')return send(405,{ok:false,error:'GET only'});
 const email=String(process.env.STORYLOOM_OPEN_LIBRARY_CONTACT||'').trim();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return send(503,{ok:false,reason:'not-configured',source:'Open Library'});
 const now=Date.now();if(cache&&now-cache.time<TTL)return send(200,cache.data,'public, s-maxage=21600, stale-while-revalidate=86400');
 if(now-lastFailure<RETRY){if(cache&&now-cache.time<STALE)return send(200,{...cache.data,stale:true},'public, s-maxage=300');return send(503,{ok:false,reason:'temporarily-unavailable'})}
 try{
  if(!inflight)inflight=(async()=>{const response=await fetch(openLibraryTrendingURL(),{headers:{'User-Agent':'Storyloom book discovery ('+email+')','Accept':'application/json'},signal:AbortSignal.timeout(9000),redirect:'error'});if(!response.ok)throw Error('Trending source unavailable');const json=await response.json();const rows=normalizeTrending(json.docs);if(!rows.length)throw Error('Empty trending result');const data={ok:true,source:'Open Library',method:'Recent activity growth',fetchedAt:new Date().toISOString(),rows};cache={time:Date.now(),data};return data;})().finally(()=>{inflight=null});
  const data=await inflight;return send(200,data,'public, s-maxage=21600, stale-while-revalidate=86400');
 }catch{lastFailure=Date.now();if(cache&&now-cache.time<STALE)return send(200,{...cache.data,stale:true},'public, s-maxage=300');return send(503,{ok:false,reason:'temporarily-unavailable'})}
}
