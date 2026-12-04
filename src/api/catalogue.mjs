import {canonicalResults} from '../cloud/catalogue-canonical.mjs';
import {catalogueDB,querySpec,searchCatalogue,catalogueCounts} from '../cloud/catalogue.mjs';
import {createCatalogueSearch,annotate} from '../cloud/catalogue-search-service.mjs';
import {improveCatalogue} from '../cloud/catalogue-result-quality.mjs';
import {hydrateCatalogueMetadata} from '../cloud/catalogue-metadata-overlay.mjs';
const shared=createCatalogueSearch(async(spec,opts)=>searchCatalogue(await catalogueDB(),spec,opts));
export default async function catalogue(req,res){
 const send=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(data));};
 if(req.method!=='GET')return send(405,{error:'GET only'});
 try{
  const url=new URL(req.url,'https://storyloom.invalid');
  if(url.pathname!=='/api/catalogue')return send(404,{error:'Not found'});
  if(url.searchParams.get('status')==='1')return send(200,{ok:true,...await catalogueCounts(await catalogueDB())});
  let spec;try{spec=querySpec(url.searchParams.get('q'),url.searchParams.get('mode'),Number(url.searchParams.get('page')||0),url.searchParams.get('authorId')||'');}catch{return send(400,{error:'Invalid search query'});}
  const result=await shared.search(spec,{expand:url.searchParams.get('expand')!=='0'});
  const enriched=await hydrateCatalogueMetadata(result,await catalogueDB());
  return send(200,improveCatalogue(annotate(await canonicalResults(enriched,await catalogueDB()))));
 }catch(e){return send(503,{ok:false,rows:[],error:'Catalogue temporarily unavailable'});}
}
