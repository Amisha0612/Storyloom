function slDiscoverPickerGroups(entries,label,chosen){
 const buckets=new Map();
 for(const [key,count] of entries){const name=label(key),group=slDiscoverTropeGroup(name);if(!buckets.has(group))buckets.set(group,[]);buckets.get(group).push({key,name,count,selected:chosen.has(key)});}
 return slDiscoverGroups.filter(([id])=>buckets.has(id)).map(([id,emoji,title])=>({id,emoji,title,items:buckets.get(id).sort((a,b)=>a.name.localeCompare(b.name))}));
}
