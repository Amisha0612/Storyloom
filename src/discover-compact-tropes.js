// Compact Discover presentation. Canonical filter keys and original counts remain unchanged.
function slDiscoverPopularTropes(entries,limit=8){
 return [...entries].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,limit);
}
function slDiscoverBrowseTropes(entries,label,category,query,sort='popular'){
 const found=entries.filter(([key])=>{const name=label(key);return (!category||slDiscoverTropeGroup(name)===category)&&slDiscoverVibeSearch(name,query);});
 return found.sort((a,b)=>sort==='az'?label(a[0]).localeCompare(label(b[0])):b[1]-a[1]||label(a[0]).localeCompare(label(b[0])));
}
