export function homeModel(rows,eligible,key,events,limit=8){
 const unique=new Map();for(const r of rows||[]){if(!r?.b?.title||!r.t)continue;try{const k=key(r.b);if(k&&!unique.has(k))unique.set(k,r)}catch{}}
 const library=[...unique.values()],active=[],next=[],recent=[];
 for(const r of library){
  if(r.t.shelf==='currently-reading')active.push(r);
  if(r.t.shelf==='to-read'){try{if(eligible(r))next.push(r)}catch{}}
  try{const dates=(events(r)||[]).map(e=>e.date).filter(d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)).sort();if(dates.length)recent.push({row:r,date:dates.at(-1)})}catch{}
 }
 recent.sort((a,b)=>b.date.localeCompare(a.date)||a.row.b.title.localeCompare(b.row.b.title));
 return {active,next:next.slice(0,limit),recent:recent.slice(0,limit),count:library.length,eligible:next.length};
}
