import {catalogueDB,catalogueCounts,normalizeGutenberg,storeWorks,fold} from './cloud/catalogue.mjs';
import {gunzipSync} from 'node:zlib';
import assert from 'node:assert/strict';
function parseCSV(s){const out=[];let row=[],v='',quoted=false;for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(v);v='';}else if(c==='\n'&&!quoted){row.push(v.replace(/\r$/,''));out.push(row);row=[];v='';}else v+=c;}if(v||row.length){row.push(v);out.push(row);}const head=out.shift().map(x=>x.replace(/^\uFEFF/,''));return out.map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]||''])));}
const urls=['https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv.gz','https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv'];
let input,source;
for(const url of urls){try{const res=await fetch(url,{signal:AbortSignal.timeout(35000),headers:{'User-Agent':'Storyloom catalogue metadata import'}});if(!res.ok)throw Error('HTTP '+res.status);const bytes=Buffer.from(await res.arrayBuffer());if(bytes.length>40000000)throw Error('Feed exceeds safe limit');input=(bytes[0]===31&&bytes[1]===139?gunzipSync(bytes):bytes).toString('utf8');if(!/^(\uFEFF)?"?Text#"?[,;]/.test(input))throw Error('Unexpected feed header');source=url;break;}catch(e){console.log('CATALOGUE_EXPANSION_FEED_ATTEMPT',url,String(e.message));}}
assert(input,'Official bulk feed unavailable');
const raw=parseCSV(input);
const rank=r=>{const tags=[r.Subjects,r.Bookshelves,r.Title].join(' ');return /love stories|romance|romantic|fantasy|fairy tales|detective|mystery|thriller|crime|ghost stories|gothic fiction|horror|suspense/i.test(tags)?2:/adventure|science fiction|historical fiction|fiction/i.test(tags)?1:0;};
const eligible=raw.filter(r=>Number(r['Text#'])>0&&Number(r['Text#'])<=75000&&r.Type==='Text'&&String(r.Language).trim()==='en'&&r.Title&&r.Authors&&!/anonymous|various|unknown/i.test(r.Authors)&&rank(r)>0&&!/^(?:the )?(?:complete works|collected works|works of|poems|poetry|index|catalogue|catalog|dictionary|encyclopedia)\b/i.test(r.Title)&&!/periodicals|juvenile literature|juvenile fiction|children's literature/i.test(r.Subjects||''));
const cohort=eligible.sort((a,b)=>rank(b)-rank(a)||Number(b['Text#'])-Number(a['Text#'])).slice(0,3500);
assert(cohort.length>=1000,'Unexpectedly small source cohort');
const db=await catalogueDB();
const counts=await catalogueCounts(db);
console.log('CATALOGUE_EXPANSION_BEFORE',JSON.stringify({counts,feedRows:raw.length,cohort:cohort.length,source}));
let after='',existingTitles=new Set(),existingIds=new Set();
while(true){const rows=(await db.execute({sql:'SELECT id,title FROM catalogue_works WHERE id>? ORDER BY id LIMIT 1000',args:[after]})).rows;if(!rows.length)break;for(const row of rows){existingIds.add(row.id);existingTitles.add(fold(row.title));after=row.id;}}
const fresh=[];let skipped=0,invalid=0;
for(const record of cohort){const row=normalizeGutenberg(record);if(!row||!row.title||!row.author||!row.workId||!/^.{2,200}$/.test(String(row.workId))){invalid++;continue;}const key=fold(row.title);if(!key||existingTitles.has(key)||existingIds.has(row.workId)){skipped++;continue;}fresh.push(row);existingTitles.add(key);existingIds.add(row.workId);}
console.log('CATALOGUE_EXPANSION_PLAN',JSON.stringify({eligible:eligible.length,cohort:cohort.length,fresh:fresh.length,skipped,invalid,sampleFields:fresh[0]?Object.keys(fresh[0]):[]}));
assert(invalid<cohort.length/10,'Source normalization is incompatible');
let verified=0;
try{for(let i=0;i<fresh.length;i+=100){const batch=fresh.slice(i,i+100);await storeWorks(db,batch);const ids=batch.map(x=>x.workId);const actual=(await db.execute({sql:'SELECT id,title,author_text FROM catalogue_works WHERE id IN ('+ids.map(()=>'?').join(',')+')',args:ids})).rows;const matched=actual.filter(x=>batch.some(y=>y.workId===x.id&&fold(y.title)===fold(x.title)&&fold(y.author)===fold(x.author_text))).length;verified+=matched;console.log('CATALOGUE_EXPANSION_BATCH',JSON.stringify({submitted:i+batch.length,verified,total:fresh.length}));assert.equal(matched,batch.length,'Batch read-back mismatch');}
const final=await catalogueCounts(db);console.log('CATALOGUE_EXPANSION_COMPLETE',JSON.stringify({before:counts,after:final,verified,skipped,invalid,source}));}
finally{db.close?.();}
