import {validISBN,foldText} from './catalogue-quality.mjs';
const clean=v=>typeof v==='string'?v.trim():'';
export const isbnList=r=>[...new Set([...(r.editionIdentifiers||[]),...(r.isbn_10||[]),...(r.isbn_13||[])].map(validISBN).filter(Boolean))];
const coverId=v=>Number.isSafeInteger(v)&&v>0?v:null;
const coverIds=r=>(Array.isArray(r.covers)?r.covers:[]).map(coverId).filter(Boolean);
const workKey=v=>/^\/works\/OL\d+W$/.test(v||'')?v:null;
const plainTitle=v=>foldText(clean(v).replace(/\s*\([^()]{1,150},\s*#\d+(?:\.\d+)?\)\s*$/,''));
const names=r=>[...new Set((Array.isArray(r.authors)&&r.authors.length?r.authors:[r.author]).map(foldText).filter(Boolean))];
export function parseDumpLine(line){const parts=line.split('\t');if(parts.length<5)return null;try{return {key:parts[1],data:JSON.parse(parts.slice(4).join('\t'))};}catch{return null;}}
export function createTargets(rows){
 const targets=new Map(),isbns=new Map(),works=new Map();
 const add=(m,k,v)=>{if(!m.has(k))m.set(k,new Set());m.get(k).add(v);};
 for(const r of rows){if(!r.workId||targets.has(r.workId))continue;targets.set(r.workId,r);for(const code of isbnList(r))add(isbns,code,r.workId);if(/^ol:OL\d+W$/.test(r.workId))add(works,'/works/'+r.workId.slice(3),r.workId);}
 return {targets,isbns,works};
}
export function collectEdition(index,links,edition){
 const keys=[...new Set((edition.works||[]).map(x=>workKey(x?.key)).filter(Boolean))];if(keys.length!==1)return;
 const ids=new Set(isbnList(edition).flatMap(code=>[...(index.isbns.get(code)||[])]));
 for(const id of ids){
  if(!links.has(id))links.set(id,new Map());
  const m=links.get(id);if(m.size>20)continue;
  const key=keys[0],old=m.get(key)||{covers:new Set(),isbns:new Set()};
  for(const c of coverIds(edition))old.covers.add(c);
  for(const code of isbnList(edition))if(index.isbns.get(code)?.has(id))old.isbns.add(code);
  m.set(key,old);
 }
}
export function matchTarget(target,links,workRecords,authorNames,approved){
 const direct=/^ol:OL\d+W$/.test(target.workId)?'/works/'+target.workId.slice(3):null;
 const candidates=direct?[direct]:[...(links?.keys()||[])];
 if(candidates.length>20)return {status:'ambiguous'};
 const matches=[];
 for(const key of candidates){
  const work=workRecords.get(key);if(!work)continue;
  const titleMatch=[target.title,target.originalTitle].map(plainTitle).filter(Boolean).includes(plainTitle(work.title));
  if(!titleMatch)continue;
  const credited=(work.authors||[]).map(x=>authorNames.get(x?.author?.key||x?.key)).filter(Boolean).map(foldText);
  const targetNames=names(target);
  const authorMatch=targetNames.some(n=>credited.includes(n));
  // A direct work ID is sufficient with matching title and no contradictory known author.
  if(direct?targetNames.length&&credited.length&&!authorMatch:!authorMatch)continue;
  matches.push({key,work,link:links?.get(key)});
 }
 if(matches.length!==1)return {status:matches.length?'ambiguous':'unmatched'};
 const {key,work,link}=matches[0],patch={};
 const editionCover=[...(link?.covers||[])][0],workCover=coverIds(work)[0],cover=editionCover||workCover;
 if(!clean(target.coverUrl)&&!clean(target.cover)&&cover){patch.coverUrl='https://covers.openlibrary.org/b/id/'+cover+'-M.jpg?default=false';patch.coverEvidence={source:'Open Library dump',work:'https://openlibrary.org'+key,coverId:cover,match:direct?'work-id':'isbn-title-author'};}
 const review=approved.get(key);
 if(!clean(target.description)&&review&&['CC0','public-domain','original-summary','licensed'].includes(review.rights)&&clean(review.description)&&/^https:\/\//.test(review.source||'')){patch.description=clean(review.description).slice(0,6000);patch.descriptionEvidence={source:review.source,rights:review.rights,matchedWork:'https://openlibrary.org'+key};}
 return {status:Object.keys(patch).length?'eligible':'matched-no-approved-metadata',patch,key};
}
export async function applyPatch(db,id,expected,patch){
 if(!Object.keys(patch).length)return false;
 const result=await db.execute({sql:'UPDATE catalogue_works SET data=json_patch(data,?) WHERE id=? AND data=?',args:[JSON.stringify(patch),id,expected]});
 return Number(result.rowsAffected||0)===1;
}
