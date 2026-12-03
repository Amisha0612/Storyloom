// Conservative candidate detection; never delete or rewrite library records.
const norm=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const names=b=>(Array.isArray(b.authors)&&b.authors.length?b.authors:String(b.author??'').split(/\s*[;&]\s*|\s+and\s+/i)).map(a=>norm(typeof a==='object'?a.name:a)).filter(Boolean);
const title=b=>norm(b.title);
export function duplicateCandidates(rows){
 const groups=new Map(),out=[];
 for(const b of rows){const t=title(b),a=names(b);if(!t||!a.length)continue;if(!groups.has(t))groups.set(t,[]);groups.get(t).push({b,a});}
 for(const group of groups.values())for(let i=0;i<group.length;i++)for(let j=i+1;j<group.length;j++){
  const {b:x,a}=group[i],{b:y,a:c}=group[j];
  if(x.id===y.id||!a.some(n=>c.includes(n)))continue;
  if(x.seriesName&&y.seriesName&&norm(x.seriesName)!==norm(y.seriesName))continue;
  if(x.number!=null&&y.number!=null&&String(x.number)!==String(y.number))continue;
  const exact=a.length===c.length&&a.every(n=>c.includes(n));
  const subset=a.every(n=>c.includes(n))||c.every(n=>a.includes(n));
  if(!subset)continue;
  out.push({left:x.id,right:y.id,title:x.title,reason:exact?'same-title-author-set':'same-title-overlapping-author-credits',action:'review',differentLanguage:!!(x.language&&y.language&&norm(x.language)!==norm(y.language))});
 }
 return out;
}
