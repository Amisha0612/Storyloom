// Exact public catalogue edition lookup. Ambiguous or missing IDs never guess.
export async function catalogueEditionDetails(db,id){
 if(!/^\d{1,16}$/.test(String(id)))return null;
 const rows=(await db.execute({sql:"SELECT id,data FROM catalogue_works WHERE CAST(json_extract(data,'$.goodreadsId') AS TEXT)=? UNION SELECT w.id,w.data FROM catalogue_works w JOIN catalogue_identifiers i ON i.work_id=w.id WHERE i.value=? AND (lower(i.kind) LIKE '%goodreads%' OR lower(i.kind)='gr') LIMIT 3",args:[String(id),String(id)]})).rows;
 if(rows.length!==1)return null;
 let v;try{v=JSON.parse(rows[0].data)}catch{return null}
 const description=typeof v.description==='string'?v.description.trim():'';
 if(!description||!v.title||!v.author)return null;
 return {workId:rows[0].id,goodreadsId:String(id),title:v.title,author:v.author,description,descriptionEvidence:v.descriptionEvidence||null};
}
