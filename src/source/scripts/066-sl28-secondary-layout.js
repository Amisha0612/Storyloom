
(()=>{
 const $=id=>document.getElementById(id), library=$('booksPage'), journey=$('insightsPage');
 const fold=(node)=>{if(node?.tagName==='DETAILS'){node.open=false;node.classList.add('sl28-secondary')}return node};
 const groupByTitle=(host,title)=>Array.from(host?.children||[]).find(n=>n.tagName==='DETAILS'&&n.querySelector(':scope > summary')?.textContent.trim()===title);
 if(library&&!$('sl28LibraryTools')){
   const tools=document.createElement('section');tools.id='sl28LibraryTools';tools.setAttribute('aria-labelledby','sl28LibraryHeading');
   const heading=document.createElement('h3');heading.id='sl28LibraryHeading';heading.textContent='Library tools';tools.append(heading);
   const bulk=$('sl24Bulk'),legacy=$('discoverJump9')?.closest('details'),collections=groupByTitle(library,'Manage collections');
   if(bulk&&legacy&&bulk!==legacy){const summary=legacy.querySelector(':scope > summary');if(summary)summary.textContent='Advanced shelf tools & duplicate review';fold(legacy);bulk.append(legacy)}
   for(const node of [$('sl25Presets'),bulk||legacy,$('sl25Dnf'),collections])if(node){fold(node);tools.append(node)}
   library.append(tools);
 }
 for(const [page,title] of [['seriesPage','Publication watchlist'],['pdfReaderPage','Notes & highlights']]){const host=$(page),node=groupByTitle(host,title);if(node)host.append(fold(node));}
 if(journey){
   const mission=$('sl1034Dashboard'),quests=groupByTitle(journey,'Reading quests'),activity=groupByTitle(journey,'Reading activity'),share=$('sw862Share');
   // Preserve all original nodes, IDs and event listeners. Only rearrange secondary sections.
   if(activity)journey.append(fold(activity));
   if(quests)journey.append(fold(quests));
   if(mission)journey.append(fold(mission));
   if(share&&!$('sl28ShareFold')){const details=document.createElement('details');details.id='sl28ShareFold';const summary=document.createElement('summary');summary.textContent='Share your reading';details.append(summary,share);journey.append(fold(details));}
 }
})();
