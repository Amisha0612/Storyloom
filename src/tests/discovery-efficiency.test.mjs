import test from 'node:test';import assert from 'node:assert/strict';
import {createAuthorPreviewIndex,createClassificationAsset,patchDiscoveryEfficiency} from '../storyloom-discovery-efficiency.mjs';
const key=s=>String(s??'').trim().toLowerCase();
const asset=()=>({version:1,labels:['Fantasy'],rows:[]});
test('author index preserves ordered matches, coauthors, duplicate credits and slice limits',()=>{const a={author:'A',authors:['A','B']},b={author:'B',authors:['a']},c={author:'c'},books=[a,b,c,a];const i=createAuthorPreviewIndex(books,key);for(const name of ['a','b','c','unknown'])for(const max of [0,1,4])assert.deepEqual(i.preview(name,max),books.filter(b=>key(b.author)===name||b.authors?.some(n=>key(n)===name)).slice(0,max));});
test('index rebuild reflects edits and library switch without stale state',()=>{let b={author:'A'};let old=createAuthorPreviewIndex([b],key);b.author='B';let next=createAuthorPreviewIndex([b],key);assert.equal(next.preview('a',4).length,0);assert.deepEqual(next.preview('b',4),[b]);assert.deepEqual(createAuthorPreviewIndex([],key).preview('b',4),[]);assert.equal(old.size,1);});
test('large library preview normalization is bounded by one scan',()=>{const books=Array.from({length:600},(_,i)=>({author:'A'+i%200,authors:['B'+i%40]}));let calls=0;const index=createAuthorPreviewIndex(books,s=>{calls++;return key(s)});for(let i=0;i<48;i++)index.preview('a'+i,3);assert.equal(calls,1200);});
test('simultaneous classification consumers share one fetch, including later reopens',async()=>{let calls=0;const a=createClassificationAsset(async()=>{calls++;return asset()});const [x,y]=await Promise.all([a.load(),a.load()]);assert.equal(x,y);assert.equal(await a.load(),x);assert.equal(calls,1);assert.equal(a.report().shared,2);});
test('failed or invalid response can retry, no poisoned cache',async()=>{let calls=0;const a=createClassificationAsset(async()=>{calls++;if(calls===1)throw Error('offline');if(calls===2)return {version:2};return asset()});await assert.rejects(a.load());await assert.rejects(a.load());await a.load();assert.equal(a.report().failed,2);assert.equal(calls,3);});
test('collection candidate memo preserves results, returns copies, bounds entries and isolates index identity',async()=>{let scans=0;const a=createClassificationAsset(async()=>asset(),{maxCandidates:2});const data=await a.load();const scan=n=>{scans++;return [n]};const first=a.candidates(data,'A',scan);first.push('mutation');assert.deepEqual(a.candidates(data,'A',scan),['A']);assert.equal(scans,1);a.candidates(data,'B',scan);a.candidates(data,'C',scan);assert.equal(a.report().cachedCollections,2);a.candidates(data,'A',scan);assert.equal(scans,4);a.candidates(asset(),'A',scan);assert.equal(scans,5);});
test('installer fails closed if source anchors missing',()=>assert.throws(()=>patchDiscoveryEfficiency('<html><head></head><body></body></html>'),/anchor mismatch/));
test('patch connects both asset consumers and indexed author previews, and is idempotent',async()=>{
 const {runInNewContext}=await import('node:vm');
 const source=`<html><head></head><body><script>
 function classify(){return fetch('/catalogue-classifications.json?v=1-20261202',{credentials:'same-origin',cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('Catalogue index unavailable');return r.json()})}
 let slCollectionIndexPromise=null;
 function slReadCollectionIndex(){if(!slCollectionIndexPromise){slCollectionIndexPromise=fetch('/catalogue-classifications.json?v=1-20261202',{credentials:'same-origin',cache:'force-cache',signal:AbortSignal.timeout(12000)}).then(r=>{if(!r.ok)throw Error('Index unavailable');return r.json();})}return slCollectionIndexPromise;}
 function slIndexCandidateIds(name,index){return [name]}
 async function collection(name){const index=await slReadCollectionIndex(),state={};state.indexIds=index?slIndexCandidateIds(name,index):[];return state.indexIds;}
 const authorBooks=()=>books;const root={dataset:{}};const spotlight={};
 function authorPreview(a,books,maximum){return books.filter(b=>window.sl59AuthorKey(b.author)===a.key||(Array.isArray(b.authors)&&b.authors.some(n=>window.sl59AuthorKey(n)===a.key))).slice(0,maximum)}
 function paintSpotlight(books){spotlight.rows=authorPreview({key:'a'},books,4)}
 function paint(){const books=authorBooks();paintSpotlight(books);return spotlight.rows}
 function switchView(on){root.dataset.sl59View=on?'authors':'books';}
 window.fixture={classify,collection,paint,switchView,preview:()=>authorPreview({key:'a'},books,3)};
 </script></body></html>`;
 let calls=0;const ctx={books:[{author:'A'},{author:'B',authors:['A']}],AbortSignal,fetch:async()=>{calls++;return {ok:true,json:async()=>asset()}},sl59AuthorKey:key};ctx.window=ctx;
 const patched=patchDiscoveryEfficiency(source);assert.equal(patchDiscoveryEfficiency(patched),patched);
 for(const m of patched.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g))runInNewContext(m[1],ctx);
 await Promise.all([ctx.fixture.classify(),ctx.fixture.collection('Fantasy')]);await ctx.fixture.collection('Fantasy');assert.equal(calls,1);assert.equal(ctx.storyloomClassificationAsset.report().candidateHits,1);
 assert.equal(ctx.fixture.paint().length,2);assert.equal(ctx.fixture.preview().length,2);assert.equal(ctx.storyloomAuthorPreviewEfficiency.report().builds,1);ctx.books[0].author='C';assert.equal(ctx.fixture.paint().length,1);assert.equal(ctx.storyloomAuthorPreviewEfficiency.report().builds,2);ctx.fixture.switchView(false);
});
