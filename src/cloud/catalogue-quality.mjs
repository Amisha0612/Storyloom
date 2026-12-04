// Read-only quality assessment. Never auto-merge distinct work IDs or author identities.
export const foldText=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export function validISBN(raw){
 let s=String(raw??'').replace(/[\s-]/g,'').toUpperCase();
 if(/^\d{9}[\dX]$/.test(s)){
 if([...s].reduce((n,x,i)=>n+(x==='X'?10:Number(x))*(10-i),0)%11)return null;
 s='978'+s.slice(0,9);
 return s+((10-[...s].reduce((n,x,i)=>n+Number(x)*(i%2?3:1),0)%10)%10);
 }
 if(!/^97[89]\d{10}$/.test(s)||[...s].reduce((n,x,i)=>n+Number(x)*(i%2?3:1),0)%10)return null;
 return s;
}
const list=v=>Array.isArray(v)?v:[];
export function inspect(row){
 const names=list(row.authors).map(foldText).filter(Boolean);
 const authorKeys=[...new Set(names.length?names:[foldText(row.author)].filter(Boolean))].sort();
 const title=foldText(row.originalTitle||row.title);
 return {id:String(row.workId||''),title,authorKeys,isbns:[...new Set(list(row.editionIdentifiers).map(validISBN).filter(Boolean))],authorIds:[...new Set(list(row.authorIds).filter(Boolean))],year:Number.isInteger(row.publishedDate)?row.publishedDate:null,missingTitle:!title,missingAuthor:!authorKeys.length,missingCover:!row.coverUrl&&!row.cover,missingDescription:!row.description,invalidISBN:list(row.editionIdentifiers).filter(x=>!validISBN(x)).length};
}
export function classify(a,b){
 if(!a.id||!b.id||a.id===b.id)return 'same-record';
 const sharedISBN=a.isbns.some(x=>b.isbns.includes(x));
 const sameTitle=!!a.title&&a.title===b.title;
 const sameAuthors=a.authorKeys.length>0&&a.authorKeys.join('|')===b.authorKeys.join('|');
 const yearConflict=a.year&&b.year&&Math.abs(a.year-b.year)>2;
 if(sharedISBN&&sameTitle&&sameAuthors&&!yearConflict)return 'strong-candidate-review';
 if(sharedISBN)return 'isbn-conflict-review';
 if(sameTitle&&sameAuthors)return 'possible-duplicate-review';
 return 'distinct';
}
export function audit(rows,{maxExamples=100}={}){
 const metrics={works:0,missingTitle:0,missingAuthor:0,missingCover:0,missingDescription:0,invalidISBN:0,authorIdentityCollisions:0,sharedISBNGroups:0,strongCandidates:0,isbnConflicts:0,possibleDuplicates:0};
 const isbnIndex=new Map(),nameIndex=new Map(),titleIndex=new Map(),examples=[],seen=new Set();
 const append=(m,k,v)=>{if(!m.has(k))m.set(k,[]);m.get(k).push(v)};
 for(const row of rows){
 const x=inspect(row);metrics.works++;
 for(const k of ['missingTitle','missingAuthor','missingCover','missingDescription','invalidISBN'])metrics[k]+=Number(x[k]);
 for(const isbn of x.isbns)append(isbnIndex,isbn,x);
 if(x.authorKeys.length===1&&x.authorIds.length===1)append(nameIndex,x.authorKeys[0],x.authorIds[0]);
 if(x.title&&x.authorKeys.length)append(titleIndex,x.title+'|'+x.authorKeys.join('|'),x);
 }
 const note=(a,b)=>{const key=[a.id,b.id].sort().join('|');if(seen.has(key))return;seen.add(key);const type=classify(a,b);if(type==='strong-candidate-review')metrics.strongCandidates++;else if(type==='isbn-conflict-review')metrics.isbnConflicts++;else if(type==='possible-duplicate-review')metrics.possibleDuplicates++;else return;if(examples.length<maxExamples)examples.push({type,ids:[a.id,b.id]});};
 for(const group of isbnIndex.values())if(group.length>1){metrics.sharedISBNGroups++;for(let i=1;i<group.length;i++)note(group[0],group[i]);}
 for(const group of titleIndex.values())if(group.length>1)for(let i=1;i<group.length;i++)note(group[0],group[i]);
 for(const [name,ids] of nameIndex)if(new Set(ids).size>1){metrics.authorIdentityCollisions++;if(examples.length<maxExamples)examples.push({type:'author-identity-review',name,ids:[...new Set(ids)]});}
 return {metrics,examples,automaticMerges:0,notes:'Candidate counts use representative comparisons within each group, not exhaustive pair counts.'};
}
