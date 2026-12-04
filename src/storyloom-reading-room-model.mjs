// Pure reading-room selection: no invented books, no external requests or persistence.
export function selectRoom(rows,eligible,key,limit=8){
 const active=[],next=[],seen=new Set();
 for(const r of rows||[]){
  if(!r?.b?.title||!r.t)continue;
  let k;try{k=String(key(r.b)||'')}catch{continue}
  if(!k||seen.has(k))continue;seen.add(k);
  if(r.t.shelf==='currently-reading')active.push(r);
  else if(r.t.shelf==='to-read'){try{if(eligible(r))next.push(r)}catch{}}
 }
 return {active,next:next.slice(0,Math.max(0,Math.min(12,limit)))};
}
