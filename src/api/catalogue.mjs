import {catalogueISBNDetails,validCatalogueISBN,catalogueCoverLookup} from '../cloud/catalogue-edition-details.mjs';
import {catalogueEditionDetails} from '../cloud/catalogue-edition-details.mjs';
import {canonicalResults} from '../cloud/catalogue-canonical.mjs';
import {catalogueDB,querySpec,searchCatalogue,catalogueCounts} from '../cloud/catalogue.mjs';
import {createCatalogueSearch,annotate} from '../cloud/catalogue-search-service.mjs';
import {improveCatalogue} from '../cloud/catalogue-result-quality.mjs';
import {hydrateCatalogueMetadata} from '../cloud/catalogue-metadata-overlay.mjs';
import {catalogueListResult,catalogueCacheHeaders,isPublicCatalogueListRequest,isCacheableCatalogueListResult} from '../cloud/catalogue-transfer.mjs';
import {createCatalogueResponseCache} from '../cloud/catalogue-response-cache.mjs';
import {slIndexValidWorkId} from '../cloud/collection-index.mjs';
export function createCatalogueHandler({getDB=catalogueDB,search=async(spec,opts)=>searchCatalogue(await getDB(),spec,opts)}={}){
const shared=createCatalogueSearch(search);
const finalized=createCatalogueResponseCache({cacheable:isCacheableCatalogueListResult});
async function finalize(result){
 const db=await getDB();
 const enriched=await hydrateCatalogueMetadata(result,db);
 return improveCatalogue(annotate(await canonicalResults(enriched,db)));
}
return async function catalogue(req,res){
 let url;
 const send=(status,data,allowList=false)=>{const list=allowList&&url?.searchParams.get('view')==='list';const headers=list?catalogueCacheHeaders(req,url,status,data):{'Cache-Control':'no-store'};res.writeHead(status,{'Content-Type':'application/json; charset=utf-8',...headers,'X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(list?catalogueListResult(data):data));};
 if(req.method!=='GET')return send(405,{error:'GET only'});
 try{
  url=new URL(req.url,'https://storyloom.invalid');
  if(url.pathname!=='/api/catalogue')return send(404,{error:'Not found'});
  if(url.searchParams.has('coverTitle')||url.searchParams.has('coverAuthor')){
   const title=url.searchParams.get('coverTitle'),author=url.searchParams.get('coverAuthor'),workId=url.searchParams.get('coverWorkId'),goodreadsId=url.searchParams.get('coverGoodreadsId'),isbn=url.searchParams.get('coverISBN');
   if(!title?.trim()||!author?.trim()||title.length>350||author.length>350||url.searchParams.getAll('coverTitle').length!==1||url.searchParams.getAll('coverAuthor').length!==1||[...url.searchParams.keys()].some(k=>!['coverTitle','coverAuthor','coverWorkId','coverGoodreadsId','coverISBN'].includes(k)||url.searchParams.getAll(k).length!==1)||workId&&!slIndexValidWorkId(workId)||goodreadsId&&!/^\d{1,16}$/.test(goodreadsId)||isbn&&!validCatalogueISBN(isbn))return send(400,{error:'Invalid cover identity'});
   const book=await catalogueCoverLookup(await getDB(),{title,author,workId,goodreadsId,isbn});return book?send(200,{ok:true,book}):send(200,{ok:false,book:null});
  }
  if(url.searchParams.has('isbn')){
   const id=url.searchParams.get('isbn');
   if(url.searchParams.getAll('isbn').length!==1||url.searchParams.has('goodreadsId')||url.searchParams.has('workId')||!validCatalogueISBN(id))return send(400,{error:'Invalid ISBN'});
   const detail=await catalogueISBNDetails(await getDB(),id);return detail?send(200,{ok:true,book:detail}):send(404,{ok:false,error:'No unambiguous matching book'});
  }
  if(url.searchParams.has('goodreadsId')){
   const id=url.searchParams.get('goodreadsId');
   if(url.searchParams.getAll('goodreadsId').length!==1||url.searchParams.has('workId')||!/^\d{1,16}$/.test(id))return send(400,{error:'Invalid book ID'});
   const detail=await catalogueEditionDetails(await getDB(),id);
   return detail?send(200,{ok:true,book:detail}):send(404,{ok:false,error:'No unambiguous matching book'});
  }
  if(url.searchParams.has('workId')){
   const id=url.searchParams.get('workId');if(!slIndexValidWorkId(id)||url.searchParams.getAll('workId').length!==1)return send(400,{error:'Invalid work ID'});
   const db=await getDB();const result=await db.execute({sql:'SELECT data FROM catalogue_works WHERE id=? LIMIT 1',args:[id]});
   const row=result.rows[0]?JSON.parse(result.rows[0].data):null;
   if(!row||row.workId!==id)return send(404,{ok:false,error:'No matching work'});
   const detail=improveCatalogue(annotate({rows:[row]})).rows[0];return send(200,{ok:true,book:detail});
  }
  if(url.searchParams.get('status')==='1')return send(200,{ok:true,...await catalogueCounts(await getDB())});
  let spec;try{spec=querySpec(url.searchParams.get('q'),url.searchParams.get('mode'),Number(url.searchParams.get('page')||0),url.searchParams.get('authorId')||'');}catch{return send(400,{error:'Invalid search query'});}
  const options={expand:url.searchParams.get('expand')!=='0'};
  if(url.searchParams.get('refresh')==='1'){
   shared.clear();finalized.clear();
   try{return send(200,await finalize(await search(spec,{...options,refresh:true})),true);}
   finally{shared.clear();finalized.clear();}
  }
  const load=async()=>finalize(await shared.search(spec,options));
  const result=isPublicCatalogueListRequest(req,url)?await finalized.get(JSON.stringify([spec,options.expand]),load):await load();
  return send(200,result,true);
 }catch(e){return send(503,{ok:false,rows:[],error:'Catalogue temporarily unavailable'});}
}
}
export default createCatalogueHandler();
