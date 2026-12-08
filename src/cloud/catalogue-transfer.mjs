// Explicit public list representation; full catalogue/detail responses remain uncached.
const scalarKeys = ['workId','bookId','goodreadsId','title','originalTitle','author','isbn','isbn10','isbn13','seriesName','series','number','upcoming','coverUrl','cover','coverFallbackUrl','url','source','sourceDataset','sourceLicense','sourceAttribution','publisher','publishedDate','pages','pageCount','numPages','averageRating','ratingsCount','ratingSource','cataloguePopularity','editionGroup','catalogueKey'];
const arrayKeys = ['alternateTitles','authors','authorIds','editionIdentifiers','relatedEditionWorkIds','alternateBookIds','sources','categories','genres','subjects','moods','tropes','tags'];
const scalar = x => typeof x==='string'||typeof x==='boolean'||(typeof x==='number'&&Number.isFinite(x));
const pick = (obj, keys) => Object.fromEntries(keys.filter(k=>scalar(obj?.[k])).map(k=>[k,obj[k]]));
const strings = x => Array.isArray(x)?x.filter(scalar):undefined;
export function catalogueListRow(row){
 const out=pick(row,scalarKeys);
 for(const key of arrayKeys){const value=strings(row?.[key]);if(value)out[key]=value;}
 if(row?.seriesHint&&typeof row.seriesHint==='object')out.seriesHint=pick(row.seriesHint,['name','position','verification']);
 if(row?.classification&&typeof row.classification==='object'){
  const c=row.classification;out.classification=pick(c,['version']);
  for(const key of ['genres','subjects','moods','tropes']){const value=strings(c[key]);if(value)out.classification[key]=value;}
  if(c.source&&typeof c.source==='object')out.classification.source=pick(c.source,['name','url','license','licenseURL']);
 }
 return out;
}
export function catalogueListResult(result){
 return {...pick(result,['ok','shared','cached','more','limited','expansionDeferred','error']),rows:Array.isArray(result?.rows)?result.rows.map(catalogueListRow):[]};
}
const permitted=new Set(['q','mode','page','authorId','expand','view']);
export function isPublicCatalogueListRequest(req,url){
 // Cache only the isolated, anonymous, successful list representation. Never vary by profile.
 if(req.method!=='GET'||url.pathname!=='/api/catalogue'||url.searchParams.get('view')!=='list'||!url.searchParams.get('q'))return false;
 if([...url.searchParams.keys()].some(k=>!permitted.has(k)||url.searchParams.getAll(k).length!==1))return false;
 const incoming=Object.fromEntries(Object.entries(req.headers||{}).map(([k,v])=>[k.toLowerCase(),v]));
 if(incoming.authorization||incoming.cookie||incoming['proxy-authorization']||incoming.range||/no-cache|no-store/i.test(String(incoming['cache-control']||''))||/no-cache/i.test(String(incoming.pragma||'')))return false;
 return true;
}
export function isCacheableCatalogueListResult(result){
 return result?.ok===true&&result.shared===true&&!result.limited&&!result.expansionDeferred&&Array.isArray(result.rows)&&result.rows.length>0;
}
export function catalogueCacheHeaders(req,url,status,result){
 if(status!==200||!isPublicCatalogueListRequest(req,url)||!isCacheableCatalogueListResult(result))return {'Cache-Control':'no-store'};
 return {'Cache-Control':'public, max-age=15','Vercel-CDN-Cache-Control':'public, s-maxage=60'};
}
