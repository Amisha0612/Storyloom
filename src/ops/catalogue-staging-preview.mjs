// Dry-run only. Prepare Open Library staging records for the existing shared catalogue.
import {DatabaseSync} from 'node:sqlite';
const [file,offset='0',max='500']=process.argv.slice(2);
const after=Number(offset),limit=Number(max);
if(!file||!Number.isSafeInteger(after)||after<0||!Number.isSafeInteger(limit)||limit<1||limit>5000)throw Error('Usage: node ops/catalogue-staging-preview.mjs staging.sqlite [cursor] [limit]');
const db=new DatabaseSync(file,{readOnly:true});
try{
 const input=db.prepare("SELECT rowid cursor,source_key,title FROM uc_works WHERE rowid>? ORDER BY rowid LIMIT ?").all(after,limit);
 const eligible=input.filter(w=>/^\/works\/OL\d+W$/.test(w.source_key)&&String(w.title||'').trim());
 console.log(JSON.stringify({scanned:input.length,eligible:eligible.length,nextCursor:input.at(-1)?.cursor??after,mode:'dry-run',writes:0}));
}finally{db.close();}
