import test from 'node:test';import assert from 'node:assert/strict';
import {createLocalCatalogue} from '../qa/local-catalogue-fixture.mjs';
const request=(fn,url,headers={},method='GET')=>new Promise((resolve,reject)=>{const res={writeHead(status,headers){this.status=status;this.headers=headers;},end(body){resolve({status:this.status,headers:this.headers,body:JSON.parse(body)});}};Promise.resolve(fn({url,method,headers},res)).catch(reject);});
const list='/api/catalogue?q=Fixture+Fantasy&view=list&page=0&expand=0';
test('production catalogue handler runs against isolated fixture; list, exact detail, author, pagination, collection projection',async()=>{const f=await createLocalCatalogue();try{const a=await request(f.catalogue,list);assert.equal(a.status,200);assert.equal(a.body.rows.length,24);assert.equal(a.body.more,true);assert.ok(a.body.rows.every(x=>!('description' in x)));const b=await request(f.catalogue,list.replace('page=0','page=1'));assert.equal(b.body.rows.length,6);assert.ok(b.body.rows.every(x=>!a.body.rows.some(y=>y.workId===x.workId)));const id=a.body.rows[0].workId;const d=await request(f.catalogue,'/api/catalogue?workId='+encodeURIComponent(id));assert.equal(d.body.book.workId,id);assert.ok(d.body.book.description.length>100);const c=await request(f.collections,'/api/collection-books?ids='+encodeURIComponent(id));assert.equal(c.body.rows[0].workId,id);assert.equal('description' in c.body.rows[0],false);const author=await request(f.catalogue,'/api/catalogue?q=Fixture+Author+1&mode=author&view=list&expand=0');assert.equal(author.body.rows.length,24);assert.ok(author.body.rows.every(r=>r.author==='Fixture Author 1'));}finally{f.close();}});
test('repeat anonymous lists avoid database reads and manual refresh forces processing',async()=>{const f=await createLocalCatalogue();try{const start=f.metrics();const a=await request(f.catalogue,list);const after=f.metrics();assert.ok(after.reads>start.reads);assert.equal(a.headers['Cache-Control'],'public, max-age=15');const b=await request(f.catalogue,list);assert.deepEqual(a.body,b.body);assert.deepEqual(f.metrics(),after);const priv=await request(f.catalogue,list,{authorization:'Bearer test'});assert.equal(priv.headers['Cache-Control'],'no-store');assert.ok(f.metrics().reads>after.reads);const before=f.metrics();const fresh=await request(f.catalogue,list+'&refresh=1');assert.equal(fresh.headers['Cache-Control'],'no-store');assert.ok(f.metrics().searches>before.searches);console.log('LOCAL_FIXTURE_READS',JSON.stringify({first:after.reads-start.reads,repeat:0,refresh:f.metrics().reads-before.reads}));}finally{f.close();}});
test('malformed requests and missing details fail without leaking fixture internals',async()=>{const f=await createLocalCatalogue();try{for(const url of ['/api/catalogue?q=a&view=list','/api/catalogue?workId=bad%20id','/api/catalogue?workId=fixture:missing']){const r=await request(f.catalogue,url);assert.ok([400,404].includes(r.status));assert.equal(r.headers['Cache-Control'],'no-store');}assert.equal((await request(f.catalogue,list,{},'POST')).status,405);}finally{f.close();}});

test('persistent cache preserves newly indexed books', async()=>{
 const {searchCatalogue,querySpec}=await import('../cloud/catalogue.mjs');
 const indexed={workId:'fixture:new',title:'Fixture Fantasy New',author:'Fixture Author'};
 const cached={workId:'fixture:cached',title:'Fixture Fantasy Cached',author:'Fixture Author'};
 const db={execute:async entry=>{
  const sql=typeof entry==='string'?entry:entry.sql;
  if(sql.includes('SELECT result FROM catalogue_queries')){
   return {rows:[{result:JSON.stringify({rows:[cached],more:false})}]};
  }
  return {rows:[{data:JSON.stringify(indexed)}]};
 }};
 const result=await searchCatalogue(db,querySpec('Fixture Fantasy'),{
  fetcher:async()=>{throw Error('Network not allowed');}
 });
 assert.equal(result.cached,true);
 assert.deepEqual(result.rows.map(x=>x.workId).sort(),
 ['fixture:cached','fixture:new']);
});
