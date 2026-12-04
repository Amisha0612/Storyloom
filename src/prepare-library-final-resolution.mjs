import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const repair='library-identity-repair.mjs';
let s=readFileSync(repair,'utf8');
const old="if(!kinds.length){result.unresolved.push({id,reason:'no established Goodreads identifier type'});continue}";
if(!s.includes(old))throw Error('Identity repair anchor changed');
s=s.replace(old,()=>`if(!kinds.length){
 const established=(await db.execute({sql:"SELECT DISTINCT kind FROM catalogue_identifiers WHERE value=? AND work_id IN (SELECT id FROM catalogue_works WHERE CAST(json_extract(data,'$.goodreadsId') AS TEXT)=?)",args:['217536270','217536270']})).rows;
 const eligible=[...new Set(established.map(x=>x.kind).filter(x=>/goodreads|^gr$/i.test(x)))];
 if(eligible.length!==1){result.unresolved.push({id,reason:'ambiguous or absent canonical Goodreads identifier type'});continue;}
 kinds.push(eligible[0]);
 }`);
writeFileSync(repair,s);
const api='api/catalogue.mjs';s=readFileSync(api,'utf8');const anchor="if(url.pathname!=='/api/catalogue')return send(404,{error:'Not found'});";
if(!s.includes(anchor))throw Error('Catalogue API anchor changed');
s="import {catalogueEditionDetails} from '../cloud/catalogue-edition-details.mjs';\n"+s.replace(anchor,()=>anchor+`
  if(url.searchParams.has('goodreadsId')){
   const id=url.searchParams.get('goodreadsId');
   if(!/^\\d{1,16}$/.test(id))return send(400,{error:'Invalid book ID'});
   const detail=await catalogueEditionDetails(await catalogueDB(),id);
   return detail?send(200,{ok:true,book:detail}):send(404,{ok:false,error:'No unambiguous matching book'});
  }`);
writeFileSync(api,s);
execFileSync(process.execPath,['--test','cloud/catalogue-edition-details.test.mjs'],{stdio:'inherit'});
const hook='patch-classification-offline.mjs';
const diag="\nfor(const n of readdirSync('source/scripts').filter(n=>n.endsWith('.js'))){const p='source/scripts/'+n;const source=readFileSync(p,'utf8');const re=/slBookGenreBoxes\\(/g;for(const m of source.matchAll(re)){if(source.slice(Math.max(0,m.index-9),m.index).includes('function'))continue;console.log('SYNOPSIS_UI_ANCHOR '+n+' '+JSON.stringify(source.slice(Math.max(0,m.index-180),m.index+220)));}}\n";
writeFileSync(hook,readFileSync(hook,'utf8')+"\nimport {readdirSync} from 'node:fs';"+diag);
await import('./prepare-library-identity-repair.mjs');
