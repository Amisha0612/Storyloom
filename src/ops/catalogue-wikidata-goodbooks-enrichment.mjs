import {catalogueDB} from '../cloud/catalogue.mjs';
import {grWorkId,matchWork,coverFromLinkedWork,leadDescription} from '../cloud/catalogue-wikidata-goodbooks.mjs';
const db=await catalogueDB(),headers={'User-Agent':'Storyloom/10.40 (https://storyloom-cloud.vercel.app/; bibliographic metadata enrichment)','Accept':'application/json'};
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url){const r=await fetch(url,{headers,signal:AbortSignal.timeout(16000),redirect:'error'});if(!r.ok)throw Error('Provider HTTP '+r.status);return r.json();}
const stats=async()=>(await db.execute("SELECT count(*) total,sum(CASE WHEN trim(coalesce(json_extract(data,'$.description'),''))<>'' THEN 1 ELSE 0 END) descriptions,sum(CASE WHEN trim(coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),''))<>'' THEN 1 ELSE 0 END) covers FROM catalogue_works")).rows[0];
const start=Date.now(),before=await stats(),metrics={scanned:0,matched:0,descriptions:0,covers:0,writes:0,conflicts:0,queries:0,providerError:null};
try{
 await db.execute("CREATE TABLE IF NOT EXISTS catalogue_enrichment_cursor (source TEXT PRIMARY KEY,cursor TEXT NOT NULL)");
 for(const mode of ['covers','descriptions']){
 const source='wikidata-goodbooks-v1-'+mode;
 let cursor=String((await db.execute({sql:'SELECT cursor FROM catalogue_enrichment_cursor WHERE source=?',args:[source]})).rows[0]?.cursor||'');
 for(let batch=0;batch<(mode==='covers'?2:9)&&Date.now()-start<105000;batch++){
 const field=mode==='covers'?"coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),'')":"coalesce(json_extract(data,'$.description'),'')";
 const rows=(await db.execute({sql:"SELECT id,title,author_text,data FROM catalogue_works WHERE id>? AND id LIKE 'grw:%' AND trim("+field+")='' ORDER BY id LIMIT 200",args:[cursor]})).rows;
 if(!rows.length)break;
 const ids=rows.map(r=>grWorkId(r.id)).filter(Boolean);if(!ids.length)break;
 const sparql='SELECT ?gr ?item ?title ?author ?article ?ol WHERE { VALUES ?gr { '+ids.map(x=>JSON.stringify(x)).join(' ')+' } ?item wdt:P8383 ?gr; wdt:P50 ?a; rdfs:label ?title. ?a rdfs:label ?author. FILTER(LANG(?title)="en" && LANG(?author)="en") OPTIONAL {?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>.} OPTIONAL {?item wdt:P648 ?ol. FILTER(STRENDS(?ol,"W"))} }';
 const url=new URL('https://query.wikidata.org/sparql');url.searchParams.set('query',sparql);url.searchParams.set('format','json');
 let entries;try{const v=await get(url);metrics.queries++;entries=v.results.bindings.map(r=>Object.fromEntries(Object.entries(r).map(([k,x])=>[k,x.value])));}catch(e){metrics.providerError=e.message;break;}
 const targets=[];for(const row of rows){let b;try{b=JSON.parse(row.data)}catch{continue;}const match=matchWork(row,b,entries);if(match){targets.push({row,b,match});metrics.matched++;}}
 for(let i=0;i<targets.length;i+=15){
 const chunk=targets.slice(i,i+15),articles=chunk.filter(x=>x.match.article&&!String(x.b.description??'').trim());
 let pages=[];
 if(articles.length){const api=new URL('https://en.wikipedia.org/w/api.php');const titles=articles.map(x=>decodeURIComponent(new URL(x.match.article).pathname.slice(6)).replace(/_/g,' '));api.search=new URLSearchParams({action:'query',format:'json',formatversion:'2',prop:'extracts|info|pageprops',inprop:'url',exintro:'1',explaintext:'1',titles:titles.join('|')});try{pages=(await get(api)).query.pages;metrics.queries++;}catch(e){metrics.providerError=e.message;break;}await pause(800);}
 for(const x of chunk){
 let patch={};
 if(x.match.article&&!String(x.b.description??'').trim()){const page=pages.find(p=>p.fullurl===x.match.article);Object.assign(patch,leadDescription(page,x.match)||{});}
 if(!String(x.b.coverUrl||x.b.cover||'').trim()&&x.match.ol){const peer=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id=?',args:['ol:'+x.match.ol]})).rows[0];if(peer){try{Object.assign(patch,coverFromLinkedWork(x.b,{id:peer.id,book:JSON.parse(peer.data)},x.match)||{});}catch{}}}
 if(!patch.coverUrl&&!patch.description)continue;
 const res=await db.execute({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[JSON.stringify({...x.b,...patch}),Date.now(),x.row.id,x.row.data]});
 if(Number(res.rowsAffected)===1){metrics.writes++;if(patch.description)metrics.descriptions++;if(patch.coverUrl)metrics.covers++;}else metrics.conflicts++;
 }}
 if(metrics.providerError)break;metrics.scanned+=rows.length;cursor=rows.at(-1).id;
 await db.execute({sql:'INSERT INTO catalogue_enrichment_cursor(source,cursor) VALUES(?,?) ON CONFLICT(source) DO UPDATE SET cursor=excluded.cursor',args:[source,cursor]});await pause(900);
 }
 if(metrics.providerError)break;
 }
 const gaps=(await db.execute("SELECT substr(id,1,instr(id,':')-1) source,count(*) total,sum(CASE WHEN trim(coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),''))='' THEN 1 ELSE 0 END) missingCovers,sum(CASE WHEN trim(coalesce(json_extract(data,'$.description'),''))='' THEN 1 ELSE 0 END) missingDescriptions FROM catalogue_works GROUP BY source")).rows;
 console.log('WIKIDATA_GOODBOOKS_VERIFIED',JSON.stringify({before,after:await stats(),metrics,gaps}));
}finally{db.close?.();}
