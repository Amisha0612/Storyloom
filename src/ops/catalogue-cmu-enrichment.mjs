import {catalogueDB} from '../cloud/catalogue.mjs';
import {parseCSV} from '../cloud/goodbooks.mjs';
import {writeBatch} from '../cloud/catalogue-cover-backfill.mjs';
import {extractCorpus,indexCorpus,corpusPatch,coverIndex,recoverCover} from '../cloud/catalogue-cmu-enrichment.mjs';
const db=await catalogueDB(),metrics={scanned:0,matched:0,covers:0,descriptions:0,writes:0,conflicts:0};
const counts=async()=> (await db.execute("SELECT count(*) total,sum(CASE WHEN trim(coalesce(json_extract(data,'$.description'),''))<>'' THEN 1 ELSE 0 END) descriptions,sum(CASE WHEN trim(coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),''))<>'' THEN 1 ELSE 0 END) covers FROM catalogue_works")).rows[0];
let source=new Map(),index=new Map(),corpusCount=0;
try{
 const before=await counts();console.log('CMU_ENRICHMENT_BEFORE',JSON.stringify(before));
 try{
 const res=await fetch('https://www.cs.cmu.edu/~dbamman/data/booksummaries.tar.gz',{signal:AbortSignal.timeout(35000)});
 if(!res.ok)throw Error('CMU HTTP '+res.status);
 const data=Buffer.from(await res.arrayBuffer());if(data.length>30*1024*1024)throw Error('Unexpected archive size');
 const corpus=indexCorpus(extractCorpus(data));if(corpus.count<16000||corpus.count>17000)throw Error('Unexpected corpus row count');
 index=corpus.index;corpusCount=corpus.count;console.log('CMU_SOURCE_VERIFIED',JSON.stringify({rows:corpusCount,keys:index.size}));
 }catch(e){console.warn('CMU_SOURCE_UNAVAILABLE',e.message);}
 try{const res=await fetch('https://raw.githubusercontent.com/zygmuntz/goodbooks-10k/master/books.csv',{signal:AbortSignal.timeout(30000)});if(!res.ok)throw Error('HTTP '+res.status);const rows=parseCSV(await res.text());if(rows.length!==10000)throw Error('Unexpected source length');source=new Map(rows.map(x=>['grw:'+x.work_id,x]));}catch(e){console.warn('ISBN_SOURCE_UNAVAILABLE',e.message);}
 const raw=(await db.execute("SELECT id,data FROM catalogue_works WHERE id LIKE 'ol:%' AND json_extract(data,'$.coverUrl') IS NOT NULL")).rows;
 const covers=coverIndex(raw.flatMap(x=>{try{return [{...JSON.parse(x.data),workId:x.id}]}catch{return []}}));
 let cursor='';
 const maxTime=Date.now()+150000;
 while(Date.now()<maxTime){
 const q=await db.execute({sql:"SELECT id,data FROM catalogue_works WHERE id>? AND (trim(coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),''))='' OR trim(coalesce(json_extract(data,'$.description'),''))='') ORDER BY id LIMIT 500",args:[cursor]});
 if(!q.rows.length)break;
 const entries=[];
 for(const item of q.rows){cursor=item.id;metrics.scanned++;let data;try{data=JSON.parse(item.data);}catch{continue;}
 const row={...data,workId:item.id},patch={...recoverCover(row,covers,source.get(item.id)),...corpusPatch(row,index)};
 if(!Object.keys(patch).length)continue;metrics.matched++;if(patch.coverUrl)metrics.covers++;if(patch.description)metrics.descriptions++;entries.push({id:item.id,old:item.data,patch});}
 for(let i=0;i<entries.length;i+=50){const batch=entries.slice(i,i+50);const n=await writeBatch(db,batch);metrics.writes+=n;metrics.conflicts+=batch.length-n;}
 if(metrics.scanned%2500===0||q.rows.length<500)console.log('CMU_ENRICHMENT_PROGRESS',JSON.stringify(metrics));
 }
 console.log('CMU_ENRICHMENT_VERIFIED',JSON.stringify({before,after:await counts(),metrics,corpusCount,sourceRows:source.size,deadlineReached:Date.now()>=maxTime,lastId:cursor}));
}finally{db.close?.();}
