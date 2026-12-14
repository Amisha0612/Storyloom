import {fold,authorKey} from './catalogue.mjs';
// Exact public catalogue edition lookup. Ambiguous or missing IDs never guess.
export async function catalogueEditionDetails(db,id){
 if(!/^\d{1,16}$/.test(String(id)))return null;
 const rows=(await db.execute({sql:"SELECT id,data FROM catalogue_works WHERE CAST(json_extract(data,'$.goodreadsId') AS TEXT)=? UNION SELECT w.id,w.data FROM catalogue_works w JOIN catalogue_identifiers i ON i.work_id=w.id WHERE i.value=? AND (lower(i.kind) LIKE '%goodreads%' OR lower(i.kind)='gr') LIMIT 3",args:[String(id),String(id)]})).rows;
 if(rows.length!==1)return null;
 return projectPublicEdition(rows[0],String(id));
}
function projectPublicEdition(row,id=null){
 const rows=[row];
 let v;try{v=JSON.parse(rows[0].data)}catch{return null}
 // Preserve public metadata for cover-only and synopsis-only records alike.
 if(!v||typeof v.title!=='string'||!v.title.trim()||typeof v.author!=='string'||!v.author.trim())return null;
 if(v.workId!=null&&v.workId!==rows[0].id)return null;
 if(id!==null&&v.goodreadsId!=null&&String(v.goodreadsId)!==String(id))return null;
 const description=typeof v.description==='string'?v.description.trim():'';
 const validCover=value=>{try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!((u.hostname==='goodreads.com'||u.hostname.endsWith('.goodreads.com')||u.hostname==='gr-assets.com'||u.hostname.endsWith('.gr-assets.com'))&&/^\/assets\//i.test(u.pathname));}catch{return false;}};
 const cover=[v.coverUrl,v.cover,v.coverFallbackUrl].find(validCover);
 const out={workId:rows[0].id,...(id!==null?{goodreadsId:String(id)}:/^\d{1,16}$/.test(String(v.goodreadsId||''))?{goodreadsId:String(v.goodreadsId)}:{}),title:v.title,author:v.author,description,descriptionEvidence:v.descriptionEvidence||null};
 if(cover)out.coverUrl=cover;
 for(const k of ['originalTitle','source','sourceDataset','sourceLicense','sourceAttribution','descriptionSource','descriptionLicense','descriptionAttribution','publishedDate','pages','pageCount','isbn','isbn10','isbn13'])if(typeof v[k]==='string'||typeof v[k]==='number'&&Number.isFinite(v[k]))out[k]=v[k];
 for(const k of ['authors','authorIds','editionIdentifiers'])if(Array.isArray(v[k]))out[k]=v[k].filter(x=>typeof x==='string').slice(0,100);
 if(cover&&v.coverEvidence&&typeof v.coverEvidence==='object')out.coverEvidence=v.coverEvidence;
 if(v.classification&&typeof v.classification==='object')out.classification=v.classification;
 if(v.seriesHint&&typeof v.seriesHint==='object')out.seriesHint=v.seriesHint;
 return out;
}

// ISBN lookup uses the existing (kind,value,work_id) primary key. No network expansion.
export async function catalogueISBNDetails(db,id){
 if(!validCatalogueISBN(id))return null;
 const ids=[id];
 if(id.length===10){const prefix='978'+id.slice(0,9);ids.push(prefix+((10-[...prefix].reduce((n,c,i)=>n+Number(c)*(i%2?3:1),0)%10)%10));}
 else if(id.startsWith('978')){const prefix=id.slice(3,12),check=(11-[...prefix].reduce((n,c,i)=>n+Number(c)*(10-i),0)%11)%11;ids.push(prefix+(check===10?'X':check));}
 const rows=(await db.execute({sql:"SELECT DISTINCT w.id,w.data FROM catalogue_identifiers i JOIN catalogue_works w ON w.id=i.work_id WHERE i.kind='isbn' AND i.value IN ("+ids.map(()=>'?').join(',')+") LIMIT 2",args:ids})).rows;
 if(rows.length!==1)return null;
 const out=projectPublicEdition(rows[0]);return out?{...out,matchedISBN:id}:null;
}
export function validCatalogueISBN(id){
 if(typeof id!=='string')return false;
 if(/^\d{9}[\dX]$/.test(id))return [...id].reduce((n,c,i)=>n+(c==='X'?10:Number(c))*(10-i),0)%11===0;
 return /^(978|979)\d{10}$/.test(id)&&[...id].reduce((n,c,i)=>n+Number(c)*(i%2?3:1),0)%10===0;
}

// A representative work jacket is safe only for an unambiguous exact title and author.
// Indexed equality lookup; no provider expansion and no writes.
export async function catalogueCoverByTitle(db,title,author){
 const key=fold(title),credit=authorKey(author);if(!key||!credit||title.length>350||author.length>350)return null;
 const rows=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE title_key=? LIMIT 41',args:[key]})).rows;
 if(rows.length>=41)return null;
 const matched=rows.map(r=>projectPublicEdition(r)).filter(b=>b&&fold(b.title)===key&&(authorKey(b.author)===credit||(b.authors||[]).some(a=>authorKey(a)===credit)));
 if(matched.length!==1||!matched[0].coverUrl)return null;
 const {workId,title:matchedTitle,author:matchedAuthor,authors,coverUrl}=matched[0];return {workId,title:matchedTitle,author:matchedAuthor,authors,coverUrl};
}

// Minimal payload for covers; avoid copying descriptions or full catalogue records to the browser.
export async function catalogueCoverLookup(db,{title,author,workId,goodreadsId,isbn}){
 const matches=b=>b&&(fold(b.title)===fold(title)||fold(b.originalTitle)===fold(title))&&(authorKey(b.author)===authorKey(author)||(b.authors||[]).some(a=>authorKey(a)===authorKey(author)));
 const project=b=>{if(!matches(b)||!b.coverUrl)return null;const {workId,title,author,authors,coverUrl}=b;return {workId,title,author,authors,coverUrl};};
 let book;
 if(workId){const rows=(await db.execute({sql:'SELECT id,data FROM catalogue_works WHERE id=? LIMIT 1',args:[workId]})).rows;book=rows.length===1?project(projectPublicEdition(rows[0])):null;if(book)return book;}
 if(goodreadsId){book=project(await catalogueEditionDetails(db,goodreadsId));if(book)return book;}
 if(isbn){book=project(await catalogueISBNDetails(db,isbn));if(book)return book;}
 return catalogueCoverByTitle(db,title,author);
}
