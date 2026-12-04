import {createReadStream} from 'node:fs';
import {createGunzip} from 'node:zlib';
import {createInterface} from 'node:readline';
import {catalogueDB} from '../cloud/catalogue.mjs';
import {createTargets,collectEdition,matchTarget,parseDumpLine,applyPatch} from '../cloud/catalogue-enrichment.mjs';
const arg=k=>process.argv.find(x=>x.startsWith('--'+k+'='))?.slice(k.length+3);
const apply=process.argv.includes('--apply'),limit=Number(arg('limit')||100000);
if(!arg('editions')||!arg('works')||!arg('authors')||!Number.isSafeInteger(limit)||limit<1||limit>100000)throw Error('Supply local --editions= --works= --authors= dumps, optional --approved-descriptions= JSONL and --apply. Dry run by default.');
async function* lines(file){const input=createReadStream(file);const stream=file.endsWith('.gz')?input.pipe(createGunzip()):input;for await(const line of createInterface({input:stream,crlfDelay:Infinity}))yield line;}
async function scan(file,fn){let n=0,bad=0;for await(const line of lines(file)){const r=parseDumpLine(line);if(r)fn(r);else bad++;n++;if(n%1000000===0)console.log('DUMP_PROGRESS',file.split('/').at(-1),n,bad);}return {rows:n,bad};}
const db=await catalogueDB();
try{
 const records=[],originals=new Map();let after='';
 while(records.length<limit){const r=await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT ?',args:[after,Math.min(500,limit-records.length)]});if(!r.rows.length)break;for(const x of r.rows){after=x.id;try{records.push({...JSON.parse(x.data),workId:x.id});originals.set(x.id,x.data);}catch{}}}
 const index=createTargets(records),links=new Map();
 const ed=await scan(arg('editions'),({data})=>collectEdition(index,links,data));
 const requested=new Set([...index.works.keys(),...[...links.values()].flatMap(m=>[...m.keys()])]),works=new Map(),authorKeys=new Set();
 const wo=await scan(arg('works'),({key,data})=>{if(!requested.has(key))return;works.set(key,data);for(const a of data.authors||[]){const k=a?.author?.key||a?.key;if(k)authorKeys.add(k);}});
 const authors=new Map(),au=await scan(arg('authors'),({key,data})=>{if(authorKeys.has(key)&&data.name)authors.set(key,data.name);});
 const approved=new Map();if(arg('approved-descriptions'))for await(const line of lines(arg('approved-descriptions'))){try{const row=JSON.parse(line);if(row.workKey)approved.set(row.workKey,row);}catch{}}
 const metrics={targets:records.length,eligible:0,ambiguous:0,unmatched:0,matchedNoMetadata:0,coverCandidates:0,descriptions:0,applied:0,concurrentChanges:0};
 for(const row of records){const match=matchTarget(row,links.get(row.workId),works,authors,approved);if(match.status==='ambiguous'){metrics.ambiguous++;continue;}if(match.status==='unmatched'){metrics.unmatched++;continue;}if(match.status!=='eligible'){metrics.matchedNoMetadata++;continue;}metrics.eligible++;if(match.patch.coverUrl)metrics.coverCandidates++;if(match.patch.description)metrics.descriptions++;if(apply){if(await applyPatch(db,row.workId,originals.get(row.workId),match.patch))metrics.applied++;else metrics.concurrentChanges++;}}
 console.log('CATALOGUE_ENRICHMENT_BATCH',JSON.stringify({mode:apply?'apply':'dry-run',metrics,editions:ed,works:wo,authors:au}));
}finally{db.close?.();}
