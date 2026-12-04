import {catalogueDB} from './cloud/catalogue.mjs';
import assert from 'node:assert/strict';
const db=await catalogueDB();
const counts={books:0,withDescriptions:0,explicitStandalone:0,standaloneInSeries:0,explicitHEA:0,explicitHFN:0,explicitCliffhanger:0,explicitNoCliffhanger:0,seriesInDescription:0,seriesTitleMetadata:0,withAnyNote:0,appendedSeriesLine:0,updated:0,conflicts:0};
const clean=x=>String(x??'').trim();
const patterns={
 standalone:/\b(?:this (?:book|novel|romance|story) (?:is (?:a |an )?|can be read as (?:a |an )?)stand[ -]?alone|a (?:complete |full.length )?stand[ -]?alone (?:romance|novel|story)|can be read (?:as a stand[ -]?alone|independently|on its own))\b/i,
 hea:/\b(?:guaranteed (?:HEA|happily[ -]ever[ -]after)|(?:has|with|includes|features|promises|delivers|ends with) (?:a |an |its own )?(?:HEA|happily[ -]ever[ -]after)(?: ending)?|HEA guaranteed|no cheating[, ]+(?:and )?(?:a )?HEA)\b/i,
 hfn:/\b(?:guaranteed (?:HFN|happy[ -]for[ -]now)|(?:has|with|ends with) (?:a |an )?(?:HFN|happy[ -]for[ -]now)(?: ending)?)\b/i,
 noCliff:/\b(?:no cliff[ -]?hangers?|without (?:a )?cliff[ -]?hanger|cliff[ -]?hanger[ -]free|does not end (?:on|with) a cliff[ -]?hanger)\b/i,
 cliff:/\b(?:ends (?:on|with) a cliff[ -]?hanger|(?:contains|has|includes) a cliff[ -]?hanger|cliff[ -]?hanger ending)\b/i,
 series:/\b(?:this (?:book|novel|story|romance) is (?:the )?(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|next|final|\d+(?:st|nd|rd|th)) (?:book|installment|instalment|volume) (?:in|of)|(?:this (?:book|novel|story|romance) is )?(?:part of|book\s+#?\d+(?:\.\d+)? (?:in|of)) (?:the |a )?[^.!?\n]{2,100}\bseries\b|a stand[ -]?alone (?:novel|romance|story) in (?:the |a )?[^.!?\n]{2,100}\bseries\b)/i
};
const match=(text,re)=>{const m=text.match(re);if(!m)return '';const index=m.index??0;const previous=text.slice(Math.max(0,index-60),index);if(/\b(?:not|no|never|without|doesn't|does not)\s+(?:\w+\s+){0,3}$/i.test(previous))return '';return clean(m[0]);};
try{
 let cursor='';
 while(true){
 const rows=(await db.execute({sql:'SELECT id,title,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT 500',args:[cursor]})).rows;if(!rows.length)break;
 const patches=[];
 for(const row of rows){
 cursor=row.id;counts.books++;const d=JSON.parse(row.data);const desc=clean(d.description);const substantial=desc.length>=120&&!/^(?:no (?:book |additional )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(desc);if(substantial)counts.withDescriptions++;
 const original=desc.split(/\n\s*Reading note: /)[0];
 // Match only explicit statements, not plot interpretation or inferred romance endings.
 const ev={};for(const [key,re] of Object.entries(patterns)){const found=match(original,re);if(found)ev[key]=found;}
 // Do not accept a cliffhanger warning when explicitly contradicted.
 if(ev.noCliff)delete ev.cliff;
 if(ev.hea&&ev.hfn){delete ev.hea;delete ev.hfn;}
 const suffix=clean(row.title).match(/\(([^()#,\n]{2,100}),\s*#(\d+(?:\.\d+)?)\)\s*$/);
 const seriesTitle=suffix&&!/\b(?:box set|boxed set|omnibus|collection|bundle|edition)\b/i.test(suffix[1])?{name:suffix[1].trim(),number:suffix[2]}:null;
 if(ev.standalone)counts.explicitStandalone++;if(ev.hea)counts.explicitHEA++;if(ev.hfn)counts.explicitHFN++;if(ev.cliff)counts.explicitCliffhanger++;if(ev.noCliff)counts.explicitNoCliffhanger++;if(ev.series)counts.seriesInDescription++;if(seriesTitle)counts.seriesTitleMetadata++;if(ev.standalone&&(ev.series||seriesTitle))counts.standaloneInSeries++;
 if(!Object.keys(ev).length&&!seriesTitle)continue;counts.withAnyNote++;
 const note={};const parts=[];
 if(seriesTitle){note.series={...seriesTitle,evidence:'explicit series and number in catalogue title; author/publisher confirmation not independently checked'};parts.push('Part of the '+seriesTitle.name+' series (book '+seriesTitle.number+').');}
 if(ev.standalone){note.readability={value:'standalone-readable',evidence:ev.standalone,source:'existing description'};parts.push(seriesTitle||ev.series?'Can be read as a standalone.':'Description identifies it as a standalone.');}
 if(ev.series)note.seriesStatement={value:'series',evidence:ev.series,source:'existing description'};
 if(ev.hea){note.ending={value:'HEA',evidence:ev.hea,source:'existing description'};parts.push('HEA stated in the description.');}
 if(ev.hfn){note.ending={value:'HFN',evidence:ev.hfn,source:'existing description'};parts.push('HFN stated in the description.');}
 if(ev.noCliff){note.cliffhanger={value:'no cliffhanger',evidence:ev.noCliff,source:'existing description'};parts.push('No cliffhanger stated in the description.');}
 if(ev.cliff){note.cliffhanger={value:'cliffhanger',evidence:ev.cliff,source:'existing description'};parts.push('Cliffhanger warning stated in the description.');}
 const next={...d};if(d.readingNotes==null)next.readingNotes=note;if(!clean(d.readingNote)&&parts.length)next.readingNote=parts.join(' ');
 // Preserve the full original description. Add a reading line only for explicit title metadata absent from it.
 let appended=false;if(substantial&&seriesTitle&&!ev.series&&!original.toLowerCase().includes(seriesTitle.name.toLowerCase())&&!/\breading note:/i.test(desc)&&!/\bstand[ -]?alone\b/i.test(original)){next.description=desc+'\n\nReading note: Part of the '+seriesTitle.name+' series (book '+seriesTitle.number+', as listed in the catalogue).';appended=true;}
 const serialized=JSON.stringify(next);if(serialized!==row.data)patches.push({id:row.id,old:row.data,next:serialized,appended});
 }
 for(let i=0;i<patches.length;i+=60){const batch=patches.slice(i,i+60);const result=await db.batch(batch.map(p=>({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[p.next,Date.now(),p.id,p.old]})),'write');const written=batch.filter((p,j)=>result[j]?.rowsAffected===1);counts.conflicts+=batch.length-written.length;if(written.length){const read=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id IN ('+written.map(()=>'?').join(',')+')',args:written.map(p=>p.id)})).rows;assert.equal(read.length,written.length);for(const row of read){const p=written.find(x=>x.id===row.id);assert.equal(row.data,p.next);counts.updated++;if(p.appended)counts.appendedSeriesLine++;}}}
 if(counts.books%5000===0)console.log('READING_NOTES_PROGRESS',JSON.stringify(counts));
 }
 console.log('READING_NOTES_COMPLETE',JSON.stringify(counts));
}catch(e){console.log('READING_NOTES_BLOCKER',String(e.message).slice(0,500));process.exitCode=1;}finally{db.close?.();}
