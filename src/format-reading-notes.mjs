import {catalogueDB} from './cloud/catalogue.mjs';
import assert from 'node:assert/strict';
const db=await catalogueDB();let scanned=0,updated=0,conflicts=0,cursor='';
try{while(true){const rows=(await db.execute({sql:"SELECT id,data FROM catalogue_works WHERE id>? AND json_type(data,'$.readingNotes')='object' ORDER BY id LIMIT 500",args:[cursor]})).rows;if(!rows.length)break;
const patches=[];for(const r of rows){cursor=r.id;scanned++;const d=JSON.parse(r.data),n=d.readingNotes||{},desc=typeof d.description==='string'?d.description.trim():'';
const body=desc.replace(/\n\s*Reading note: [^\n]*\s*$/i,'').trim();if(body.length<120||/^(?:no (?:book |additional )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(body))continue;
const parts=[];if(n.series?.name&&/^\d+(?:\.\d+)?$/.test(String(n.series.number)))parts.push('Book '+n.series.number+' in the '+String(n.series.name).trim()+' series');else if(n.seriesStatement?.value==='series'&&n.seriesStatement.evidence)parts.push('Part of a series');
if(n.readability?.value==='standalone-readable'&&n.readability.evidence)parts.push('can be read as a standalone');
if(n.ending?.value==='HEA'&&n.ending.evidence)parts.push('with a happily-ever-after (HEA) ending');else if(n.ending?.value==='HFN'&&n.ending.evidence)parts.push('with a happy-for-now (HFN) ending');
if(n.cliffhanger?.value==='no cliffhanger'&&n.cliffhanger.evidence)parts.push('no cliffhanger');else if(n.cliffhanger?.value==='cliffhanger'&&n.cliffhanger.evidence)parts.push('contains a cliffhanger');
if(!parts.length)continue;
let sentence=parts.join('; ');sentence=sentence[0].toUpperCase()+sentence.slice(1)+'.';
const next=JSON.stringify({...d,description:body+'\n\nReading note: '+sentence,readingNote:sentence});if(next!==r.data)patches.push({id:r.id,old:r.data,next});}
for(let i=0;i<patches.length;i+=60){const batch=patches.slice(i,i+60),res=await db.batch(batch.map(p=>({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[p.next,Date.now(),p.id,p.old]})),'write');const written=batch.filter((p,j)=>res[j]?.rowsAffected===1);conflicts+=batch.length-written.length;if(written.length){const rows=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id IN ('+written.map(()=>'?').join(',')+')',args:written.map(p=>p.id)})).rows;assert.equal(rows.length,written.length);for(const r of rows){assert.equal(r.data,written.find(p=>p.id===r.id).next);updated++;}}}if(scanned%500===0)console.log('INLINE_READING_NOTES_PROGRESS',JSON.stringify({scanned,updated,conflicts}));}
console.log('INLINE_READING_NOTES_COMPLETE',JSON.stringify({scanned,updated,conflicts}));
}finally{db.close?.();}
