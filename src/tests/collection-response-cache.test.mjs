import test from 'node:test';
import assert from 'node:assert/strict';
import {createCollectionResponseCache,isAnonymousCollectionRequest} from '../cloud/collection-response-cache.mjs';
const req={method:'GET',headers:{}};
const url=(ids='a,b',extra='')=>new URL('https://storyloom.invalid/api/collection-books?ids='+ids+extra);
const rows=ids=>ids.map(workId=>({workId,title:workId}));
test('identical sets coalesce, preserve input order and isolate responses',async()=>{
 let n=0;const c=createCollectionResponseCache();const load=async ids=>{n++;return rows(ids)};
 const [a,b]=await Promise.all([c.get(req,url(),['a','b'],load),c.get(req,url('b,a'),['b','a'],load)]);
 assert.deepEqual(b.rows.map(x=>x.workId),['b','a']);a.rows[0].title='mutated';
 assert.equal((await c.get(req,url(),['a','b'],load)).rows[0].title,'a');assert.equal(n,1);assert.equal(b.cacheable,true);
});
test('private, unknown, explicit no-cache and refresh requests bypass cache',async()=>{
 let n=0;const c=createCollectionResponseCache();const load=async ids=>{n++;return rows(ids)};
 await c.get(req,url(),['a','b'],load);
 for(const headers of [{Authorization:'fixture'},{Cookie:'fixture'},{'Cache-Control':'no-cache'},{Range:'bytes=0-1'},{Pragma:'no-cache'}]){
  const out=await c.get({...req,headers},url(),['a','b'],load);assert.equal(out.cacheable,false);
 }
 for(const extra of ['&refresh=1','&other=x','&ids=c'])assert.equal((await c.get(req,url('a,b',extra),['a','b'],load)).cacheable,false);
 assert.equal(n,9);assert.equal(isAnonymousCollectionRequest({...req,method:'POST'},url()),false);
});
test('partial, empty and failed responses do not persist',async()=>{
 let n=0;const c=createCollectionResponseCache();const load=async()=>{n++;return n===1?[]:n===2?rows(['a']):rows(['a','b'])};
 assert.equal((await c.get(req,url(),['a','b'],load)).cacheable,false);
 assert.equal((await c.get(req,url(),['a','b'],load)).cacheable,false);
 assert.equal((await c.get(req,url(),['a','b'],load)).cacheable,true);
 await c.get(req,url(),['a','b'],load);assert.equal(n,3);
 await assert.rejects(c.get(req,url('c'),['c'],async()=>{throw Error('fixture')}));
 assert.equal((await c.get(req,url('c'),['c'],rows)).rows.length,1);
});
test('bounded TTL and capacity reuse only the requested set',async()=>{
 let n=0,now=0;const c=createCollectionResponseCache({ttl:15,capacity:1,clock:()=>now});const load=ids=>{n++;return rows(ids)};
 await c.get(req,url(),['a','b'],load);await c.get(req,url(),['a','b'],load);assert.equal(n,1);
 now=16;await c.get(req,url(),['a','b'],load);assert.equal(n,2);
 await c.get(req,url('a'),['a'],load);await c.get(req,url(),['a','b'],load);assert.equal(n,4);
});
