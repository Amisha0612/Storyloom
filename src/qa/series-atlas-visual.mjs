import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve('dist'),output=resolve('qa-artifacts/atlas');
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

const browser=await chromium.launch({headless:true,args:['--no-sandbox']});const report=[];
try{for(const [width,height] of [[1440,1024],[320,740],[390,844],[430,932]])for(const mode of ['light','dark'])for(const state of ['guest','populated']){
const context=await browser.newContext({viewport:{width,height},colorScheme:mode,serviceWorkers:'block',reducedMotion:'reduce',isMobile:width<=430,hasTouch:width<=430});
const page=await context.newPage(),errors=[],entry={width,height,mode,state,errors};page.on('pageerror',e=>errors.push(e.message));const theme='starry';
try{await context.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
if(state==='populated'){await page.addInitScript(({mode,theme})=>{
    if(localStorage.getItem('visual.fixture.seeded'))return;
    localStorage.setItem('visual.fixture.seeded','1');
    localStorage.setItem('sw8.profiles',JSON.stringify([{id:'visual-fixture',name:'Sample reading library',demo:false}]));
    localStorage.setItem('sw8.active','visual-fixture');localStorage.setItem('storyloom.guestProfile','visual-fixture');
    const prefix='sw8.visual-fixture.',titles=['A Court of Thorns and Roses','Pride and Prejudice','A Court of Mist and Fury','A Court of Wings and Ruin','The Hunger Games','Catching Fire','Mockingjay','The Hobbit','The Fellowship of the Ring','The Two Towers','The Return of the King','Jane Eyre'];
    localStorage.setItem(prefix+'storyloom.ui.themeStudio.105',JSON.stringify({theme,mode,background:'plain',decor:false,animations:false,rotation:'off',surface:'minimal',overrides:{}}));
    localStorage.setItem(prefix+'shelfwise.tracker.v1',JSON.stringify({books:{'visual-a':{shelf:'currently-reading',page:54,total:200},'visual-b':{shelf:'read',rating:5,finished:'2026-12-06',total:260},'visual-c':{shelf:'to-read',total:180}},sessions:[{id:'visual-a',date:'2026-12-06',minutes:32,pages:18,thought:'A memorable chapter.'}],customBooks:titles.map((title,i)=>({bookId:'visual-'+String.fromCharCode(97+i),title,author:['Sarah J. Maas','Jane Austen','Sarah J. Maas','Sarah J. Maas','Suzanne Collins','Suzanne Collins','Suzanne Collins','J.R.R. Tolkien','J.R.R. Tolkien','J.R.R. Tolkien','J.R.R. Tolkien','Charlotte Brontë'][i],pages:[200,260,180,699,374,391,390,310,423,352,416,507][i],seriesName:({0:'A Court of Thorns and Roses',2:'A Court of Thorns and Roses',3:'A Court of Thorns and Roses',4:'The Hunger Games',5:'The Hunger Games',6:'The Hunger Games',8:'The Lord of the Rings',9:'The Lord of the Rings',10:'The Lord of the Rings'})[i],number:({0:1,2:2,3:3,4:1,5:2,6:3,8:1,9:2,10:3})[i]})),libraryBase:{books:[],series:[],version:8},customShelves:[{name:'Weekend reads',bookKeys:['visual-c']}],sw37:{favorites:['visual-b']},goal:12}));
   },{mode,theme});
   }else{await page.addInitScript(({mode,theme})=>{localStorage.setItem('sw8.profiles',JSON.stringify([{id:'atlas-empty',name:'Guest library',demo:false}]));localStorage.setItem('sw8.active','atlas-empty');localStorage.setItem('storyloom.guestProfile','atlas-empty');localStorage.setItem('sw8.atlas-empty.storyloom.ui.themeStudio.105',JSON.stringify({theme,mode,background:'plain',decor:false,animations:false,rotation:'off',surface:'minimal',overrides:{}}));localStorage.setItem('sw8.atlas-empty.shelfwise.tracker.v1',JSON.stringify({books:{},libraryBase:{books:[],series:[],version:8},customBooks:[]}))},{mode,theme})}
await page.goto(base,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>typeof window.sw878Navigate==='function'&&!!document.querySelector('.sl-atlas-search'),{},{timeout:25000});await page.evaluate(()=>window.sw878Navigate('series'));await page.locator('#seriesPage').waitFor({state:'visible'});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
const prefix=output+'/'+state+'-'+mode+'-'+width;await page.screenshot({path:prefix+'-overview.png',animations:'disabled'});
entry.overview=await page.locator('#seriesPage').evaluate(n=>({tone:n.dataset.atlasTone,scope:n.dataset.atlasPublic,titles:[...n.querySelectorAll('.sl-atlas-title')].map(x=>x.textContent),visibleRows:[...n.querySelectorAll('.sl-atlas-row')].filter(x=>x.getClientRects().length&&getComputedStyle(x).display!=='none').length,overflow:document.documentElement.scrollWidth-document.documentElement.clientWidth,art:getComputedStyle(n.querySelector('.sl-atlas-heading'),'::after').backgroundImage!=='none'}));
if(entry.overview.visibleRows<3)errors.push('Expected visible series rows');if(entry.overview.tone!==mode)errors.push('Theme mismatch');if(entry.overview.overflow>3)errors.push('Overview overflow');if(!entry.overview.art)errors.push('Missing atlas artwork');
const first=page.locator('#seriesGrid .sl-atlas-title').first();if(await first.count()){await first.focus();await page.keyboard.press('Enter');await page.locator('#slAtlasDetailHero').waitFor({state:'visible',timeout:6000});await page.screenshot({path:prefix+'-detail.png',animations:'disabled'});entry.detail=await page.locator('#backdrop .modal').evaluate(n=>({title:n.querySelector('#mTitle').textContent,rows:n.querySelectorAll('#mBookGrid .bookmini').length,steps:n.querySelectorAll('.sl-atlas-step').length,overflow:n.scrollWidth-n.clientWidth,next:n.querySelector('.sl-atlas-next-card button')?.textContent,relationshipOpen:n.querySelector('#slAtlasRelationship')?.open}));if(!entry.detail.rows||entry.detail.rows!==entry.detail.steps)errors.push('Missing numbered order');if(entry.detail.overflow>3)errors.push('Detail overflow');if(entry.detail.relationshipOpen)errors.push('Relationship map open by default');await page.locator('#close').click();if(!await first.evaluate(n=>document.activeElement===n))errors.push('Back focus not restored')}
}catch(e){errors.push(e.message);try{await page.screenshot({path:output+'/'+state+'-'+mode+'-'+width+'-failure.png'})}catch{}}finally{report.push(entry);await context.close()}
}}finally{await browser.close();await new Promise(r=>server.close(r));await writeFile(output+'/report.json',JSON.stringify(report,null,2))}console.log(JSON.stringify(report,null,2));if(report.some(x=>x.errors.length))process.exitCode=1;
