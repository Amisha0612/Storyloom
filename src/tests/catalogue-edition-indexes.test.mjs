import test from 'node:test';import assert from 'node:assert/strict';import {DatabaseSync} from 'node:sqlite';import {readFileSync} from 'node:fs';
const query="SELECT id,data FROM catalogue_works WHERE CAST(json_extract(data,'$.goodreadsId') AS TEXT)=? UNION SELECT w.id,w.data FROM catalogue_works w JOIN catalogue_identifiers i ON i.work_id=w.id WHERE i.value=? AND (lower(i.kind) LIKE '%goodreads%' OR lower(i.kind)='gr') LIMIT 3";
const migration=readFileSync(new URL('../ops/catalogue-edition-indexes.sql',import.meta.url),'utf8');
test('indexes preserve legacy matches, duplicate ambiguity, and miss results while avoiding table scans',()=>{
 const db=new DatabaseSync(':memory:');try{
 db.exec('CREATE TABLE catalogue_works(id TEXT PRIMARY KEY,data TEXT NOT NULL);CREATE TABLE catalogue_identifiers(kind TEXT,value TEXT,work_id TEXT,PRIMARY KEY(kind,value,work_id));');
 const add=db.prepare('INSERT INTO catalogue_works VALUES (?,?)'),id=db.prepare('INSERT INTO catalogue_identifiers VALUES (?,?,?)');
 for(let i=0;i<2000;i++){add.run('w'+i,JSON.stringify({goodreadsId:String(i+1000)}));id.run('goodreads_book',String(i+1000),'w'+i);}
 add.run('legacy',JSON.stringify({goodreadsId:42}));add.run('only-identifier','{}');id.run('gr','43','only-identifier');add.run('ambiguous','{}');id.run('goodreads_legacy','42','ambiguous');
 const ids=['1000','42','43','999999'];const run=()=>ids.map(x=>db.prepare(query).all(x,x));const before=run();const planBefore=db.prepare('EXPLAIN QUERY PLAN '+query).all('1000','1000').map(x=>x.detail);
 db.exec(migration);db.exec(migration);const after=run();const planAfter=db.prepare('EXPLAIN QUERY PLAN '+query).all('1000','1000').map(x=>x.detail);
 assert.deepEqual(after,before);assert.equal(after[1].length,2);assert.equal(after[2].length,1);assert.equal(after[3].length,0);assert.ok(planAfter.some(x=>x.includes('catalogue_works_goodreads_json_idx')));assert.ok(planAfter.some(x=>x.includes('catalogue_identifiers_value_kind_work_idx')));console.log('PLAN_BEFORE',planBefore);console.log('PLAN_AFTER',planAfter);
 }finally{db.close();}
});
