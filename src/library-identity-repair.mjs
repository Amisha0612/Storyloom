import {catalogueDB,fold,authorKey} from './cloud/catalogue.mjs';
const targets=[
['29698573','A Different Blue','Amy Harmon'],
['59009928','There Are No Saints','Sophie Lark'],
['77602023','Liars Like Us','J.T. Geissinger'],
['57658071','The Fine Print','Lauren Asher'],
['58353827','Terms and Conditions','Lauren Asher']];
const normTitle=v=>fold(String(v??'').replace(/\s*\([^()]*#\s*[\d.]+[^()]*\)\s*$/,''));
const substantial=d=>typeof d==='string'&&d.trim().length>=120&&!/^(?:no (?:additional |book )?(?:description|synopsis)|description unavailable|synopsis unavailable)/i.test(d.trim());
const db=await catalogueDB();
const result={targeted:targets.length,linked:0,already:0,unresolved:[]};
try{
 const wanted=new Map(targets.map(([id,t,a])=>[normTitle(t)+'|'+authorKey(a),id]));
 const matches=new Map(targets.map(([id])=>[id,new Map()]));
 const idConflicts=new Map();let after='';
 for(;;){
 const page=(await db.execute({sql:'SELECT id,title,author_text,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT 500',args:[after]})).rows;if(!page.length)break;
 for(const row of page){after=row.id;let d;try{d=JSON.parse(row.data)}catch{continue}
 const names=[row.author_text,d.author,...(Array.isArray(d.authors)?d.authors:[])].filter(Boolean);
 const keys=new Set([row.title,d.title,d.originalTitle].filter(Boolean).flatMap(t=>names.map(a=>normTitle(t)+'|'+authorKey(a))));
 const gr=String(d.goodreadsId??'');if(matches.has(gr))idConflicts.set(gr,{row,keys});
 if(!substantial(d.description))continue;
 for(const k of keys){const id=wanted.get(k);if(id)matches.get(id).set(row.id,{row,d});}
 }}
 for(const [id,t,a] of targets){
 const k=normTitle(t)+'|'+authorKey(a), candidates=[...matches.get(id).values()], conflict=idConflicts.get(id);
 if(conflict&&!conflict.keys.has(k)){result.unresolved.push({id,reason:'conflicting edition'});continue}
 const direct=candidates.find(x=>String(x.d.goodreadsId??'')===id);
 if(direct){result.already++;continue}
 const existing=(await db.execute({sql:'SELECT kind,value,work_id FROM catalogue_identifiers WHERE value=?',args:[id]})).rows.filter(x=>/goodreads|^gr$/i.test(x.kind));
 if(existing.length){if(existing.every(x=>matches.get(id).has(x.work_id))){result.already++;continue}result.unresolved.push({id,reason:'identifier already belongs to another work'});continue}
 if(candidates.length!==1){result.unresolved.push({id,reason:candidates.length?'ambiguous work identity':'no described matching work'});continue}
 const {row,d}=candidates[0];
 const known=String(d.goodreadsId??'');
 const prior=(await db.execute({sql:'SELECT kind,value,work_id FROM catalogue_identifiers WHERE work_id=?',args:[row.id]})).rows;
 const kinds=[...new Set(prior.filter(x=>/goodreads|^gr$/i.test(x.kind)&&(!known||x.value===known)).map(x=>x.kind))];
 if(!kinds.length){
 const established=(await db.execute({sql:"SELECT DISTINCT kind FROM catalogue_identifiers WHERE value=? AND work_id IN (SELECT id FROM catalogue_works WHERE CAST(json_extract(data,'$.goodreadsId') AS TEXT)=?)",args:['217536270','217536270']})).rows;
 const eligible=[...new Set(established.map(x=>x.kind).filter(x=>/goodreads|^gr$/i.test(x)))];
 if(eligible.length!==1){result.unresolved.push({id,reason:'ambiguous or absent canonical Goodreads identifier type'});continue;}
 kinds.push(eligible[0]);
 }
 for(const kind of kinds)await db.execute({sql:'INSERT OR IGNORE INTO catalogue_identifiers(kind,value,work_id) VALUES (?,?,?)',args:[kind,id,row.id]});
 const check=(await db.execute({sql:'SELECT kind,work_id FROM catalogue_identifiers WHERE value=?',args:[id]})).rows;
 if(check.some(x=>kinds.includes(x.kind)&&x.work_id===row.id))result.linked++;else result.unresolved.push({id,reason:'readback failed'});
 }
 console.log('LIBRARY_IDENTITY_REPAIR_RESULT '+JSON.stringify(result));
}finally{db.close?.()}
