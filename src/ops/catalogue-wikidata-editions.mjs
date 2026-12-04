import {catalogueDB} from '../cloud/catalogue.mjs';
import {matchWork,coverFromLinkedWork,leadDescription} from '../cloud/catalogue-wikidata-goodbooks.mjs';
const db=await catalogueDB(),headers={'User-Agent':'Storyloom/10.40 (https://storyloom-cloud.vercel.app/; bibliographic metadata enrichment)','Accept':'application/json'};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function get(url){const r=await fetch(url,{headers,signal:AbortSignal.timeout(16000),redirect:'error'});if(!r.ok)throw Error('Provider HTTP '+r.status);return r.json();}
const stats=async()=>(await db.execute("SELECT count(*) total,sum(CASE WHEN trim(coalesce(json_extract(data,'$.description'),''))<>'' THEN 1 ELSE 0 END) descriptions,sum(CASE WHEN trim(coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),''))<>'' THEN 1 ELSE 0 END) covers FROM catalogue_works")).rows[0];
const before=await stats(),start=Date.now(),metrics={scanned:0,matched:0,writes:0,covers:0,descriptions:0,conflicts:0,providerError:null};
try{
 await db.execute("CREATE TABLE IF NOT EXISTS catalogue_enrichment_cursor (source TEXT PRIMARY KEY,cursor TEXT NOT NULL)");
 for(const mode of ['covers','descriptions']){
 const source='wikidata-edition-v1-'+mode;let cursor=String((await db.execute({sql:'SELECT cursor FROM catalogue_enrichment_cursor WHERE source=?',args:[source]})).rows[0]?.cursor||'');
 for(let batch=0;batch<(mode==='covers'?2:5)&&Date.now()-start<85000;batch++){
 const field=mode==='covers'?"coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),'')":"coalesce(json_extract(data,'$.description'),'')";
 const rows=(await db.execute({sql:"SELECT id,title,author_text,data FROM catalogue_works WHERE id>? AND id LIKE 'grw:%' AND trim("+field+")='' ORDER BY id LIMIT 100",args:[cursor]})).rows;if(!rows.length)break;
 const targets=rows.flatMap(row=>{try{const b=JSON.parse(row.data),edition=String(b.goodreadsId||'');return /^[1-9]\d*$/.test(edition)?[{row,b,edition}]:[]}catch{return []}});
 if(!targets.length){cursor=rows.at(-1).id;continue;}
 const query='SELECT ?edition ?item ?title ?author ?article ?ol WHERE { VALUES ?edition { '+[...new Set(targets.map(x=>x.edition))].map(x=>JSON.stringify(x)).join(' ')+' } ?version wdt:P2969 ?edition; wdt:P629 ?item. ?item wdt:P50 ?a; rdfs:label ?title. ?a rdfs:label ?author. FILTER(LANG(?title)="en" && LANG(?author)="en") OPTIONAL {?article schema:about ?item; schema:isPartOf <https://en.wikipedia.org/>.} OPTIONAL {?item wdt:P648 ?ol. FILTER(STRENDS(?ol,"W"))} }';
 const url=new URL('https://query.wikidata.org/sparql');url.searchParams.set('query',query);url.searchParams.set('format','json');
 let entries;try{entries=(await get(url)).results.bindings.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,v.value])));}catch(e){metrics.providerError=e.message;break;}
 const candidates=targets.flatMap(x=>{const links=entries.filter(e=>e.edition===x.edition).map(e=>({...e,gr:x.row.id.slice(4)}));const m=matchWork(x.row,x.b,links);return m?[{...x,m}]:[]});
 metrics.matched+=candidates.length;
 for(let i=0;i<candidates.length;i+=15){
 const chunk=candidates.slice(i,i+15),articles=chunk.filter(x=>x.m.article&&!String(x.b.description??'').trim());let pages=[];
 if(articles.length){const api=new URL('https://en.wikipedia.org/w/api.php');api.search=new URLSearchParams({action:'query',format:'json',formatversion:'2',prop:'extracts|info|pageprops',inprop:'url',exintro:'1',explaintext:'1',titles:articles.map(x=>decodeURIComponent(new URL(x.m.article).pathname.slice(6)).replace(/_/g,' ')).join('|')});try{pages=(await get(api)).query.pages}catch(e){metrics.providerError=e.message;break;}await wait(1000);}
 for(const x of chunk){const patch={};if(!String(x.b.description??'').trim()&&x.m.article)Object.assign(patch,leadDescription(pages.find(p=>p.fullurl===x.m.article),x.m)||{});
 if(!String(x.b.coverUrl||x.b.cover||'').trim()&&x.m.ol){const peer=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id=?',args:['ol:'+x.m.ol]})).rows[0];if(peer)try{Object.assign(patch,coverFromLinkedWork(x.b,{id:peer.id,book:JSON.parse(peer.data)},x.m)||{});}catch{}}
 if(!patch.coverUrl&&!patch.description)continue;
 const result=await db.execute({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[JSON.stringify({...x.b,...patch}),Date.now(),x.row.id,x.row.data]});
 if(Number(result.rowsAffected)===1){metrics.writes++;if(patch.coverUrl)metrics.covers++;if(patch.description)metrics.descriptions++;}else metrics.conflicts++;
 }}
 if(metrics.providerError)break;metrics.scanned+=rows.length;cursor=rows.at(-1).id;await db.execute({sql:'INSERT INTO catalogue_enrichment_cursor(source,cursor) VALUES(?,?) ON CONFLICT(source) DO UPDATE SET cursor=excluded.cursor',args:[source,cursor]});await wait(1000);
 }
 if(metrics.providerError)break;
 }
 // Read-only shortlist of public catalogue identities to guide a targeted, human-checked enrichment batch.
 const gaps=(await db.execute("SELECT id,title,author_text FROM catalogue_works WHERE trim(coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),''))='' ORDER BY id LIMIT 35")).rows;
 const descriptions=(await db.execute("SELECT id,title,author_text FROM catalogue_works WHERE trim(coalesce(json_extract(data,'$.description'),''))='' AND id LIKE 'grw:%' ORDER BY CAST(substr(id,5) AS INTEGER) LIMIT 50")).rows;
 for(const x of [...gaps,...descriptions])console.log('PUBLIC_CATALOGUE_GAP',JSON.stringify({id:x.id,title:x.title,author:x.author_text}));
 console.log('WIKIDATA_EDITION_VERIFIED',JSON.stringify({before,after:await stats(),metrics}));
}finally{db.close?.()}
