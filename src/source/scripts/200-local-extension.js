/* storyloom-discovery-efficiency-v1 */
function createClassificationAsset(load,{maxCandidates=64}={}){
 let current=null,pending=null;const cache=new Map();const stats={requests:0,shared:0,loaded:0,failed:0,candidateScans:0,candidateHits:0};
 function get(){if(current){stats.shared++;return Promise.resolve(current);}if(pending){stats.shared++;return pending;}stats.requests++;
  pending=Promise.resolve().then(load).then(data=>{if(!data||data.version!==1||!Array.isArray(data.labels)||data.labels.length>10000||!Array.isArray(data.rows)||data.rows.length>50000)throw Error('Invalid classification asset');current=data;stats.loaded++;return current;}).catch(e=>{stats.failed++;throw e;}).finally(()=>{pending=null;});return pending;}
 function candidates(index,name,scan){if(index!==current)return scan(name,index);const key=String(name);if(cache.has(key)){const rows=cache.get(key);cache.delete(key);cache.set(key,rows);stats.candidateHits++;return rows.slice();}stats.candidateScans++;const rows=scan(name,index).slice();cache.set(key,rows);while(cache.size>maxCandidates)cache.delete(cache.keys().next().value);return rows.slice();}
 return {load:get,candidates,report:()=>({...stats,cachedCollections:cache.size,inflight:!!pending})};
}
window.storyloomClassificationAsset=createClassificationAsset(async()=>{const r=await fetch('/catalogue-classifications.json?v=1-20261202',{credentials:'same-origin',cache:'force-cache',signal:AbortSignal.timeout(12000)});if(!r.ok)throw Error('Classification index unavailable');return r.json();});
