import {readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';
const path='source/scripts/004-catalogue-or-library-data.js';let source=readFileSync(path,'utf8');const a=source.indexOf('function sw968BuildExplorer('),b=source.indexOf('\nfunction ',a+1);assert(a>=0&&b>a,'Explorer boundaries missing');let s=source.slice(a,b);
function rep(from,to){assert(s.includes(from),'Discover anchor missing: '+from.slice(0,180));s=s.replace(from,()=>to);}
rep("['trope','Tropes'],['subject','Subjects'],['collection','Collections']","['trope','Tropes'],['collection','Collections']");
rep('const modeBtns={};','const modeBtns={};const tropeNames=new Map();const labelText=k=>k.startsWith("trope|")?(tropeNames.get(k.slice(6))?.label||k.slice(6)):k.split("|")[1];');
rep("...sw857Labels(x).map(n=>['trope',n]),...slIntelligenceSubjects(x).map(n=>['subject',n])];","...slDiscoverTropeEntries(sw857Labels(x),slIntelligenceSubjects(x)).map(entry=>{const old=tropeNames.get(entry.key);if(!old||entry.priority>old.priority)tropeNames.set(entry.key,entry);return ['trope',entry.key]})];");
rep("const classified=base.map(x=>({x,labels:classify(x,favs)}));","tropeNames.clear();const classified=base.map(x=>({x,labels:classify(x,favs)}));");
rep("map(k=>k.split('|')[1]);if(relevant.length)","map(labelText);if(relevant.length)");
rep("const n=k.split('|')[1],btn=B(","const n=labelText(k),btn=B(");
rep("const remove=B(k.split('|')[1]+' ×'","const remove=B(labelText(k)+' ×'");
rep("'Remove '+k.split('|')[1]","'Remove '+labelText(k)");
rep("picked.map(k=>k.split('|')[1]).join(' + ')","picked.map(labelText).join(' + ')");
rep('Find your next read by mood, trope, subject or collection.','Find your next read by mood, trope or collection.');
rep('No mood, trope, subject or collection selected','No mood, trope or collection selected');
rep('needsLabels=!sw857Labels(row).length||!sw844Moods(row).length','needsLabels=!slDiscoverTropeEntries(sw857Labels(row),slIntelligenceSubjects(row)).length||!sw844Moods(row).length');
assert(!s.includes("['subject','Subjects']")&&!s.includes("['subject',n]"),'Separate subject filter remains');
assert(s.includes("sw952DiscoveryCandidates(all,'','',avoid.checked,eligibleType)"),'Eligibility filter changed');
source=source.slice(0,a)+readFileSync('discover-trope-union.js','utf8')+'\n'+s+source.slice(b);writeFileSync(path,source);console.log('DISCOVER_TROPES_SUBJECTS_MERGED');

await import("./patch-inline-reading-notes.mjs");
await import("./repair-signature-dashboard.mjs");
await import("./refine-signature-dashboard.mjs");
await import("./patch-signature-dashboard.mjs");
await import("./legacy-dashboard-defaults-off.mjs");
await import("./storyloom-dashboard-v2.mjs");
await import("./storyloom-dashboard-polish.mjs");
await import("./storyloom-page-identities.mjs");
await import("./storyloom-collections-v3.mjs");
await import("./storyloom-reading-pulse.mjs");
await import("./storyloom-collections-major.mjs");
await import("./storyloom-personal-collections.mjs");
await import("./storyloom-new-reader-discovery.mjs");
await import("./storyloom-navigation-v2.mjs");

await import("./group-discover-vibes.mjs");
