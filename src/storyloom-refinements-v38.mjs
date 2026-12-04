import assert from 'node:assert/strict';import {readFileSync,writeFileSync,renameSync} from 'node:fs';import {Script} from 'node:vm';
const patches=[
  [
    "const entries=[['shortcuts','Shortcuts',shortcuts],['hero','Discovery spotlight',hero],['quote','Between the Lines',quote],['series','Next-read advantage',series],['collections','Storyloom Collections',collections]]",
    "const entries=[['quote','Between the Lines',quote],['collections','Storyloom Collections',collections]]"
  ],
  [
    " const find=fn=>widgets.find(fn)?.id;\n const rank=",
    " const find=fn=>widgets.find(fn)?.id;\n const retiredHomeIds=new Set(widgets.filter(w=>w.node.querySelector('#notesList')).map(w=>w.id));for(const id of ['sl-v2-shortcuts','sl-v2-hero','sl-v2-series'])retiredHomeIds.add(id);order=order.filter(id=>!retiredHomeIds.has(id));for(const id of retiredHomeIds){hidden.delete(id);delete sizes[id];}const retiredNotes=widgets.filter(w=>w.node.querySelector('#notesList'));for(const w of retiredNotes)w.node.classList.add('sl38-home-retired');\n const rank="
  ],
  [
    "const rank=[find(w=>w.node.querySelector('#currentlyReading'))",
    "const rank=[find(w=>w.node.dataset.daily==='edition'),find(w=>w.node.querySelector('#currentlyReading'))"
  ],
  [
    "const visible=['sl-v2-shortcuts','sl-v2-collections','sl-v2-quote',",
    "const visible=[find(w=>w.node.dataset.daily==='edition'),'sl-v2-collections','sl-v2-quote',"
  ],
  [
    "sizes={...recommendedLayout.sizes};}\n window.slAppendSignatureWidgetOptions=undefined;",
    "sizes={...recommendedLayout.sizes};}\n if(!initial.slHomeTrimV38){const id=find(w=>w.node.dataset.daily==='edition');if(id){order=[id,...order.filter(x=>x!==id)];hidden.delete(id);sizes[id]='wide';}}\n window.slAppendSignatureWidgetOptions=undefined;"
  ],
  [
    "const headline=E('h3',hasActive?'Your reading journey continues.':eligible.length?'Your next favourite is waiting.':finished.length?'Every book leaves a little trace.':'Every story starts somewhere.','sl989-headline')",
    "const headline=E('h3',rows.length?'Your reading journey continues.':'Every story starts somewhere.','sl989-headline')"
  ],
  [
    "shelf.append(el('small','BOOKS BY THIS AUTHOR'),highlights);copy.append(shelf)}spotlight.append(copy,rail)",
    "shelf.append(el('small','BOOKS BY THIS AUTHOR'),highlights);spotlight.append(rail,copy,shelf)}else spotlight.append(rail,copy)"
  ],
  [
    "collectionDialog.append(list,pager,more,moreStatus);",
    "pager.classList.add('sl38-collection-actions');pager.append(more);collectionDialog.append(list,pager,moreStatus);"
  ],
  [
    "label.textContent='Page '+page+' of '+pages;prev.disabled=page<=1;next.disabled=page>=pages;pager.hidden=pages<=1;",
    "label.textContent='Page '+page+' of '+pages;prev.disabled=page<=1;next.disabled=page>=pages;pager.hidden=pages<=1&&!state.more;"
  ],
  [
    "[\"Discover\",[\"nextReads\",\"discover\"]]",
    "[\"Discover\",[\"nextReads\"]]"
  ],
  [
    "[\"Discover\",\"nextReads\",[\"nextReads\",\"discover\"]",
    "[\"Discover\",\"nextReads\",[\"nextReads\"]"
  ],
  [
    "function go(k){if(k==='nextReads'){go('discover');",
    "function go(k,slInternalDiscover=false){if(k==='discover'&&!slInternalDiscover)return go('nextReads');if(k==='nextReads'){go('discover',true);"
  ],
  [
    "if(k==='books')c.dataset.sl61LibraryBooks='true'}}requestAnimationFrame",
    "if(k==='books')c.dataset.sl61LibraryBooks='true'}}if(active==='nextReads'){const nr=button('Next reads',()=>go('nextReads'));nr.setAttribute('aria-current','true');const col=button('Collections',()=>go('collections'));col.setAttribute('aria-current','false');sub.append(nr,col)}requestAnimationFrame"
  ],
  [
    "if(discover){const jumps=discover.querySelector('.discover-jumps');if(jumps){const link=el('a','Explore books');link.href='#slPublicDiscovery';jumps.prepend(link);jumps.after(explore);}else discover.prepend(explore);new MutationObserver(()=>{if(!discover.hidden){paintPublic();paintWelcome();}}).observe(discover,{attributes:true,attributeFilter:['hidden']});}",
    "// V38: Next Reads remains the only Discover view; editorial discovery is available via Collections."
  ],
  [
    "collections.prepend(welcomeBrowse);paintWelcome();paintPublic();",
    "collections.prepend(welcomeBrowse);paintWelcome();"
  ],
  [
    "if(!D.hidden){paintWelcome();if(discover&&!discover.hidden)paintPublic();}",
    "if(!D.hidden)paintWelcome();"
  ],
  [
    "welcomeActions.append(btn('Explore books',()=>{nav('discover');requestAnimationFrame(()=>explore.scrollIntoView({block:'start'}));},'secondary'),btn('Browse collections',()=>nav('collections'),'secondary'),btn('Choose interests',()=>{nav('discover');interestPanel.open=true;requestAnimationFrame(()=>interestPanel.scrollIntoView({block:'start'}));},'secondary'))",
    "welcomeActions.append(btn('Browse collections',()=>nav('collections'),'secondary'),btn('Find next reads',()=>nav('nextReads'),'secondary'))"
  ],
  [
    "const stats=shelf.map((c,i)=>{const books=slCatalogueCombine(blendedList(c)",
    "const stats=(collectionHub.isConnected?shelf:shelf.slice(0,3)).map((c,i)=>{const books=slCatalogueCombine(blendedList(c)"
  ],
  [
    "collectionPage=Math.max(1,Math.min(collectionPage,pages));let shown=filtered.length;",
    "if(collectionHub.isConnected)collectionPage=Math.max(1,Math.min(collectionPage,pages));let shown=filtered.length;"
  ],
  [
    "for(const item of filtered.slice((collectionPage-1)*COLLECTION_PAGE_SIZE,collectionPage*COLLECTION_PAGE_SIZE))",
    "for(const item of (collectionHub.isConnected?filtered.slice((collectionPage-1)*COLLECTION_PAGE_SIZE,collectionPage*COLLECTION_PAGE_SIZE):[]))"
  ],
  [
    "window.slMountCollections=function(host){if(!host)return;host.replaceChildren(collectionHub);paintCollections();};",
    "window.slMountCollections=function(host){if(!host)return;if(!host.contains(collectionHub))host.replaceChildren(collectionHub);paintCollections();};"
  ],
  [
    "collectionQuery.addEventListener('input',()=>{collectionPage=1;paintCollections();});",
    "let sl38CollectionSearchTimer=0;collectionQuery.addEventListener('input',()=>{clearTimeout(sl38CollectionSearchTimer);sl38CollectionSearchTimer=setTimeout(()=>{if(collectionHub.isConnected){collectionPage=1;paintCollections();}},120);});"
  ],
  [
    "add('h3','Series binge planner');const m=meta(s);if(!sl62dPath(s,books).verified||['excluded','abandoned'].includes(sl62dPath(s,books).state)){add('p','Reading plans require a verified complete series, a confirmed main order and no excluded main titles.');return}",
    "add('h3','Series binge planner');const plan=sl62dPath(s,books);const unlocked=plan.verified&&!['excluded','abandoned'].includes(plan.state);el.dataset.sl38Planner=unlocked?'ready':'unavailable';if(!unlocked){add('p','Available when publication and the main reading order are verified, with no excluded main titles.');return}"
  ]
];
export function refineV38(html,css){
 assert(html.includes('id="storyloom-home-polish-v37"'),'V37 baseline required');
 if(html.includes('id="storyloom-refinements-v38"'))return html;
 const before=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
 for(const [a,b] of patches){assert.equal(html.split(a).length,2,'V38 integration anchor '+a.slice(0,90));html=html.replace(a,()=>b)}
 assert.equal(html.split('slFocusLayout:true').length,3,'Dashboard save bindings');html=html.replaceAll('slFocusLayout:true','slFocusLayout:true,slHomeTrimV38:true');
 assert.equal(html.split('</body>').length,2);html=html.replace('</body>',()=>'<style id="storyloom-refinements-v38">'+css+'</style></body>');
 const after=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];assert.equal(before.length,after.length);for(let i=0;i<after.length;i++)if(before[i][2]!==after[i][2])new Script(after[i][2]);
 return html;
}
if(process.argv[1]&&new URL(import.meta.url).pathname===new URL('file://'+process.argv[1]).pathname){const path='index.html',before=readFileSync(path,'utf8'),after=refineV38(before,readFileSync(new URL('./storyloom-refinements-v38.css',import.meta.url),'utf8'));if(before!==after){writeFileSync(path+'.v38-tmp',after);renameSync(path+'.v38-tmp',path)}console.log('V38 tracked refinements: Home simplification, author spotlight, collections, navigation, motion, insights, series');}
