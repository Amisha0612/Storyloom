import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const ctx=vm.createContext({});
for(const name of ['localDateString','sl995DateOK','sl39SessionRecords','sl1037CollectionKeys','sl1037CollectionValid','sl1037CollectionAdd','sl1037CollectionMerge','sl45WaitingMatch']){
 const line=html.split('\n').find(l=>l.startsWith('function '+name+'('));
 assert.ok(line,'Missing '+name);vm.runInContext(line,ctx);
}
const run=code=>JSON.parse(JSON.stringify(vm.runInContext(code,ctx)));
test('reading records respect local calendar scope and reject invalid dates and values',()=>{
 const sessions=JSON.stringify([{date:'2026-12-01',pages:10,minutes:5},{date:'2026-12-01',pages:20,minutes:10},{date:'2026-11-30',pages:40,minutes:20},{date:'2025-12-01',pages:50,minutes:30},{date:'2026-02-30',pages:999},{date:'2026-12-02',pages:-1,minutes:true}]);
 const r=p=>run('sl39SessionRecords('+sessions+','+JSON.stringify(p)+',new Date(2026,11,7))');
 assert.deepEqual(r('all'),{days:3,pages:50,minutes:30});
 assert.deepEqual(r('year'),{days:2,pages:40,minutes:20});
 assert.deepEqual(r('month'),{days:1,pages:30,minutes:15});
 assert.deepEqual(run('sl39SessionRecords(null)'),{days:0,pages:0,minutes:0});
});
test('collection merge deduplicates and preserves metadata',()=>{
 assert.deepEqual(run("sl1037CollectionMerge([{name:'A',bookKeys:['x'],color:'blue'}],0,['x','y'])"),[{name:'A',bookKeys:['x','y'],color:'blue'}]);
 assert.equal(run("sl1037CollectionAdd([{name:'A',bookKeys:[]}],' a ',['x'])"),null);
 assert.equal(run("sl1037CollectionMerge([{name:'A',bookKeys:[]}],0,[' '])"),null);
});
test('waiting room separates abandoned and verified completed series',()=>{
 assert.equal(run("sl45WaitingMatch('verified_complete',false,'complete')"),true);
 assert.equal(run("sl45WaitingMatch('ongoing',false,'complete')"),false);
 assert.equal(run("sl45WaitingMatch('ongoing',true,'all')"),false);
 assert.equal(run("sl45WaitingMatch('ongoing',true,'abandoned')"),true);
});
test('source wiring retains stale profile guards and rollback',()=>{
 const bulk=html.split('\n').find(l=>l.startsWith('function sw914Bulk('));
 assert.ok(bulk.includes('owner!==trackerData||profile!==swProfile.id'));
 assert.ok(bulk.includes('if(trackerData===owner)rollback()'));
 assert.ok(html.includes('id="sl39SessionPeriod"'));
 assert.ok(html.includes('function sl25BookmarkScope('));
});
