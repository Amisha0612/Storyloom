import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {selectIncomplete} from '../cloud/catalogue-enrichment-selection.mjs';

test('missing metadata selection respects fallback covers, whitespace and pagination',()=>{
  const db=new DatabaseSync(':memory:');
  try {
    db.exec('CREATE TABLE catalogue_works(id TEXT PRIMARY KEY,data TEXT NOT NULL)');
    const put=db.prepare('INSERT INTO catalogue_works VALUES (?,?)');
    for(const [id,data] of Object.entries({
      a:{coverUrl:'https://example.org/a',description:'Present'},
      b:{coverUrl:'  ',cover:'https://example.org/b',description:'Present'},
      c:{coverUrl:'',description:'Present'},
      d:{coverUrl:'https://example.org/d',description:'  '},
      e:{cover:'https://example.org/e',description:'Present'},
      f:{}
    })) put.run(id,JSON.stringify(data));
    assert.deepEqual(db.prepare(selectIncomplete).all('').map(r=>r.id),['c','d','f']);
    assert.deepEqual(db.prepare(selectIncomplete).all('d').map(r=>r.id),['f']);
    db.exec('DELETE FROM catalogue_works');
    for(let i=0;i<502;i++) put.run(String(i).padStart(4,'0'),'{}');
    const first=db.prepare(selectIncomplete).all('');
    assert.equal(first.length,500);
    assert.equal(db.prepare(selectIncomplete).all(first.at(-1).id).length,2);
  } finally { db.close(); }
});
