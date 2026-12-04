import {catalogueDB} from '../cloud/catalogue.mjs';
import {workId,candidate,leadDescription} from '../cloud/catalogue-wikimedia.mjs';
const db=await catalogueDB(),headers={'User-Agent':'Storyloom/10.40 (https://storyloom-cloud.vercel.app/; bibliographic metadata enrichment)','Accept':'application/json'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url){const res=await fetch(url,{headers,signal:AbortSignal.timeout(18000),redirect:'error'});if(!res.ok)throw Error('Provider HTTP '+res.status);return res.json();}
const stats=async()=>(await db.execute("SELECT count(*) total,sum(CASE WHEN trim(coalesce(json_extract(data,'$.description'),''))<>'' THEN 1 ELSE 0 END) descriptions,sum(CASE WHEN trim(coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),''))<>'' THEN 1 ELSE 0 END) covers FROM catalogue_works")).rows[0];
let before,scanned=0,matched=0,writes=0,conflicts=0,queries=0,providerError=null;const start=Date.now();
try{
 before=await stats();
 await db.execute("CREATE TABLE IF NOT EXISTS catalogue_enrichment_cursor (source TEXT PRIMARY KEY,cursor TEXT NOT NULL)");
 let cursor=String((await db.execute("SELECT cursor FROM catalogue_enrichment_cursor WHERE source='wikimedia-lead-v1'")).rows[0]?.cursor||'');
 for(let batch=0;batch<12&&Date.now()-start<100000;batch++){
 const rows=(await db.execute({sql:"SELECT id,title,author_text,data FROM catalogue_works WHERE id>? AND id LIKE 'ol:OL%W' AND trim(coalesce(json_extract(data,'$.description'),''))='' ORDER BY id LIMIT 75",args:[cursor]})).rows;
 if(!rows.length)break;
 const ids=rows.map(r=>workId(r.id)).filter(Boolean);if(!ids.length)break;
 const query='SELECT ?ol ?item ?title ?author ?article WHERE { VALUES ?ol { '+ids.map(x=>JSON.stringify(x)).join(' ')+' } ?item wdt:P648 ?ol; wdt:P50 ?a; rdfs:label ?title. ?a rdfs:label ?author. FILTER(LANG(?title)="en" && LANG(?author)="en") OPTIONAL {?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>.} }';
 const url=new URL('https://query.wikidata.org/sparql');url.searchParams.set('query',query);url.searchParams.set('format','json');
 let bindings;try{bindings=(await get(url)).results.bindings;queries++;}catch(e){providerError=e.message;break;}
 const entries=bindings.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v.value])));
 const targets=[];for(const row of rows){let b;try{b=JSON.parse(row.data)}catch{continue;}const e=candidate(row,b,entries);if(e){matched++;targets.push({row,b,e});}}
 for(let i=0;i<targets.length;i+=15){
 const chunk=targets.slice(i,i+15);const api=new URL('https://en.wikipedia.org/w/api.php');const titles=chunk.map(x=>decodeURIComponent(new URL(x.e.article).pathname.slice(6)).replace(/_/g,' '));api.search=new URLSearchParams({action:'query',format:'json',formatversion:'2',prop:'extracts|info|pageprops',inprop:'url',exintro:'1',explaintext:'1',titles:titles.join('|')});
 let pages;try{pages=(await get(api)).query.pages;queries++;}catch(e){providerError=e.message;break;}
 for(const x of chunk){const p=pages.find(p=>p.fullurl===x.e.article),patch=leadDescription(p,x.e);if(!patch||String(x.b.description??'').trim())continue;
 const res=await db.execute({sql:"UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=? AND trim(coalesce(json_extract(data,'$.description'),''))=''",args:[JSON.stringify({...x.b,...patch}),Date.now(),x.row.id,x.row.data]});if(Number(res.rowsAffected)===1)writes++;else conflicts++;}
 await sleep(1000);
 }
 if(providerError)break;
 scanned+=rows.length;cursor=rows.at(-1).id;await db.execute({sql:"INSERT INTO catalogue_enrichment_cursor(source,cursor) VALUES('wikimedia-lead-v1',?) ON CONFLICT(source) DO UPDATE SET cursor=excluded.cursor",args:[cursor]});await sleep(1000);
 }
 console.log('WIKIMEDIA_ENRICHMENT_VERIFIED',JSON.stringify({before,after:await stats(),scanned,matched,writes,conflicts,queries,providerError,cursor}));
}finally{db.close?.();}
