import test from 'node:test';
import assert from 'node:assert/strict';
import {createCatalogueResponseCache} from '../cloud/catalogue-response-cache.mjs';
import {isPublicCatalogueListRequest,catalogueCacheHeaders} from '../cloud/catalogue-transfer.mjs';
const url=(q='q=fixture&mode=all&page=0&view=list')=>new URL('/api/catalogue?'+q,'https://storyloom.invalid');
const req={method:'GET',headers:{}};
const eligible=(result)=>catalogueCacheHeaders(req,url(),200,result)['Cache-Control']!=='no-store';
const value=(n=1)=>({ok:true,shared:true,rows:[{workId:'ol:OL1W',n}]});
const cache=(options={})=>createCatalogueResponseCache({cacheable:eligible,...options});
test('coalesces concurrent final hydration and reuses completed response without sharing mutable objects',async()=>{
 const c=cache();let loads=0;const load=async()=>{loads++;return value();};
 const [a,b]=await Promise.all([c.get('same',load),c.get('same',load)]);a.rows[0].n=99;
 assert.equal(b.rows[0].n,1);assert.equal((await c.get('same',load)).rows[0].n,1);assert.equal(loads,1);
});
test('separate search keys, expiry and LRU capacity bound retained entries',async()=>{
 let now=0,loads=0;const c=cache({clock:()=>now,ttl:15,capacity:2});const load=()=>value(++loads);
 await c.get('a',load);await c.get('b',load);await c.get('a',load);await c.get('c',load);assert.equal(loads,3);
 await c.get('b',load);assert.equal(loads,4);now=16;await c.get('b',load);assert.equal(loads,5);
});
test('refresh invalidation prevents late in-flight response from repopulating',async()=>{
 const c=cache();let finish;const old=c.get('x',()=>new Promise(r=>finish=r));await Promise.resolve();c.clear();
 assert.equal((await c.get('x',()=>value(2))).rows[0].n,2);finish(value(1));await old;
 assert.equal((await c.get('x',()=>value(3))).rows[0].n,2);
});
test('errors, empty and limited results do not persist',async()=>{
 const c=cache();let loads=0;
 for(const bad of [{...value(),limited:true},{...value(),expansionDeferred:true},{...value(),rows:[]},{...value(),ok:false},{...value(),shared:false}]){
  const load=()=>{loads++;return bad};await c.get('a',load);await c.get('a',load);
 }
 assert.equal(loads,10);await assert.rejects(c.get('b',()=>{throw Error('fixture')}));assert.equal((await c.get('b',()=>value())).rows.length,1);
});
test('request gate excludes credentials, refresh, duplicates and unknown parameters',()=>{
 assert.equal(isPublicCatalogueListRequest(req,url()),true);
 for(const q of ['q=x&view=list&refresh=1','q=x&view=list&account=y','q=x&q=y&view=list','q=x','view=list','q=x&view=list&workId=ol:OL1W'])assert.equal(isPublicCatalogueListRequest(req,url(q)),false);
 for(const headers of [{Authorization:'Bearer fixture'},{Cookie:'x=y'},{'Cache-Control':'no-cache'},{Range:'bytes=0-1'},{Pragma:'no-cache'}])assert.equal(isPublicCatalogueListRequest({...req,headers},url()),false);
 assert.equal(isPublicCatalogueListRequest({...req,method:'POST'},url()),false);
});

test('clearing the raw search cache invalidates stale in-flight completions',async()=>{
 const {createCatalogueSearch}=await import('../cloud/catalogue-search-service.mjs');
 let finish,loads=0;const s=createCatalogueSearch(()=>{loads++;return loads===1?new Promise(r=>finish=r):Promise.resolve(value(2));});
 const old=s.search({q:'x'});s.clear();assert.equal((await s.search({q:'x'})).rows[0].n,2);finish(value(1));await old;
 assert.equal((await s.search({q:'x'})).rows[0].n,2);assert.equal(loads,2);
});
