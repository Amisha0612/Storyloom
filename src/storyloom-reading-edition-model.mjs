export function readingEditionSelection(rows,eligible,key){
 const seen=new Set(),next=[],active=[];
 for(const r of rows||[]){if(!r?.b?.title||!r.t)continue;let id;try{id=key(r.b)}catch{continue}if(!id||seen.has(id))continue;seen.add(id);if(r.t.shelf==='currently-reading')active.push(r);else if(r.t.shelf==='to-read'){try{if(eligible(r))next.push(r)}catch{}}}
 return {active,next};
}
