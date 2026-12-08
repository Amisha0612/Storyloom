import {canonicalResults} from '../cloud/catalogue-canonical.mjs';
import {catalogueDB,querySpec,searchCatalogue,catalogueCounts} from '../cloud/catalogue.mjs';
import {createCatalogueSearch,annotate} from '../cloud/catalogue-search-service.mjs';
import {improveCatalogue} from '../cloud/catalogue-result-quality.mjs';
import {hydrateCatalogueMetadata} from '../cloud/catalogue-metadata-overlay.mjs';
import {catalogueListResult,catalogueCacheHeaders} from '../cloud/catalogue-transfer.mjs';
import {slIndexValidWorkId} from '../cloud/collection-index.mjs';
const shared=createCatalogueSearch(async(spec,opts)=>searchCatalogue(await catalogueDB(),spec,opts));
export default async function catalogue(req,res){
 let url;
 const send=(status,data,allowList=false)=>{const list=allowList&&url?.searchParams.get('view')==='list';const headers=list?catalogueCacheHeaders(req,url,status,data):{'Cache-Control':'no-store'};res.writeHead(status,{'Content-Type':'application/json; charset=utf-8',...headers,'X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(list?catalogueListResult(data):data));};
 if(req.method!=='GET')return send(405,{error:'GET only'});
 try{
  url=new URL(req.url,'https://storyloom.invalid');
  if(url.pathname!=='/api/catalogue')return send(404,{error:'Not found'});
  if(url.searchParams.has('workId')){
   const id=url.searchParams.get('workId');if(!slIndexValidWorkId(id)||url.searchParams.getAll('workId').length!==1)return send(400,{error:'Invalid work ID'});
   const db=await catalogueDB();const result=await db.execute({sql:'SELECT data FROM catalogue_works WHERE id=? LIMIT 1',args:[id]});
   const row=result.rows[0]?JSON.parse(result.rows[0].data):null;
   if(!row||row.workId!==id)return send(404,{ok:false,error:'No matching work'});
   const detail=improveCatalogue(annotate({rows:[row]})).rows[0];return send(200,{ok:true,book:detail});
  }
  if(url.searchParams.get('status')==='1')return send(200,{ok:true,...await catalogueCounts(await catalogueDB())});
  let spec;try{spec=querySpec(url.searchParams.get('q'),url.searchParams.get('mode'),Number(url.searchParams.get('page')||0),url.searchParams.get('authorId')||'');}catch{return send(400,{error:'Invalid search query'});}
  const options={expand:url.searchParams.get('expand')!=='0'};
  const result=url.searchParams.get('refresh')==='1'?await searchCatalogue(await catalogueDB(),spec,{...options,refresh:true}):await shared.search(spec,options);
  const enriched=await hydrateCatalogueMetadata(result,await catalogueDB());
  return send(200,improveCatalogue(annotate(await canonicalResults(enriched,await catalogueDB()))),true);
 }catch(e){return send(503,{ok:false,rows:[],error:'Catalogue temporarily unavailable'});}
}
