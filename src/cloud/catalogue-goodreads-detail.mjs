// Use the existing indexed (kind,value,work_id) identifier table; no JSON scans.
export async function exactGoodreadsDetail(db,id){
 if(typeof id!=='string'||!/^\d{1,16}$/.test(id))return null;
 const result=await db.execute({sql:"SELECT w.id,w.data FROM catalogue_identifiers i JOIN catalogue_works w ON w.id=i.work_id WHERE i.kind='goodreads_book' AND i.value=? LIMIT 3",args:[id]});
 // Ambiguous IDs must not attach metadata to the wrong book.
 if(result.rows?.length!==1)return null;
 try{const row=result.rows[0],book=JSON.parse(row.data);return book?.workId===row.id&&String(book.goodreadsId)===id?book:null;}catch{return null;}
}
