import {catalogueDB,catalogueCounts} from '../cloud/catalogue.mjs';
import {audit} from '../cloud/catalogue-quality.mjs';
const cap=Number(process.argv[2]||100000);if(!Number.isSafeInteger(cap)||cap<1||cap>100000)throw Error('Audit limit must be 1..100000');
const db=await catalogueDB();
try{
 const before=await catalogueCounts(db),rows=[];let after='';
 while(rows.length<cap){
 const result=await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT ?',args:[after,Math.min(500,cap-rows.length)]});
 if(!result.rows.length)break;
 for(const r of result.rows){const data=JSON.parse(r.data);rows.push({...data,workId:r.id});after=r.id;}
 }
 console.log(JSON.stringify({before,scanned:rows.length,...audit(rows),writes:0}));
}finally{db.close?.();}
