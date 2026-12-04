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
