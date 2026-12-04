import test from 'node:test';import assert from 'node:assert/strict';import {validISBN,inspect,classify,audit} from '../cloud/catalogue-quality.mjs';
const row=(id,extra={})=>({workId:id,title:'A Novel',authors:['A Writer'],authorIds:['a1'],editionIdentifiers:['0306406152'],publishedDate:2020,...extra});
test('valid ISBN-10 converted, malformed and wrong checksums rejected',()=>{assert.equal(validISBN('0-306-40615-2'),'9780306406157');assert.equal(validISBN('9780306406158'),null);assert.equal(validISBN('123'),null)});
test('same ISBN, title and author is only a review candidate',()=>{assert.equal(classify(inspect(row('a')),inspect(row('b'))),'strong-candidate-review')});
test('same ISBN with a conflicting author is not merged',()=>{assert.equal(classify(inspect(row('a')),inspect(row('b',{authors:['B Writer']}))),'isbn-conflict-review')});
test('year conflicts remain review-only',()=>{assert.equal(classify(inspect(row('a')),inspect(row('b',{publishedDate:1990}))),'isbn-conflict-review')});
test('author homonyms and missing metadata reported without writes',()=>{const r=audit([row('a'),row('b',{authorIds:['a2']}),row('c',{authors:[],authorIds:[],editionIdentifiers:['bad']})]);assert.equal(r.metrics.authorIdentityCollisions,1);assert.equal(r.metrics.missingAuthor,1);assert.equal(r.metrics.invalidISBN,1);assert.equal(r.automaticMerges,0)});
