import {catalogueDB} from '../cloud/catalogue.mjs';
import {isbnList} from '../cloud/catalogue-enrichment.mjs';
import {validISBN} from '../cloud/catalogue-quality.mjs';
const norm=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const identity=(r,b)=>{const authors=Array.isArray(b.authors)&&b.authors.length?b.authors:[b.author||r.author_text];if(!authors.length||authors.some(x=>typeof x!=='string'||!norm(x)))return '';const t=norm(b.title||r.title);return t?t+'|'+authors.map(norm).sort().join('|'):''};
const cover=b=>String(b.coverUrl||b.cover||'').trim();
const desc=b=>typeof b.description==='string'?b.description.trim():'';
const acceptableCover=x=>{try{const u=new URL(x);return u.protocol==='https:'&&['covers.openlibrary.org','i.gr-assets.com','images.gr-assets.com','images-na.ssl-images-amazon.com','m.media-amazon.com'].includes(u.hostname)&&!/(?:nophoto|placeholder|no-cover|nocover)/i.test(u.pathname)}catch{return false}};
const db=await catalogueDB();
try{
 const count=async()=>(await db.execute("SELECT count(*) total,sum(CASE WHEN trim(coalesce(json_extract(data,'$.description'),''))<>'' THEN 1 ELSE 0 END) descriptions,sum(CASE WHEN trim(coalesce(json_extract(data,'$.coverUrl'),json_extract(data,'$.cover'),''))<>'' THEN 1 ELSE 0 END) covers FROM catalogue_works")).rows[0];
 const before=await count(),rows=[],index=new Map();let cursor='';
 for(;;){const res=await db.execute({sql:'SELECT id,title,author_text,data FROM catalogue_works WHERE id>? ORDER BY id LIMIT 500',args:[cursor]});if(!res.rows.length)break;
 for(const r of res.rows){cursor=r.id;let b;try{b=JSON.parse(r.data)}catch{continue}const key=identity(r,b);if(!key)continue;let ids;try{ids=[...new Set(isbnList(b).filter(validISBN))]}catch{continue}if(!ids.length)continue;const record={r,b,key,ids};rows.push(record);for(const isbn of ids){const k=key+'|'+isbn;const bucket=index.get(k)||[];bucket.push(record);index.set(k,bucket);}}
 }
 let matched=0,writes=0,covers=0,descriptions=0,conflicts=0,ambiguous=0;
 for(const x of rows){if(cover(x.b)&&desc(x.b))continue;
  const peers=[...new Map(x.ids.flatMap(i=>index.get(x.key+'|'+i)||[]).filter(p=>p.r.id!==x.r.id).map(p=>[p.r.id,p])).values()];
  if(!peers.length)continue;
  const patch={};
  if(!cover(x.b)){
   const candidates=peers.filter(p=>acceptableCover(cover(p.b))),unique=[...new Set(candidates.map(p=>cover(p.b)))];
   if(unique.length===1){const p=candidates[0];patch.coverUrl=unique[0];for(const k of Object.keys(p.b))if(/^cover(?:Source|License|Attribution|Evidence)/i.test(k))patch[k]=p.b[k];patch.coverSourceRecord=p.r.id;}else if(unique.length>1)ambiguous++;
  }
  if(!desc(x.b)){
   const candidates=peers.filter(p=>desc(p.b).length>=75&&typeof p.b.descriptionSource==='string'&&p.b.descriptionSource.trim()),unique=[...new Set(candidates.map(p=>desc(p.b)))];
   if(unique.length===1){const p=candidates[0];patch.description=unique[0];for(const k of Object.keys(p.b))if(/^description(?:Source|License|Attribution|Evidence)/i.test(k))patch[k]=p.b[k];patch.descriptionSourceRecord=p.r.id;}else if(unique.length>1)ambiguous++;
  }
  if(!patch.description&&!patch.coverUrl)continue;matched++;
  const out={...x.b,...patch};const res=await db.execute({sql:'UPDATE catalogue_works SET data=?,updated_at=? WHERE id=? AND data=?',args:[JSON.stringify(out),Date.now(),x.r.id,x.r.data]});
  if(Number(res.rowsAffected)===1){writes++;if(patch.coverUrl)covers++;if(patch.description)descriptions++;}else conflicts++;
 }
 console.log('EXACT_ISBN_REUSE_VERIFIED',JSON.stringify({before,after:await count(),eligibleRows:rows.length,matched,writes,covers,descriptions,conflicts,ambiguous}));
}finally{db.close?.()}
