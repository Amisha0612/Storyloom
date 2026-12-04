import {catalogueDB,catalogueCounts,storeWorks} from '../cloud/catalogue.mjs';
import {normalizeGoodbooks,parseCSV,ATTRIBUTION} from '../cloud/goodbooks.mjs';
import {readFileSync} from 'node:fs';
try{
 const db=await catalogueDB();
 const count=async()=>Number((await db.execute("SELECT count(*) n FROM catalogue_works WHERE id LIKE 'grw:%'")).rows[0].n);
 const before=await count();if(before>=9900){console.log('GOODBOOKS_ALREADY_IMPORTED',before,JSON.stringify(await catalogueCounts(db)));process.exit(0);}
 const file=process.argv.find(x=>x.endsWith('.csv'));
 const csv=file?readFileSync(file,'utf8'):await(async()=>{const r=await fetch('https://raw.githubusercontent.com/zygmuntz/goodbooks-10k/master/books.csv',{signal:AbortSignal.timeout(45000)});if(!r.ok)throw Error('Dataset HTTP '+r.status);return r.text();})();
 const records=parseCSV(csv).map(normalizeGoodbooks).filter(Boolean);
 if(records.length<9900||records.length>10000)throw Error('Unexpected dataset record count '+records.length);
 console.log('GOODBOOKS_VALIDATED',records.length,ATTRIBUTION.license);
 const existing=new Set((await db.execute("SELECT id FROM catalogue_works WHERE id LIKE 'grw:%'")).rows.map(r=>r.id));
 const missing=records.filter(r=>!existing.has(r.row.workId));
 for(let i=0;i<missing.length;i+=600){await storeWorks(db,missing.slice(i,i+600));if(i%2400===0)console.log('GOODBOOKS_IMPORT_PROGRESS',await count());}
 console.log('GOODBOOKS_IMPORT_VERIFIED',await count(),JSON.stringify(await catalogueCounts(db)));
}catch(e){console.log('GOODBOOKS_IMPORT_INCOMPLETE',e.code||e.name,String(e.message||'').replace(/https?:\/\/[^\s]+/g,'[url]').slice(0,180));}
