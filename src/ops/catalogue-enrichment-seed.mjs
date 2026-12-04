import {catalogueDB} from '../cloud/catalogue.mjs';
import {applyPatch,isbnList} from '../cloud/catalogue-enrichment.mjs';
const entries=[
 {id:'ol:OL27632469W',isbn:'9781639540655',title:'Bratva Bride',author:'Kiley Beckett',description:'Nora James Grey, a college student facing a murder accusation, attempts to escape by hiding aboard a yacht. Its owner, Russian mobster Nikolai Rogozin, sees an opportunity to disguise his own dangerous dealings by presenting Nora as his wife.',source:'https://www.fnac.com/livre-numerique/a16369288/Kiley-Beckett-Bratva-Bride',series:'Dark & Ruthless'},
 ...[['ol:OL45106098W','9780645929737'],['ol:OL45107699W','9798417412097'],['ol:OL45117302W','9798863651019']].map(([id,isbn])=>({id,isbn,title:'Bratva Bride',author:'T.J. Maguire',description:'An arranged marriage between Illayana Volkov and Arturo De Luca is intended to unite Russian and Italian criminal families. Their alliance brings questions of loyalty, power and survival into the marriage.',source:'https://podiumentertainment.com/titles/97137/bratva-bride',series:'Bratva Series'}))
];
const db=await catalogueDB();let applied=0,skipped=0;
try{
 for(const seed of entries){
  const result=await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id=?',args:[seed.id]});
  const row=result.rows[0];if(!row){skipped++;continue;}
  const current=JSON.parse(row.data);
  if(!isbnList(current).includes(seed.isbn)||!/^bratva bride(?: \(signed\))?$/i.test(current.title||'')||current.author&&current.author.replace(/[.\s]/g,'').toLowerCase()!==seed.author.replace(/[.\s]/g,'').toLowerCase()){skipped++;continue;}
  const patch={};
  if(!current.description){patch.description=seed.description;patch.descriptionEvidence={source:seed.source,rights:'original-summary'};}
  if(!current.seriesHint)patch.seriesHint={name:seed.series,position:1,verification:'bibliographic-evidence'};
  if(await applyPatch(db,seed.id,row.data,patch))applied++;else skipped++;
 }
 const counts=(await db.execute("SELECT count(*) total,sum(CASE WHEN trim(coalesce(json_extract(data,'$.description'),''))<>'' THEN 1 ELSE 0 END) descriptions,sum(CASE WHEN trim(coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),''))<>'' THEN 1 ELSE 0 END) covers FROM catalogue_works")).rows[0];
 console.log('CATALOGUE_ENRICHMENT_SEED_VERIFIED',JSON.stringify({applied,skipped,counts}));
}finally{db.close?.();}
