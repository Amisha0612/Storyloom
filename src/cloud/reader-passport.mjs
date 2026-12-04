export function slPassportSummary(plans){
 const out={series:0,verifiedFinished:0,knownFinished:0,inProgress:0,missingTitles:0,unverified:0};
 for(const p of Array.isArray(plans)?plans:[]){if(!p||p.state==='abandoned'||p.state==='excluded')continue;const total=Number(p.total);if(!Number.isSafeInteger(total)||total<=0)continue;const read=Math.max(0,Math.min(total,Number.isSafeInteger(p.finished)?p.finished:0));out.series++;if(!p.verified)out.unverified++;if(p.verified&&p.state==='finished'&&read===total)out.verifiedFinished++;else if(read===total&&p.readingState==='caught_up')out.knownFinished++;else if(read>0&&read<total)out.inProgress++;out.missingTitles+=Math.max(0,Math.min(total,Number.isSafeInteger(p.missing)?p.missing:0));}
 return out;
}
export function slInterestList(raw,allowed){if(!Array.isArray(raw)||raw.some(x=>typeof x!=='string'))return null;return [...new Set(raw.filter(x=>allowed.includes(x)))].slice(0,12);}
export function slInterestBooks(rows,interests){if(!Array.isArray(interests)||!interests.length)return [];return rows.filter(r=>Array.isArray(r.topics)&&r.topics.some(t=>interests.includes(t)));}
