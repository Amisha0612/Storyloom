import {catalogueDB} from '../cloud/catalogue.mjs';
import {parseCSV} from '../cloud/goodbooks.mjs';
import {makePatch,writeBatch} from '../cloud/catalogue-cover-backfill.mjs';
import {extraSynopsis} from '../cloud/catalogue-synopsis-batch.mjs';
import {additionalSynopsis,summaries} from '../cloud/catalogue-synopsis-next.mjs';
import {selectIncomplete} from '../cloud/catalogue-enrichment-selection.mjs';
const db=await catalogueDB();
const counts=async()=> (await db.execute("SELECT count(*) total,sum(CASE WHEN trim(coalesce(json_extract(data,'$.description'),''))<>'' THEN 1 ELSE 0 END) descriptions,sum(CASE WHEN trim(coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),''))<>'' THEN 1 ELSE 0 END) covers FROM catalogue_works")).rows[0];
let source=new Map();const metrics={scanned:0,candidates:0,covers:0,descriptions:0,writes:0,conflicts:0};
try{
 const before=await counts();console.log('COVER_RESUME_BEFORE',JSON.stringify(before));
 if(Number(before.covers)<Number(before.total)){
 try{const r=await fetch('https://raw.githubusercontent.com/zygmuntz/goodbooks-10k/master/books.csv',{signal:AbortSignal.timeout(30000)});if(!r.ok)throw Error('HTTP '+r.status);const records=parseCSV(await r.text());if(records.length!==10000||!Object.hasOwn(records[0],'image_url'))throw Error('Invalid dataset');source=new Map(records.map(x=>['grw:'+x.work_id,x]));}catch(e){console.warn('COVER_SOURCE_DEFERRED',e.message);}
 }
 let cursor='';
 for(;;){
 const q=await db.execute({sql:selectIncomplete,args:[cursor]});
 if(!q.rows.length)break;
 const entries=[];
 for(const item of q.rows){cursor=item.id;metrics.scanned++;let data;try{data=JSON.parse(item.data);}catch{continue;}const row={...data,workId:item.id},patch={...additionalSynopsis(row),...extraSynopsis(row),...makePatch(row,source.get(item.id))};if(!Object.keys(patch).length)continue;metrics.candidates++;if(patch.coverUrl)metrics.covers++;if(patch.description)metrics.descriptions++;entries.push({id:item.id,old:item.data,patch});}
 for(let i=0;i<entries.length;i+=50){const batch=entries.slice(i,i+50);const n=await writeBatch(db,batch);metrics.writes+=n;metrics.conflicts+=batch.length-n;}
 console.log('COVER_RESUME_PROGRESS',JSON.stringify(metrics));
 }
 console.log('COVER_RESUME_VERIFIED',JSON.stringify({before,after:await counts(),metrics,newEditorialTitles:summaries.length,sourceRows:source.size}));
}finally{db.close?.();}
