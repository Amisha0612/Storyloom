import assert from 'node:assert/strict';
import {universeLayout} from '../storyloom-editorial-v40.mjs';
const states=['ready','reading','missing','finished','waiting','review','order','held','excluded','abandoned'];
const pubs=['verified_complete','catalogue_complete','ongoing','core_complete','unknown'];
const fixture=n=>Array.from({length:n},(_,i)=>({id:'fixture-'+i,title:'World '+i,author:'Author '+Math.floor(i/2),state:states[i%states.length],publication:pubs[i%pubs.length]}));
let scenarios=0;
function inspect(r){assert.ok(r.items.length<=12);assert.ok(r.page>=0&&r.page<r.pages);for(const n of r.items){assert.ok(n.x>0&&n.x<100&&n.y>0&&n.y<100)}assert.equal(new Set(r.items.map(n=>n.x+','+n.y)).size,r.items.length)}
for(const count of [0,1,10,50,100,250,500])for(const group of ['stage','publication','author','all']){
 const rows=fixture(count),root=universeLayout(rows,group),ids=[];
 inspect(root);
 for(let p=0;p<root.pages;p++){const page=universeLayout(rows,group,'',p);inspect(page);
 for(const item of page.items){if(item.cluster){let seen=0;const child=universeLayout(rows,group,item.key);for(let q=0;q<child.pages;q++){const leaf=universeLayout(rows,group,item.key,q);inspect(leaf);assert.ok(leaf.items.every(n=>!n.cluster));seen+=leaf.items.length;ids.push(...leaf.items.map(n=>n.id))}assert.equal(seen,item.count)}else ids.push(item.id)}}
 assert.equal(ids.length,count);assert.equal(new Set(ids).size,count);assert.deepEqual(new Set(ids),new Set(rows.map(x=>x.id)));
 assert.equal(universeLayout(rows,group,'',999).page,root.pages-1);
 assert.equal(universeLayout(rows,group,'',-3).page,0);
 scenarios++;
}
const r=universeLayout(fixture(500),'author','nonexistent',999);assert.equal(r.cluster,'');inspect(r);
console.log('PASS '+scenarios+' scale/group scenarios: every series reachable exactly once, at most 12 nodes per page, positions bounded and unique.');
