import {validISBN} from './catalogue-quality.mjs';
const editions=new Set(['9780645929737','9798417412097','9798863651019']);
const evidence=['https://app.thestorygraph.com/books/a805170c-65aa-4698-b3f4-46495bf23916/editions','https://www.abebooks.com/9798417412097/Bratva-Bride-Maguire-T/plp','https://www.touchelivros.com.br/bratva-bride-2/'];
const codes=r=>[...new Set((Array.isArray(r.editionIdentifiers)?r.editionIdentifiers:[]).map(validISBN).filter(Boolean))];
const blank=v=>typeof v!=='string'||!v.trim();
export function improveCatalogue(result){
 if(!Array.isArray(result?.rows))return result;
 const corrected=result.rows.map(r=>{
  const isbns=codes(r),known=isbns.some(v=>editions.has(v));
  const out={...r};
  if(known&&/^bratva bride(?: \(signed\))?$/i.test(String(r.title).trim())&& (blank(r.author)||/^(?:t\.?\s*j\.?\s*maguire)$/i.test(r.author.trim()))){
   Object.assign(out,{title:'Bratva Bride',author:'T.J. Maguire',authors:['T.J. Maguire'],publishedDate:2022,description:'A marriage joins two rival criminal families, placing Illayana Volkov and Arturo De Luca at the center of a struggle for power, loyalty and survival. The opening novel of an interconnected mafia romance series.',seriesHint:{name:'Bratva Series',position:1,verification:'bibliographic-evidence'},metadataEvidence:evidence,editionGroup:'verified:bratva-bride-tj-maguire'});
  }
  if(blank(out.coverUrl)&&blank(out.cover)&&isbns.length)out.coverUrl='https://covers.openlibrary.org/b/isbn/'+isbns[0]+'-M.jpg?default=false';
  return out;
 });
 const seen=new Map(),rows=[];
 for(const r of corrected){
  if(!r.editionGroup){rows.push(r);continue;}
  if(!seen.has(r.editionGroup)){seen.set(r.editionGroup,r);rows.push(r);continue;}
  const prior=seen.get(r.editionGroup);prior.editionIdentifiers=[...new Set([...codes(prior),...codes(r)])];prior.relatedEditionWorkIds=[...new Set([...(prior.relatedEditionWorkIds||[]),r.workId].filter(Boolean))];
 }
 return {...result,rows};
}
