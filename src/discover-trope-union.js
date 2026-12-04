// Discover-only union: retain distinct catalogue metadata outside this explorer.
function slDiscoverTropeEntries(tropes,subjects){
 const entries=new Map();
 for(const [labels,priority] of [[tropes,2],[subjects,1]]){
  for(const value of Array.isArray(labels)?labels:[]){
   if(typeof value!=='string')continue;
   const label=value.trim().replace(/\s+/g,' ');
   const key=label.normalize('NFKC').toLowerCase().replace(/[\u2010-\u2015_\-]+/g,' ').replace(/[\u2018\u2019]/g,"'").replace(/\s+/g,' ').trim();
   if(!key||key.includes('|')||entries.has(key))continue;
   entries.set(key,{key,label,priority});
  }
 }
 return [...entries.values()];
}
