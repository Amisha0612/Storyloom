import {DatabaseSync} from 'node:sqlite';
import {catalogueDB,catalogueCounts,storeWorks} from '../cloud/catalogue.mjs';
import {planBulk} from '../cloud/catalogue-batch-plan.mjs';
const [file,...flags]=process.argv.slice(2);
const num=(key,d)=>Number(flags.find(x=>x.startsWith(key+'='))?.split('=')[1]??d);
const after=num('--after',0),limit=num('--limit',1000),apply=flags.includes('--apply');
if(!file||!Number.isSafeInteger(after)||after<0||!Number.isSafeInteger(limit)||limit<1||limit>5000)throw Error('Usage: node ops/catalogue-staging-bridge.mjs staging.sqlite [--after=0] [--limit=1000] [--apply]');
const staging=new DatabaseSync(file,{readOnly:true});let db;
try{
 const rows=staging.prepare("SELECT w.rowid cursor,w.source_key,w.title,w.first_year,(SELECT json_group_array(json_object('key',s.source_key,'name',a.name)) FROM uc_work_authors l JOIN uc_authors a ON a.id=l.author_id JOIN uc_source_records s ON s.entity_id=a.id AND s.source='openlibrary' WHERE l.work_id=w.id) credits,(SELECT json_group_array(DISTINCT i.isbn) FROM uc_editions e JOIN uc_isbns i ON i.edition_id=e.id WHERE e.work_id=w.id) isbns FROM uc_works w WHERE w.rowid>? ORDER BY w.rowid LIMIT ?").all(after,limit);
 db=await catalogueDB();const before=await catalogueCounts(db);const plan=await planBulk(rows,db);let submitted=0;
 if(apply)for(let i=0;i<plan.fresh.length;i+=100){await storeWorks(db,plan.fresh.slice(i,i+100));submitted+=plan.fresh.slice(i,i+100).length;}
 console.log(JSON.stringify({before,after:apply?await catalogueCounts(db):before,scanned:plan.scanned,invalid:plan.invalid,duplicateInput:plan.duplicateInput,existing:plan.existing.length,conflicts:plan.conflicts.length,eligible:plan.fresh.length,submitted,nextCursor:rows.at(-1)?.cursor??after,mode:apply?'apply':'dry-run'}));
}finally{staging.close();db?.close?.();}
