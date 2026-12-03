import {duplicateCandidates} from './cloud/catalogue-duplicate-audit.mjs';
import {catalogueDB} from './cloud/catalogue.mjs';
import {writeFile} from 'node:fs/promises';

// Read-only audit of the existing shared catalogue. No user library or DB mutation.
const db=await catalogueDB();
const rows=[];
let cursor='', malformed=0;
try {
 for(;;){
  const result=await db.execute({sql:'SELECT id,title,author_text,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT 500',args:[cursor]});
  if(!result.rows.length)break;
  for(const r of result.rows){
   try {
    const data=JSON.parse(r.data);
    rows.push({...data,id:String(r.id),title:data.title||r.title,author:data.author||r.author_text});
   } catch {malformed++;}
  }
  const next=String(result.rows.at(-1).id);
  if(next<=cursor)throw new Error('Catalogue cursor did not advance');
  cursor=next;
 }
 const candidates=duplicateCandidates(rows);
 const report={generatedAt:new Date().toISOString(),scanned:rows.length+malformed,malformed,candidatePairs:candidates.length,candidates};
 const path=process.argv[2]||'catalogue-duplicate-report.json';
 await writeFile(path,JSON.stringify(report,null,2),{flag:'wx'});
 console.log(JSON.stringify({scanned:report.scanned,malformed,candidatePairs:report.candidatePairs,report:path}));
} finally {if(typeof db.close==='function')await db.close();}
