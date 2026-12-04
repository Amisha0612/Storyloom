import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
const here=name=>new URL(name,import.meta.url);
const anchors=JSON.parse(readFileSync(here('storyloom-next-ux-anchors.json'),'utf8'));
const js=readFileSync(here('storyloom-next-ux.js'),'utf8'),css=readFileSync(here('storyloom-next-ux.css'),'utf8');
const marker='storyloom-next-ux-v31';
export function applyUx(input){
 if(input.includes(`id="${marker}"`))return {html:input,changes:[]};
 let html=input; const changes=[];
 for(const [name,before,after] of anchors){
   if(html.includes(after)){changes.push(`${name}: already present`);continue;}
   if(name==='author auto search'&&html.includes('if(!sl63gAutoAttempted&&!sl47Busy&&dialog.open&&q.length>=2)')){changes.push(`${name}: newer automatic search preserved`);continue;}
   // V21 changes the legacy filter heading, without changing its behavior.
   if(name==='series filters' && !html.includes(before)){
     const current=before.replace("label.textContent='Explore the listed reading order';","label.textContent='Filter reading order';");
     assert.equal(html.split(current).length,2,'Missing or ambiguous release anchor: series filters (V21)');
     html=html.replace(current,()=>after);changes.push(name);continue;
   }
   // V8 adds a native page turn and the edition-position write after canvas
   // commit. Preserve edition tracking, replace only the visual effect.
   if(name==='PDF turn' && !html.includes(before)){
     const current="const slTurnDirection=target>pdfCurrent?1:-1;pdfCurrent=target;if(pageChanged&&!stagedCanvas&&!alreadySaved)window.slReaderNavigation?.turn(canvas,slTurnDirection);const editionIdentity";
     assert.equal(html.split(current).length,2,'Expected one V8 PDF commit');
     html=html.replace(current,"pdfCurrent=target;window.slPageTurn?.play(slTurn,canvas);const editionIdentity");changes.push(name);continue;
   }
   // V21 wraps publication metadata. Unwrap it before relocating the existing
   // dynamic details element so a second, empty summary never remains.
   if(name==='series source title'){
     const wrapped='<details class="sl21-series-evidence"><summary>Sources &amp; publication notes</summary><div class="evidence" id="evidence"></div><div class="modaltools" id="mLinks"></div></details>';
     if(html.includes(wrapped)){assert.equal(html.split(wrapped).length,2);html=html.replace(wrapped,'<div class="evidence" id="evidence"></div><div class="modaltools" id="mLinks"></div>');}
     const sync="const sync=()=>{d.open=!mobile.matches};mobile.addEventListener('change',sync)";
     if(html.includes(sync)){assert.equal(html.split(sync).length,2);html=html.replace(sync,"const sync=()=>{d.open=false};mobile.addEventListener('change',sync)");}
   }
   // Current production injects route and motion hooks before this stage. Keep
   // the route callback, replace only the overlapping visual effect.
   if(name==='book detail transition' && !html.includes(before)){
     const native="window.slNativeMotion?.detail(enc);const refresh=document.getElementById('refreshOpenBookDetails');";
     assert.equal(html.split(native).length,2,'Expected one native book detail hook');
     html=html.replace(native,"window.slReleaseMotion?.detail(enc);const refresh=document.getElementById('refreshOpenBookDetails');");
     const flip="run(document.getElementById('bookDetailsCover'),'sl29-flip')";
     if(html.includes(flip)){assert.equal(html.split(flip).length,2);html=html.replace(flip,'void 0');}
     changes.push(name);continue;
   }
   if(name==='successful completion' && !html.includes(before)){
     const native="if(chosenShelf==='read'&&old.shelf!=='read')window.slNativeMotion?.celebrate()";
     assert.equal(html.split(native).length,2,'Expected one native completion hook');
     html=html.replace(native,"if(chosenShelf==='read'&&old.shelf!=='read'){window.slNativeMotion?.celebrate();window.slReleaseMotion?.confirm('finished')}");
     changes.push(name);continue;
   }
   assert.equal(html.split(before).length,2,`Missing or ambiguous release anchor: ${name}`);
   html=html.replace(before,()=>after);changes.push(name);
 }
 assert(!/<\/script/i.test(js)&&!/<\/style/i.test(css),'Unexpected closing tag in overlay');
 new Script(js,{filename:'storyloom-next-ux.js'});
 assert.equal(html.split('</body>').length,2,'Expected exactly one body end');
 html=html.replace('</body>',()=>`<style id="${marker}">${css}</style>\n<script id="${marker}-script">${js}</script>\n</body>`);
 // Check classic inline scripts changed by the anchored edits, not just the added overlay.
 const scripts=text=>[...text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].filter(m=>!/(?:\bsrc\s*=|\btype\s*=\s*['"](?:module|application\/json|application\/ld\+json)['"])/i.test(m[1])).map(m=>m[2]);
 const previous=new Set(scripts(input));for(const body of scripts(html)){if(!previous.has(body))new Script(body,{filename:'modified-inline-script.js'});}
 return {html,changes};
}
if(process.argv[1]&&new URL(`file://${process.argv[1]}`).pathname===new URL(import.meta.url).pathname){const target=process.argv[2]||'index.html';const input=readFileSync(target,'utf8');const {html,changes}=applyUx(input);if(html!==input){writeFileSync(target+'.ux-tmp',html);renameSync(target+'.ux-tmp',target);}console.log('UX stage:',changes.join(', '));}
