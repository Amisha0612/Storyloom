import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogueEditionDetails as lookup} from '../cloud/catalogue-edition-details.mjs';
const base={workId:'grw:1',goodreadsId:'123',title:'Example',author:'Author',description:'Verified description.',coverUrl:'https://images.gr-assets.com/books/1.jpg',pages:320,privateNotes:'not public'};
const db=(...rows)=>({execute:async()=>({rows:rows.map(v=>({id:v.workId,data:JSON.stringify(v)}))})});
test('exact edition returns existing cover and synopsis without private fields',async()=>{const r=await lookup(db(base),'123');assert.equal(r.coverUrl,base.coverUrl);assert.equal(r.description,base.description);assert.equal(r.pages,320);assert.equal(r.privateNotes,undefined);});
test('cover-only and description-only records both work',async()=>{assert.equal((await lookup(db({...base,description:''}),'123')).coverUrl,base.coverUrl);const r=await lookup(db({...base,coverUrl:null}),'123');assert.equal(r.description,base.description);assert.equal(r.coverUrl,undefined);});
test('generic Goodreads banner is rejected and valid alternative retained',async()=>{const r=await lookup(db({...base,coverUrl:'https://s.gr-assets.com/assets/facebook/goodreads_wide.png',cover:'https://example.org/book.jpg'}),'123');assert.equal(r.coverUrl,'https://example.org/book.jpg');});
test('wrong Goodreads identity, multiple records and invalid IDs are rejected',async()=>{assert.equal(await lookup(db({...base,goodreadsId:'999'}),'123'),null);assert.equal(await lookup(db(base,{...base,workId:'grw:2'}),'123'),null);assert.equal(await lookup(db(base),'abc'),null);});
