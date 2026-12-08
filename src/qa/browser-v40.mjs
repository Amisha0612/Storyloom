// Optional browser release gate. Run from src after release-production.mjs and
// installing Playwright + Chromium. Local static assets only; never sign in or
// mutate a hosted library. Screenshots are evidence, not automatic design approval.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
import assert from 'node:assert/strict';
const root=resolve('dist'),output=resolve('qa-artifacts/v40');
await mkdir(output,{recursive:true});
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.png':'image/png','.wasm':'application/wasm','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{
 try{const url=new URL(req.url,'http://localhost');if(url.pathname.startsWith('/api/')){res.writeHead(503,{'Content-Type':'application/json'});res.end(JSON.stringify({error:'Offline browser fixture'}));return}
 const path=resolve(root,'.'+(url.pathname==='/'?'/index.html':decodeURIComponent(url.pathname)));if(!path.startsWith(root+sep)){res.writeHead(403);res.end();return}
 const bytes=await readFile(path);res.writeHead(200,{'Content-Type':types[extname(path)]||'application/octet-stream'});res.end(bytes);
 }catch{res.writeHead(404);res.end()}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+server.address().port;
const routes=[['reading','#readingPage'],['books','#booksPage'],['standalone','#booksPage'],['authors','#sl59Authors'],['collections','#slStoryloomCollections'],['nextReads','#discoverPage'],['series','#seriesPage'],['complete','#completePage'],['missing','#missingPage'],['pdfReader','#pdfReaderPage'],['insights','#insightsPage'],...['shelf','favorites','tiers','personalQueue','planner','reviews','dna','calendar','wrapped','compare','awards','settings','themeStudio','undo','help'].map(r=>[r,'#sw7Extra'])];
const sizes=[{width:1440,height:1024},{width:1280,height:800},{width:1024,height:768},{width:430,height:932},{width:390,height:844},{width:360,height:800},{width:320,height:740}];
const report=[];let browser;
try{
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 for(const size of sizes){
 const context=await browser.newContext({viewport:size,isMobile:size.width<=760,hasTouch:size.width<=760,deviceScaleFactor:size.width<=760?2:1,serviceWorkers:'block',reducedMotion:'reduce'});
 // Prevent fixture browsing from sending personal or catalogue requests outside this test server.
 await context.route('**/*',route=>{const url=new URL(route.request().url());return url.origin===base?route.continue():route.abort()});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof window.sw878Navigate==='function'&&document.getElementById('ll-new')?.dataset.llMounted==='true',{},{timeout:30000});
 for(const [route,selector] of routes){
 const entry={width:size.width,route,errors:[]};try{
 await page.evaluate(r=>window.sw878Navigate(r),route);
 await page.locator(selector).first().waitFor({state:'visible',timeout:7000});
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 if(route==='reviews'){const journal=await page.locator('.sl-review-journal').count(),thoughts=await page.locator('.sl40-journal-thoughts').count(),highlights=await page.locator('#highlightList').count();if(journal!==1||thoughts!==1||highlights!==1)entry.errors.push('Reading journal must have one canonical review, thoughts and highlights surface');}
 if(route==='standalone'){const type=await page.locator('#sw934Type').inputValue();if(type!=='confirmed')entry.errors.push('Standalone navigation must select confirmed standalones in Library');}
 const result=await page.evaluate(sel=>{const n=document.querySelector(sel),doc=document.documentElement;return {pageOverflow:Math.max(0,doc.scrollWidth-doc.clientWidth),viewport:doc.clientWidth,scale:window.visualViewport?.scale??1,surfaceWidth:n.getBoundingClientRect().width,overflowing:[...document.body.querySelectorAll('*')].filter(x=>x.getClientRects().length&&x.getBoundingClientRect().right>doc.clientWidth+3&&!x.closest('.sw895-rail,.sw7-scroll,.activity-scroll')).sort((a,b)=>b.getBoundingClientRect().right-a.getBoundingClientRect().right).slice(0,12).map(x=>({tag:x.tagName,id:x.id,cls:String(x.className).slice(0,100),right:Math.round(x.getBoundingClientRect().right),scrollWidth:x.scrollWidth,clientWidth:x.clientWidth,position:getComputedStyle(x).position})),journalGeometry:sel==='#sw7Extra'&&n.querySelector('.sl-review-journal')?[n,...n.querySelectorAll('.sl-review-journal,.sl-review-journal *')].filter(x=>x.getClientRects().length&&(x===n||x.scrollWidth>x.clientWidth+3||x.matches('.sl-review-journal,.sl40-journal-highlights,.highlight-form'))).slice(0,35).map(x=>{const r=x.getBoundingClientRect(),c=getComputedStyle(x);return {tag:x.tagName,id:x.id,cls:String(x.className).slice(0,100),parent:x.parentElement?.className?.toString().slice(0,100),left:Math.round(r.left),right:Math.round(r.right),width:Math.round(r.width),scrollWidth:x.scrollWidth,clientWidth:x.clientWidth,display:c.display,position:c.position,overflowX:c.overflowX,transform:c.transform}}):undefined,headings:[...n.querySelectorAll('h1,h2')].filter(x=>x.getClientRects().length).map(x=>x.textContent.trim()).slice(0,8)}},selector);
 Object.assign(entry,result);if(result.pageOverflow>3)entry.errors.push('Document horizontal overflow '+result.pageOverflow+'px');if(size.width<=760&&(result.viewport!==size.width||Math.abs(result.scale-1)>.02))entry.errors.push('Mobile viewport not at native scale: '+result.viewport+' / '+result.scale);
 if(route==='reading'){const home=await page.locator('#ll-new').evaluate(n=>{const visible=x=>!!x.getClientRects().length&&!x.closest('[hidden]');return {headings:[...n.querySelectorAll('h1')].filter(visible).length,features:[...n.querySelectorAll('.ll-feature')].filter(visible).length,first:n.classList.contains('ll-first-time'),covers:[...n.querySelectorAll('.ll-public-volume')].filter(visible).length,collectionsActions:[...n.querySelectorAll('button')].filter(x=>visible(x)&&/^(Explore collections|All collections|Explore discover)$/.test(x.textContent.trim())).length}});entry.home=home;if(home.headings!==1)entry.errors.push('Home must have one visible primary heading');if(home.first&&(home.features!==3||home.covers!==5||home.collectionsActions!==1))entry.errors.push('First-reader Home hierarchy or duplicate collection actions');await page.screenshot({path:output+'/'+size.width+'-home-full.png',fullPage:true,animations:'disabled'});}
 await page.screenshot({path:output+'/'+size.width+'-'+route+'.png',fullPage:false,animations:'disabled'});
 }catch(e){entry.errors.push(e.message)}report.push(entry);
 }
 const details={width:size.width,route:'book-details',errors:[]};try{
 await page.evaluate(()=>window.sw878Navigate('reading'));
 await page.locator('#ll-new .ll-public-volume').first().click({timeout:5000});
 const modal=page.locator('#bookDetailsBackdrop>.book-details-modal');await modal.waitFor({state:'visible',timeout:7000});
 const result=await modal.evaluate(n=>{const fact=n.querySelector('.book-details-fact'),about=n.querySelector('#bookDetailsDescription');return {aboutHeading:n.querySelectorAll('#sl40AboutHeading').length,factBorder:fact?getComputedStyle(fact).borderTopWidth:null,aboutBorder:getComputedStyle(about).borderTopWidth,overflow:Math.max(0,n.scrollWidth-n.clientWidth),primary:n.querySelectorAll('.sl40-book-primary').length,rect:{left:n.getBoundingClientRect().left,right:n.getBoundingClientRect().right,top:n.getBoundingClientRect().top,bottom:n.getBoundingClientRect().bottom},viewport:{width:document.documentElement.clientWidth,height:window.innerHeight},scrollHeight:n.scrollHeight,clientHeight:n.clientHeight}});
 Object.assign(details,result);if(result.aboutHeading!==1||result.aboutBorder!=='0px'||(result.factBorder&&result.factBorder!=='0px')||result.overflow>3||result.primary!==1)details.errors.push('Book dossier layout acceptance failed');
 if(result.rect.left< -2||result.rect.right>result.viewport.width+2||result.rect.top< -2||result.rect.bottom>result.viewport.height+2)details.errors.push('Dialog outside viewport');await page.screenshot({path:output+'/'+size.width+'-book-details.png',animations:'disabled'});await modal.evaluate(n=>{n.scrollTop=n.scrollHeight});const scrolled=await modal.evaluate(n=>n.scrollHeight-n.clientHeight-n.scrollTop);if(scrolled>3)details.errors.push('Cannot reach bottom of Book Details');await page.screenshot({path:output+'/'+size.width+'-book-details-bottom.png',animations:'disabled'});
 }catch(e){details.errors.push(e.message)}report.push(details);
 report.push({width:size.width,route:'runtime',errors:[...new Set(errors)]});await context.close();
 }

 // Render every primary route for a populated library in both modes at the
 // desktop and mobile reference widths. Theme gallery sampling below covers
 // all twelve built-in presets without pretending screenshots are human review.
 const presets=['starry','frost','rain','forest','academia','cherry','autumn','gothic','ocean','lavender','aurora','sunset'];
 async function auditTheme({width,height,mode,theme,allRoutes}){
  const context=await browser.newContext({viewport:{width,height},isMobile:width<=760,hasTouch:width<=760,serviceWorkers:'block',reducedMotion:'reduce',colorScheme:mode});
  const errors=[];try{
   await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
   await page.addInitScript(({mode,theme})=>{
    if(localStorage.getItem('visual.fixture.seeded'))return;
    localStorage.setItem('visual.fixture.seeded','1');
    localStorage.setItem('sw8.profiles',JSON.stringify([{id:'visual-fixture',name:'Sample reading library',demo:false}]));
    localStorage.setItem('sw8.active','visual-fixture');localStorage.setItem('storyloom.guestProfile','visual-fixture');
    const prefix='sw8.visual-fixture.',titles=['A Court of Thorns and Roses','Pride and Prejudice','A Court of Mist and Fury','A Court of Wings and Ruin','The Hunger Games','Catching Fire','Mockingjay','The Hobbit','The Fellowship of the Ring','The Two Towers','The Return of the King','Jane Eyre'];
    localStorage.setItem(prefix+'storyloom.ui.themeStudio.105',JSON.stringify({theme,mode,background:'plain',decor:false,animations:false,rotation:'off',surface:'minimal',overrides:{}}));
    localStorage.setItem(prefix+'shelfwise.tracker.v1',JSON.stringify({books:{'visual-a':{shelf:'currently-reading',page:54,total:200},'visual-b':{shelf:'read',rating:5,finished:'2026-12-06',total:260},'visual-c':{shelf:'to-read',total:180}},sessions:[{id:'visual-a',date:'2026-12-06',minutes:32,pages:18,thought:'A memorable chapter.'}],customBooks:titles.map((title,i)=>({bookId:'visual-'+String.fromCharCode(97+i),title,author:['Sarah J. Maas','Jane Austen','Sarah J. Maas','Sarah J. Maas','Suzanne Collins','Suzanne Collins','Suzanne Collins','J.R.R. Tolkien','J.R.R. Tolkien','J.R.R. Tolkien','J.R.R. Tolkien','Charlotte Brontë'][i],pages:[200,260,180,699,374,391,390,310,423,352,416,507][i],seriesName:({0:'A Court of Thorns and Roses',2:'A Court of Thorns and Roses',3:'A Court of Thorns and Roses',4:'The Hunger Games',5:'The Hunger Games',6:'The Hunger Games',8:'The Lord of the Rings',9:'The Lord of the Rings',10:'The Lord of the Rings'})[i],number:({0:1,2:2,3:3,4:1,5:2,6:3,8:1,9:2,10:3})[i]})),libraryBase:{books:[],series:[],version:8},customShelves:[{name:'Weekend reads',bookKeys:['visual-c']}],sw37:{favorites:['visual-b']},goal:12}));
   },{mode,theme});
   await page.goto(base,{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>typeof window.sw878Navigate==='function'&&document.getElementById('ll-new')?.dataset.llMounted==='true',{},{timeout:30000});
   const actual=await page.evaluate(()=>({theme:document.body.dataset.sl105Theme,mode:getComputedStyle(document.body).colorScheme,books:bookCatalog().some(b=>bookKey(b)==='visual-a')}));
   const themeEntry={width,route:'theme-fixture',theme,mode,actual,errors:[]};if(actual.theme!==theme||!actual.mode.includes(mode)||!actual.books)themeEntry.errors.push('Theme or populated fixture did not load');report.push(themeEntry);
   const scope=allRoutes?routes:routes.filter(([r])=>['reading','themeStudio'].includes(r));
   for(const [route,selector] of scope){const entry={width,route,theme,mode,populated:true,errors:[]};try{
    await page.evaluate(r=>window.sw878Navigate(r),route);const surface=page.locator(selector).first();await surface.waitFor({state:'visible',timeout:7000});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const data=await surface.evaluate(n=>{const d=document.documentElement;return {overflow:Math.max(0,d.scrollWidth-d.clientWidth),viewport:d.clientWidth,scale:window.visualViewport?.scale??1,theme:document.body.dataset.sl105Theme,headings:[...n.querySelectorAll('h1,h2,h3')].filter(x=>x.getClientRects().length).map(x=>x.textContent.trim()).slice(0,10),visibleControls:[...n.querySelectorAll('button,input,select')].filter(x=>x.getClientRects().length).length}});
    Object.assign(entry,data);if(data.overflow>3)entry.errors.push('Document horizontal overflow '+data.overflow+'px');if(width<=760&&(data.viewport!==width||Math.abs(data.scale-1)>.02))entry.errors.push('Mobile viewport not at native scale');if(data.theme!==theme)entry.errors.push('Unexpected theme change');
    const intro=await surface.evaluate(n=>{
     const head=n.querySelector(':scope > .sl979-pagehead,:scope > .sl979-extrahead,:scope > .sectionhead');
     if(!head)return null;
     const visible=x=>!!x?.getClientRects().length&&!x.closest('[hidden]');
     const h=[...head.querySelectorAll('h1,h2')].find(visible),p=[...head.querySelectorAll('p')].find(visible);
     if(!h||!p)return null;
     const a=h.getBoundingClientRect(),b=p.getBoundingClientRect(),r=head.getBoundingClientRect(),style=getComputedStyle(p);
     return {heading:h.textContent.trim(),description:p.textContent.trim(),offset:Math.abs(a.left-b.left),verticalGap:b.top-a.bottom,rightOverflow:b.right-r.right,align:style.textAlign,fontSize:parseFloat(style.fontSize),lineHeight:parseFloat(style.lineHeight)};
    });entry.headerAlignment=intro;
    if(intro&&(intro.offset>3||intro.verticalGap<0||intro.rightOverflow>3||!['left','start'].includes(intro.align)))entry.errors.push('Page heading/description alignment: '+JSON.stringify(intro));
    if(route==='series'){
     await page.locator('#seriesPage .sl-atlas-view [data-view="index"]').click();await page.locator('.sl-universe-index-item').first().waitFor({state:'visible'});const layout=await page.locator('#seriesPage').evaluate(n=>({cards:n.slUniverseRows?.length||0,rows:[...n.querySelectorAll('.sl-universe-index-item')].filter(x=>x.getClientRects().length).length,inspector:!!n.querySelector('.sl-universe-inspector h3')}));entry.seriesLayout=layout;
     if(layout.cards<3||layout.rows!==Math.min(layout.cards,width<=650?6:12)||!layout.inspector)entry.errors.push('Atlas must show three or more populated series in an editorial index');
     const gallery=page.locator('#seriesPage .sl-atlas-view [data-view="gallery"]');await gallery.click();const galleryColumns=await page.locator('#seriesGrid').evaluate(n=>getComputedStyle(n).gridTemplateColumns.split(' ').filter(Boolean).length);if(galleryColumns<2||galleryColumns>Math.max(2,Math.floor(width/220)))entry.errors.push('Gallery responsive columns incorrect');await page.locator('#seriesPage .sl-atlas-view [data-view="index"]').click();
     const opener=page.locator('.sl-universe-index-item').first();await opener.click();const openerKey=await opener.getAttribute('data-atlas-series');await page.locator('#seriesPage .sl-universe-inspector .sl-universe-enter').click();const modal=page.locator('#backdrop');await modal.waitFor({state:'visible'});await modal.locator('.sl-sequence-node').first().waitFor({state:'visible'});
     const detail=await modal.evaluate(n=>({rows:n.querySelectorAll('#mBookGrid .bookmini').length,steps:n.querySelectorAll('#mBookGrid .sl-atlas-step').length,extra:!!n.querySelector('.sl40-series-extra'),expanded:n.querySelector('.sl40-series-extra')?.open,overflow:n.querySelector('.modal').scrollWidth-n.querySelector('.modal').clientWidth}));entry.seriesDetail=detail;
     if(!detail.rows||detail.steps!==detail.rows||!detail.extra||detail.expanded||detail.overflow>3)entry.errors.push('Reading order must have one numbered list and collapsed secondary details');
     await page.screenshot({path:output+'/'+width+'-'+theme+'-'+mode+'-series-reading-order.png',fullPage:true});
     const book=modal.getByRole('button',{name:'View book details',exact:true});if(await book.count()){await book.click();await page.locator('#bookDetailsBackdrop').waitFor({state:'visible'});const back=page.locator('#bookDetailsBackdrop .sl-series-return');if(await back.count())await back.click();else entry.errors.push('Missing return to reading order');await modal.waitFor({state:'visible'})}
     await modal.locator('#close').click();try{await page.waitForFunction(key=>document.activeElement?.matches('.sl-universe-index-item')&&document.activeElement.dataset.atlasSeries===key,openerKey,{timeout:4000})}catch{entry.errors.push('Series Back did not restore opener focus')}
    }
    if(route==='books'){
     const layout=await surface.evaluate(n=>{
      const visible=x=>!!x?.getClientRects().length&&!x.closest('[hidden]');
      const box=x=>{const r=x.getBoundingClientRect(),c=getComputedStyle(x);return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,radius:parseFloat(c.borderTopLeftRadius)}};
      const header=n.querySelector(':scope > .sectionhead'),title=header?.querySelector('.sl40-library-title'),filters=header?.querySelector('.sl40-library-filters'),grid=n.querySelector('#bookGrid'),manage=n.querySelector(':scope > .sl40-library-tools');
      const cards=[...n.querySelectorAll('#bookGrid > .tile')].filter(visible).map(box),covers=[...n.querySelectorAll('#bookGrid .bookcover')].filter(visible).map(box);
      const controls=filters?[...filters.querySelectorAll('select,button')].filter(visible).map(box):[];
      const duplicateIds=['bookCount','booksSort','sw934Type','sl40SmartShelf'].filter(id=>document.querySelectorAll('#'+id).length!==1);
      const p=header?.querySelector('p');const description=visible(p)?box(p):null;
      return {page:box(n),title:visible(title)?box(title):null,filters:visible(filters)?box(filters):null,grid:visible(grid)?box(grid):null,manage:visible(manage)?box(manage):null,managementOpen:manage?.open??false,cards,covers,controls,duplicateIds,description};
     });entry.libraryLayout=layout;
     const {title,filters,grid,manage,managementOpen,cards,covers,controls,duplicateIds,description}=layout;
     if(!title||!filters||!grid||title.bottom>filters.top+2||filters.bottom>grid.top+2)entry.errors.push('Library title, filters and books must be in reading order');
     if(!manage||!grid||manage.top<grid.bottom-2||managementOpen)entry.errors.push('Library maintenance should follow books and remain collapsed by default');
     if(duplicateIds.length)entry.errors.push('Library duplicated or missing controls: '+duplicateIds.join(','));
     if(!cards.length||cards.some(x=>Math.abs(x.radius-10)>.5))entry.errors.push('Library cards must use consistent 10px corners');
     if(cards.some((x,i)=>cards.slice(i+1).some(y=>Math.abs(x.top-y.top)<3&&Math.abs(x.height-y.height)>3)))entry.errors.push('Library cards in same row have unequal heights');
     if(covers.some(x=>x.width<1||Math.abs(x.height/x.width-1.5)>.08||Math.abs(x.radius-10)>.5))entry.errors.push('Library cover proportions or corners inconsistent');
     if(controls.some(x=>x.height<40||x.left<layout.page.left-3||x.right>layout.page.right+3))entry.errors.push('Library filter alignment or touch target');
     if(description&&(description.left<layout.page.left-2||description.right>layout.page.right+2))entry.errors.push('Library description outside content bounds');
    }
    if(route==='reading'){const design=await page.locator('#ll-new').evaluate(n=>{const visible=x=>!!x&&!!x.getClientRects().length&&!x.closest('[hidden]'),style=(sel,side)=>{const x=n.querySelector(sel);return visible(x)?parseFloat(getComputedStyle(x)[side]):null};return {heading:[...n.querySelectorAll('h1')].filter(visible).length,welcomeRule:style('.ll-welcome','borderBottomWidth'),currentFrame:style('.ll-current','borderTopWidth'),rhythmRule:style('.ll-rhythm','borderTopWidth'),nextRule:style('.ll-shelf','borderTopWidth'),publicRule:style('.ll-public-shelf','borderTopWidth'),metricFrames:[...n.querySelectorAll('.ll-metric')].filter(visible).map(x=>parseFloat(getComputedStyle(x).borderTopWidth)),addActions:[...n.querySelectorAll('button')].filter(x=>visible(x)&&x.textContent.trim()==='Add a book').length}});entry.homeDesign=design;if(design.heading!==1||design.welcomeRule!==1||design.currentFrame!==1||design.rhythmRule!==null||(design.nextRule!==0&&design.publicRule!==0&&design.nextRule!==null)||design.metricFrames.some(x=>x!==0)||design.addActions!==1)entry.errors.push('Home editorial hierarchy: expected rounded reading desk, no redundant rhythm panel, unboxed metrics and single add action');}
    if(route==='reading'){const loop=await page.evaluate(()=>{const timer=document.getElementById('slQuickActivity'),slot=document.querySelector('#ll-new .ll-timer-slot'),desk=document.querySelector('#ll-new .ll-current'),visible=n=>!!n?.getClientRects().length&&!n.closest('[hidden]');return {timerCount:document.querySelectorAll('#slQuickActivity').length,timerInDesk:slot?.contains(timer)??false,timerOpen:timer?.open??false,startVisible:visible(document.getElementById('slQuickActivityToggle')),readPdf:[...desk.querySelectorAll('button')].filter(b=>b.textContent==='Read PDF').length,manual:[...desk.querySelectorAll('button')].filter(b=>b.textContent==='Log reading session').length,bookChoices:document.querySelectorAll('#ll-new .ll-rail .ll-volume').length}});entry.readingLoop=loop;if(loop.timerCount!==1||!loop.timerInDesk||!loop.timerOpen||!loop.startVisible||loop.readPdf!==1||loop.manual!==1||loop.bookChoices>6)entry.errors.push('Reading-first Home: timer, resume and bounded next-read actions');}
    if(route==='reading'){
     const geometry=await page.locator('#ll-new').evaluate(n=>{
      const visible=x=>!!x?.getClientRects().length&&!x.closest('[hidden]');
      const rect=x=>{const r=x.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
      const root=rect(n),desk=n.querySelector('.ll-current'),slot=n.querySelector('.ll-timer-slot');
      const sections=[...n.children].filter(visible).map(x=>({className:x.className,...rect(x)}));
      const controls=[...n.querySelectorAll('.ll-reading-actions button,.ll-welcome button,.ll-current-picker')].filter(visible).map(x=>({name:x.textContent,...rect(x)}));
      const covers=[...n.querySelectorAll('.ll-rail .ll-cover,.ll-public-rail .ll-cover')].filter(visible).map(rect);
      const rootStyle=getComputedStyle(n);const panels=[...n.querySelectorAll('.ll-current,.ll-stats,.ll-first-impression')].filter(visible).map(x=>parseFloat(getComputedStyle(x).borderTopLeftRadius));const tiles=[...n.querySelectorAll('.ll-rail .ll-volume,.ll-public-rail .ll-volume')].filter(visible).map(rect);return {root,sections,controls,covers,tiles,panels,rootBorder:parseFloat(rootStyle.borderTopWidth),timerNested:desk.contains(slot),gaps:sections.slice(1).map((x,i)=>x.top-sections[i].bottom)};
     });
     entry.homeGeometry=geometry;
     if(!geometry.timerNested)entry.errors.push('Timer must belong to current reading desk');
     if(geometry.rootBorder!==0||geometry.panels.some(x=>Math.abs(x-10)>0.5))entry.errors.push('Home wrapper must be borderless and visible panels must use consistent 10px corners');
     if(geometry.tiles.some((x,i)=>geometry.tiles.slice(i+1).some(y=>Math.abs(x.top-y.top)<3&&Math.abs(x.height-y.height)>3)))entry.errors.push('Home tiles in the same row must have equal heights');
     if(geometry.sections.some(x=>x.left<geometry.root.left-3||x.right>geometry.root.right+3))entry.errors.push('Home section exceeds content width');
     if(geometry.gaps.some(g=>g<12))entry.errors.push('Home sections overlap or have insufficient separation');
     if(geometry.controls.some(x=>x.height<40||x.left<geometry.root.left-3||x.right>geometry.root.right+3))entry.errors.push('Home control geometry or touch target');
     if(geometry.covers.some(x=>x.width<1||Math.abs(x.height/x.width-1.5)>.12))entry.errors.push('Inconsistent Home book cover aspect ratio');
    }
    if(route==='nextReads'){const horizon=await page.evaluate(()=>{const group=document.getElementById('sl40HorizonOptions'),note=document.getElementById('sl40HorizonNote');return {count:document.querySelectorAll('#sl40HorizonOptions').length,disabled:group?.disabled,note:note?.textContent,options:[...group?.querySelectorAll('option')||[]].map(x=>x.value)}});entry.readingHorizon=horizon;if(horizon.count!==1||horizon.disabled!==true||!horizon.note?.includes('two sessions')||horizon.options.join(',')!=='time-3,time-6,time-10')entry.errors.push('Personal reading horizon must not estimate from the one-session fixture');}
    if(!allRoutes||width===1280||width===390||entry.errors.length)await page.screenshot({path:output+'/'+width+'-'+theme+'-'+mode+'-populated-'+route+'.png',animations:'disabled'});
   }catch(e){entry.errors.push(e.message)}report.push(entry)}
   if(allRoutes){
    const correction={width,route:'reading-activity-correction',theme,mode,populated:true,errors:[]};try{
     await page.evaluate(()=>window.sw878Navigate('reviews'));
     const journal=page.locator('.sl-review-journal');await journal.waitFor({state:'visible'});
     assert.equal(await journal.locator('.sl40-journal-thoughts').count(),1);
     assert.equal(await journal.locator('.sl40-journal-activity').count(),1);
     const filter=journal.locator('select').filter({has:page.locator('option[value="activity"]')});await filter.selectOption('activity');
     const activity=journal.locator('.sl40-journal-activity');await activity.waitFor({state:'visible'});
     const before=await page.evaluate(()=>({books:JSON.stringify(trackerData.books),session:JSON.stringify(trackerData.sessions[0])}));
     await activity.getByRole('button',{name:'Correct activity',exact:true}).first().click();
     const fields=activity.locator('.formgrid');await fields.locator('input[type=number]').nth(0).fill('42');await fields.locator('input[type=number]').nth(1).fill('24');
     const geometry=await fields.evaluate(n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,viewport:document.documentElement.clientWidth,overflow:n.scrollWidth-n.clientWidth,children:[...n.querySelectorAll('input')].map(x=>{const a=x.getBoundingClientRect();return {left:a.left,right:a.right,height:a.height}})}});
     correction.geometry=geometry;assert.ok(geometry.left>=-2&&geometry.right<=geometry.viewport+2&&geometry.overflow<=3);assert.ok(geometry.children.every(x=>x.left>=-2&&x.right<=geometry.viewport+2&&x.height>=40));
     await page.screenshot({path:output+'/'+width+'-'+theme+'-'+mode+'-activity-editor.png',animations:'disabled'});
     await activity.getByRole('button',{name:'Save correction',exact:true}).click();
     const after=await page.evaluate(()=>({books:JSON.stringify(trackerData.books),session:trackerData.sessions[0]}));
     assert.equal(after.books,before.books);assert.equal(after.session.minutes,42);assert.equal(after.session.pages,24);assert.equal(after.session.thought,JSON.parse(before.session).thought);
     await page.reload({waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof window.sw878Navigate==='function',{},{timeout:30000});
     assert.equal(await page.evaluate(()=>trackerData.sessions[0].minutes),42);
    }catch(e){correction.errors.push(e.message)}report.push(correction);
    for(const kind of ['quick-find','author-bibliography','add-book','tandem-session']){const entry={width,route:kind,theme,mode,populated:true,errors:[]};try{
     await page.evaluate(()=>window.sw878Navigate('books'));
     if(kind==='add-book')await page.evaluate(()=>openAddBook());else if(kind==='tandem-session')await page.evaluate(()=>{openSession();document.getElementById('sl40Tandem').open=true});else if(kind==='author-bibliography')await page.evaluate(()=>window.sl59OpenBibliography('Fixture Author'));else await page.keyboard.press('Control+k');
     const modal=page.locator(kind==='add-book'?'#addBookBackdrop .tracker-modal':kind==='tandem-session'?'#sessionBackdrop .tracker-modal':'#sw878Dialog');await modal.waitFor({state:'visible',timeout:7000});
     const g=await modal.evaluate(n=>{const r=n.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:document.documentElement.clientWidth,height:innerHeight,overflow:Math.max(0,n.scrollWidth-n.clientWidth)}});
     Object.assign(entry,g);if(g.left< -2||g.right>g.width+2||g.top< -2||g.bottom>g.height+2||g.overflow>3)entry.errors.push('Dialog layout exceeds viewport');if(kind==='tandem-session'){const outcome=await page.evaluate(()=>{const by=id=>document.getElementById(id),before=trackerData.sessions.length,position=getTrack(sw833VisibleBooks().find(b=>bookKey(b)==='visual-a')).page;by('sessionBook').value='visual-a';by('sessionMinutes').value='11';by('sessionPages').value='6';by('sl40TandemBook').value='visual-c';by('sl40TandemMinutes').value='9';by('sl40TandemPages').value='4';by('sl40SessionProgress').checked=false;saveSession();return {added:trackerData.sessions.length-before,pages:trackerData.sessions.slice(0,2).reduce((n,x)=>n+x.pages,0),minutes:trackerData.sessions.slice(0,2).reduce((n,x)=>n+x.minutes,0),positionUnchanged:getTrack(sw833VisibleBooks().find(b=>bookKey(b)==='visual-a')).page===position,closed:by('sessionBackdrop').style.display==='none'}});entry.session=outcome;if(outcome.added!==2||outcome.pages!==10||outcome.minutes!==20||!outcome.positionUnchanged||!outcome.closed)entry.errors.push('Tandem activity-only session failed to save atomically');}
     if(width===1280||width===390||entry.errors.length)await page.screenshot({path:output+'/'+width+'-'+theme+'-'+mode+'-'+kind+'.png',animations:'disabled'});
    }catch(e){entry.errors.push(e.message)}finally{await page.evaluate(()=>{document.getElementById('sw878Dialog')?.close();closeAddBook();closeSession()});}report.push(entry)}
   }
  }catch(e){errors.push(e.message)}finally{report.push({width,route:'theme-runtime',theme,mode,errors:[...new Set(errors)]});await context.close()}
 }
 for(const size of sizes)for(const mode of ['light','dark'])await auditTheme({...size,mode,theme:'starry',allRoutes:true});
 for(const theme of presets.filter(x=>x!=='starry'))for(const mode of ['light','dark'])await auditTheme({width:390,height:844,mode,theme,allRoutes:false});
 // Account privacy uses synthetic local records and a mocked identity endpoint.
 // No real account, password, cloud data, or production service is contacted.
 const privacy={width:390,route:'account-privacy',errors:[]};let pc;
 try{
 pc=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
 const account='a'.repeat(32),token='b'.repeat(64),other='c'.repeat(32);
 await pc.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin!==base)return route.abort();if(u.pathname==='/api/account'||(u.pathname==='/api/cloud'&&u.searchParams.get('slRoute')==='account'))return route.fulfill({status:200,contentType:'application/json',body:JSON.stringify({accountId:account,account:'fixture'})});return route.continue()});
 const first=await pc.newPage();
 await first.addInitScript(({account,other,token})=>{if(localStorage.getItem('privacy.fixture.seeded'))return;localStorage.setItem('privacy.fixture.seeded','1');localStorage.setItem('sw8.profiles',JSON.stringify([{id:'private-a',name:'Private reader A'},{id:'private-b',name:'Private reader B'},{id:'guest',name:'Guest library'}]));localStorage.setItem('sw8.private-a.storyloom.cloud.boundAccount',account);localStorage.setItem('sw8.private-b.storyloom.cloud.boundAccount',other);localStorage.setItem('storyloom.guestProfile','guest');localStorage.setItem('sw8.active','private-a');for(const [id,book] of [['private-a','private-marker'],['private-b','other-private-marker'],['guest','guest-marker']])localStorage.setItem('sw8.'+id+'.shelfwise.tracker.v1',JSON.stringify({books:{[book]:{shelf:'to-read'}},sessions:[],customBooks:[{bookId:book,title:book,author:'Fixture',pages:100}],libraryBase:{books:[],series:[],version:8}}));sessionStorage.setItem('storyloom.accountSession.v40',JSON.stringify({profile:'private-a',account,token,epoch:'',until:Date.now()+600000,session:true,remember:false}));},{account,other,token});
 await first.goto(base,{waitUntil:'domcontentloaded'});await first.waitForFunction(()=>typeof slPrivacyAuthorized!=='undefined'&&slPrivacyAuthorized===true&&!document.documentElement.hasAttribute('data-sl40-account-gate'),{},{timeout:30000});
 assert.equal(await first.evaluate(()=>swProfile.id),'private-a');assert.equal(await first.evaluate(()=>!!trackerData.books['private-marker']),true);
 assert.deepEqual(await first.evaluate(()=>slPrivacyVisible(swProfiles,swProfile,slPrivacyAuthorized,swNative).map(p=>p.id)),['private-a']);
 const guest=await pc.newPage();await guest.goto(base,{waitUntil:'domcontentloaded'});await guest.waitForFunction(()=>typeof swProfile!=='undefined'&&typeof trackerData!=='undefined'&&typeof window.sw878Navigate==='function',{},{timeout:30000});
 assert.equal(await guest.evaluate(()=>swProfile.id),'guest');assert.equal(await guest.evaluate(()=>!!trackerData.books['private-marker']),false);assert.equal(await guest.evaluate(()=>!!trackerData.books['guest-marker']),true);assert.deepEqual(await guest.evaluate(()=>slPrivacyVisible(swProfiles,swProfile,slPrivacyAuthorized,swNative).map(p=>p.id)),['guest']);
 assert.equal(await first.evaluate(()=>slPrivacyAuthorized),true);
 await first.evaluate(()=>slPrivacyLeave(true));await first.waitForFunction(()=>typeof swProfile!=='undefined'&&swProfile.id==='guest'&&typeof trackerData!=='undefined'&&!document.documentElement.hasAttribute('data-sl40-account-gate'),{},{timeout:30000});
 assert.equal(await first.evaluate(()=>!!trackerData.books['private-marker']),false);assert.equal(await first.evaluate(()=>!!trackerData.books['guest-marker']),true);
 await first.reload({waitUntil:'domcontentloaded'});await first.waitForFunction(()=>typeof window.sw878Navigate==='function',{},{timeout:30000});
 assert.equal(await first.evaluate(()=>swProfile.id),'guest');assert.deepEqual(await first.evaluate(()=>slPrivacyVisible(swProfiles,swProfile,slPrivacyAuthorized,swNative).map(p=>p.id)),['guest']);assert.equal(await first.evaluate(()=>{const original=window.alert;try{window.alert=()=>{};return sw957SwitchProfile('private-a')}finally{window.alert=original}}),false);
 assert.equal(await first.evaluate(()=>!!localStorage.getItem('sw8.private-a.shelfwise.tracker.v1')),true);

 // Populated guest fixture: exercise the existing shelf editor rather than only empty pages.
 const shelfCheck={width:390,route:'populated-library-tools',errors:[]};
 try{
 await guest.close();
 await first.evaluate(()=>{window.sw878Navigate('books');trackerData.customShelves=[{name:'Weekend shelf',bookKeys:[]}];if(!persistTracker())throw Error('Fixture shelf could not be saved');if(typeof window.sl40UndoBusy!=='function')throw Error('Shared session guard is unavailable');if(!sl63kCheck())throw Error('Fixture storage guard rejected library');if(window.sl40UndoBusy())throw Error('Fixture unexpectedly has an active session or import');addToCustomShelf(0)});
 const picker=first.locator('dialog[data-sl40-shelf-editor="true"]');await picker.waitFor({state:'visible',timeout:5000});await picker.locator('input[type=search]').fill('guest-marker');await picker.locator('input[type=checkbox]').first().check();await picker.getByRole('button',{name:'Add selected books'}).click();
 assert.equal(await first.evaluate(()=>trackerData.customShelves[0].bookKeys.includes('guest-marker')),true);await picker.getByRole('button',{name:'Close',exact:true}).click();
 await first.evaluate(()=>{const b=bookCatalog().find(x=>bookKey(x)==='guest-marker');trackerData.books['guest-marker']={...getTrack(b),ownership:'owned',shelf:'to-read',total:100};persistTracker();render()});
 const management=first.locator('#booksPage > .sl40-library-tools');await management.waitFor({state:'visible'});if(!await management.evaluate(n=>n.open))await management.locator(':scope > summary').click();const rules=management.locator('.sl40-smart-rules');await rules.locator('summary').click();await rules.getByRole('textbox',{name:'Shelf name'}).fill('Owned short reads');await rules.getByLabel('Shelf rule',{exact:true}).selectOption('owned');await rules.getByLabel('Optional second shelf rule').selectOption('short');await rules.getByRole('button',{name:'Save shelf',exact:true}).click();
 assert.equal(await first.locator('#sl40SmartShelf').inputValue(),'saved:owned+short:Owned short reads');assert.equal(await first.evaluate(()=>shelfwiseBackupPayload().trackerData.storyloomSmartShelves.some(x=>x.name==='Owned short reads'&&x.mode==='owned+short')),true);
 assert.equal(await first.evaluate(()=>sl40SmartMatches({ownership:'owned',shelf:'to-read',total:100},document.getElementById('sl40SmartShelf').value,localDateString())),true);
 await first.reload({waitUntil:'domcontentloaded'});await first.waitForFunction(()=>typeof window.sw878Navigate==='function'&&document.getElementById('sl40SmartShelf'),{},{timeout:30000});assert.equal(await first.locator('#sl40SmartShelf').inputValue(),'saved:owned+short:Owned short reads');
 }catch(e){shelfCheck.errors.push(e.message)}report.push(shelfCheck);
 }catch(e){privacy.errors.push(e.message)}finally{if(pc)await pc.close();report.push(privacy)}

}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));await writeFile(output+'/report.json',JSON.stringify(report,null,2))}
const failed=report.filter(r=>r.errors.length);console.log(JSON.stringify({checks:report.length,failed:failed.length,failures:failed},null,2));assert.equal(failed.length,0,'Browser release checks failed; inspect screenshots and report');
