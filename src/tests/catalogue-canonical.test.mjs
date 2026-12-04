import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {canonicalResults,repairCanonicalMetadata} from '../cloud/catalogue-canonical.mjs';

function fixture() {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE catalogue_works(id TEXT PRIMARY KEY,title_key TEXT,author_text TEXT,data TEXT,updated_at INTEGER);
    CREATE TABLE catalogue_work_aliases(alias_id TEXT PRIMARY KEY,canonical_id TEXT);
    CREATE TABLE catalogue_merge_plan(duplicate_id TEXT PRIMARY KEY,canonical_id TEXT);
    CREATE TABLE catalogue_identifiers(kind TEXT,value TEXT,work_id TEXT);`);
  const work=(id,author,metadata)=>db.prepare('INSERT INTO catalogue_works VALUES (?,?,?,?,1)').run(id,'the gate',author,JSON.stringify({workId:id,title:'The Gate',author,...metadata}));
  work('a','S. Lee',{coverUrl:'https://example.org/original'});
  work('b','S. Lee',{description:'Edition synopsis',descriptionLicense:'CC0',coverUrl:'https://example.org/alternate'});
  work('c','Another Author',{description:'Another work'});
  work('d','S. Lee',{description:'Independent edition'});
  for (const id of ['b','c','d']) {
    db.prepare('INSERT INTO catalogue_merge_plan VALUES (?,?)').run(id,'a');
    db.prepare('INSERT INTO catalogue_work_aliases VALUES (?,?)').run(id,'a');
  }
  for (const id of ['a','b','c']) db.prepare('INSERT INTO catalogue_identifiers VALUES (?,?,?)').run('isbn','9780141439518',id);
  const execute=async input=>{
    const {sql,args=[]}=typeof input==='string'?{sql:input}:input;
    const stmt=db.prepare(sql);
    return sql.trimStart().startsWith('SELECT')?{rows:stmt.all(...args)}:{rowsAffected:stmt.run(...args).changes};
  };
  return {db,execute,transaction:async()=>{db.exec('BEGIN IMMEDIATE');return {execute,commit:async()=>db.exec('COMMIT'),rollback:async()=>db.exec('ROLLBACK'),close(){}};}};
}

test('only reviewed matching works share a result and older work IDs remain readable',async()=>{
  const db=fixture();
  try {
    const data=await canonicalResults({rows:['b','a','c','d'].map(workId=>({workId})),more:true},db);
    assert.deepEqual(data.rows.map(row=>row.workId),['a','c','d']);
    assert.equal(data.more,true);
    assert.equal(db.db.prepare('SELECT count(*) AS n FROM catalogue_works').get().n,4);
  } finally {db.db.close();}
});

test('committed repairs preserve existing fields and attribution and are idempotent',async()=>{
  const db=fixture();
  try {
    assert.deepEqual(await repairCanonicalMetadata(db),{pairs:1,writes:1});
    assert.deepEqual(await repairCanonicalMetadata(db),{pairs:1,writes:0});
    const value=JSON.parse(db.db.prepare("SELECT data FROM catalogue_works WHERE id='a'").get().data);
    assert.deepEqual([value.description,value.descriptionLicense,value.coverUrl],['Edition synopsis','CC0','https://example.org/original']);
  } finally {db.db.close();}
});
