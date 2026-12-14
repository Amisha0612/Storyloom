import {readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRemoteClient} from '../cloud/turso-db.mjs';
import {fold} from '../cloud/catalogue.mjs';
const rules=JSON.parse(readFileSync(new URL('./atlas-turso-evidence.json',import.meta.url),'utf8'));
const key=r=>fold(r.name)+'|'+fold(r.author);
const indexes={catalogue_term_work_idx:'catalogue_terms(work_id,term)',catalogue_identifier_work_idx:'catalogue_identifiers(work_id,kind,value)',catalogue_identifiers_value_kind_work_idx:'catalogue_identifiers(value,kind,work_id)',catalogue_works_goodreads_json_idx:"catalogue_works(CAST(json_extract(data,'$.goodreadsId') AS TEXT))"};
const S=(sql,args=[])=>({sql,args});
const marks=a=>a.map(()=>'?').join(',');
const mainRules=rules.filter(r=>r.reviewState==='addressed');
export async function migrate(db,{apply=false}={}){
 const tx=await db.transaction(apply?'write':'read');let committed=false;
 try{
  const [schema,invalid,totals]=await tx.batch([S("SELECT name,type,sql FROM sqlite_master WHERE name IN ('catalogue_works','catalogue_terms','catalogue_identifiers','catalogue_atlas_evidence',"+marks(Object.keys(indexes))+")",Object.keys(indexes)),S('SELECT id FROM catalogue_works WHERE NOT json_valid(data) LIMIT 1'),S('SELECT count(*) AS count FROM catalogue_works')]);
  if(invalid.rows.length)throw Error('Invalid catalogue JSON; no changes applied');
  const found=new Map(schema.rows.map(x=>[x.name,x]));
  for(const table of ['catalogue_works','catalogue_terms','catalogue_identifiers'])if(found.get(table)?.type!=='table')throw Error('Unexpected catalogue schema');
  // Refuse same-name indexes with different definitions; do not silently replace them.
  const norm=s=>String(s).toLowerCase().replace(/if not exists|[\s"`]/g,'');
  for(const [n,s] of Object.entries(indexes))if(found.has(n)&&norm(found.get(n).sql)!==norm('CREATE INDEX '+n+' ON '+s))throw Error('Conflicting index '+n);
  const targets=[];
  for(const r of mainRules)for(const title of r.main||[]){const position=r.numbers?.[title];if(typeof position==='number'&&Number.isFinite(position))targets.push({title:fold(title),author:fold(r.author),series:r.name,position});}
  const titles=[...new Set(targets.map(t=>t.title))];
  const rows=(await tx.execute(S('SELECT id,title_key,author_text,data FROM catalogue_works WHERE title_key IN ('+marks(titles)+')',titles))).rows;
  const updates=[],held=[],unmatched=[];
  for(const t of targets){const matches=rows.filter(x=>x.title_key===t.title&&fold(x.author_text)===t.author);if(matches.length!==1){(matches.length?held:unmatched).push(t);continue;}const row=matches[0],data=JSON.parse(row.data);if((data.workId&&data.workId!==row.id)||fold(data.title)!==t.title||fold(data.author)!==t.author){held.push(t);continue;}const old=data.seriesHint;const desired={name:t.series,position:t.position,verification:'reviewed-bibliography'};
   if(old!=null&&(!old||typeof old!=='object'||fold(old.name)!==fold(t.series)||Number(old.position)!==t.position)){held.push(t);continue;}
   if(old?.verification===desired.verification||old!=null&&!['unverified-title-label','',undefined].includes(old.verification))continue;
   updates.push({id:row.id,before:row.data,after:JSON.stringify({...data,seriesHint:{...old,...desired}})});
  }
  if(new Set(updates.map(x=>x.id)).size!==updates.length)throw Error('Overlapping catalogue targets');
  const report={mode:apply?'apply':'dry-run',catalogueWorks:totals.rows[0].count,indexesToCreate:Object.keys(indexes).filter(n=>!found.has(n)),addressedEvidence:mainRules.length,heldEvidence:rules.length-mainRules.length,matchedBookUpdates:updates.length,ambiguousOrConflictingBooks:held,unmatchedBooks:unmatched};
  if(!apply){await tx.rollback();return report;}
  // Dedicated public evidence history; no account or library tables touched.
  await tx.batch([...Object.entries(indexes).map(([n,s])=>S('CREATE INDEX IF NOT EXISTS '+n+' ON '+s)),S('CREATE TABLE IF NOT EXISTS catalogue_atlas_evidence (series_key TEXT NOT NULL, revision TEXT NOT NULL, review_state TEXT NOT NULL, evidence TEXT NOT NULL, PRIMARY KEY(series_key,revision))'),S('CREATE TABLE IF NOT EXISTS catalogue_atlas_hint_backup (revision TEXT NOT NULL, work_id TEXT NOT NULL, prior_data TEXT NOT NULL, applied_data TEXT NOT NULL, PRIMARY KEY(revision,work_id))')]);
  const revision='2026-12-10-atlas-17-v1';
  await tx.batch(rules.map(r=>S('INSERT OR IGNORE INTO catalogue_atlas_evidence(series_key,revision,review_state,evidence) VALUES(?,?,?,?)',[key(r),revision,r.reviewState,JSON.stringify(r)])));
  if(updates.length){const out=await tx.batch(updates.flatMap(u=>[S('INSERT OR IGNORE INTO catalogue_atlas_hint_backup(revision,work_id,prior_data,applied_data) VALUES(?,?,?,?)',[revision,u.id,u.before,u.after]),S('UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',[u.after,Date.now(),u.id,u.before])]));if(updates.some((_,i)=>out[i*2+1].rowsAffected!==1))throw Error('Concurrent metadata change; rollback');}
  const [verified,ev,works]=await tx.batch([S('SELECT name FROM sqlite_master WHERE type=\'index\' AND name IN ('+marks(Object.keys(indexes))+')',Object.keys(indexes)),S('SELECT series_key,evidence FROM catalogue_atlas_evidence WHERE revision=?',[revision]),S('SELECT count(*) AS count FROM catalogue_works')]);
  if(verified.rows.length!==Object.keys(indexes).length||ev.rows.length!==rules.length||rules.some(r=>ev.rows.find(x=>x.series_key===key(r))?.evidence!==JSON.stringify(r))||works.rows[0].count!==report.catalogueWorks)throw Error('Readback mismatch; rollback');
  if(updates.length){const read=(await tx.execute(S('SELECT id,data FROM catalogue_works WHERE id IN ('+marks(updates)+')',updates.map(u=>u.id)))).rows;if(updates.some(u=>read.find(x=>x.id===u.id)?.data!==u.after))throw Error('Book readback mismatch; rollback');}
  await tx.commit();committed=true;return {...report,committed:true,indexesVerified:verified.rows.length,evidenceVerified:ev.rows.length};
 }catch(e){if(!committed)try{await tx.rollback()}catch{}throw e;}finally{tx.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){const apply=process.argv.includes('--apply');if(process.argv.slice(2).some(a=>a!=='--apply'))throw Error('Usage: node ops/atlas-turso-migrate.mjs [--apply]');const db=await createRemoteClient();try{console.log(JSON.stringify(await migrate(db,{apply}),null,2))}finally{db.close()}}
