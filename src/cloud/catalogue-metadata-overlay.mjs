// Refresh missing display metadata from the authoritative public work records.
const missing=v=>typeof v!=='string'||!v.trim();
export async function hydrateCatalogueMetadata(result,db){
 if(!Array.isArray(result?.rows)||!result.rows.length)return result;
 const ids=[...new Set(result.rows.filter(r=>r&&typeof r.workId==='string'&&(missing(r.description)||(missing(r.coverUrl)&&missing(r.cover))||!r.seriesHint)).map(r=>r.workId))].slice(0,100);
 if(!ids.length)return result;
 let rows;
 try{rows=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id IN ('+ids.map(()=>'?').join(',')+')',args:ids})).rows;}catch{return result;}
 const stored=new Map();
 for(const r of rows||[]){try{const value=JSON.parse(r.data);if(value&&typeof value==='object'&&(!value.workId||value.workId===r.id))stored.set(r.id,value);}catch{}}
 return {...result,rows:result.rows.map(r=>{
 const fresh=stored.get(r.workId);if(!fresh)return r;const out={...r};
 if(missing(out.description)&&!missing(fresh.description)){out.description=fresh.description;if(fresh.descriptionEvidence)out.descriptionEvidence=fresh.descriptionEvidence;}
 if(missing(out.coverUrl)&&missing(out.cover)){if(!missing(fresh.coverUrl))out.coverUrl=fresh.coverUrl;else if(!missing(fresh.cover))out.cover=fresh.cover;if(fresh.coverEvidence)out.coverEvidence=fresh.coverEvidence;}
 if(!out.seriesHint&&fresh.seriesHint)out.seriesHint=fresh.seriesHint;
 return out;
 })};
}
