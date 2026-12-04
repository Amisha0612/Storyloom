import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const file='source/scripts/089-sl63i-onboarding-script.js',style='source/styles/057-sl63i-onboarding-style.css';
let h=readFileSync(file,'utf8');const swap=(a,b)=>{assert(h.includes(a),'Missing search anchor: '+a.slice(0,120));h=h.replace(a,b);};
const score=function slStrictBookScore(b,q){
 const norm=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const query=norm(q);if(!query)return 0;
 const raw=b.owned||b;
 const isbnQuery=String(q).replace(/[\s-]/g,'').toUpperCase();
 if(/^(?:\d{9}[\dX]|\d{13})$/.test(isbnQuery)){
  const ids=[b.isbn,b.isbn13,b.isbn10,raw.isbn,raw.isbn13,raw.isbn10].flat(Infinity).map(v=>String(v??'').replace(/[\s-]/g,'').toUpperCase());
  return ids.includes(isbnQuery)?200:0;
 }
 const fields=[b.title,b.author,b.seriesName,b.series,raw.title,raw.author,raw.seriesName,raw.series].map(v=>norm(typeof v==='object'?'':v)).filter(Boolean);
 const words=query.split(' ');const tokens=fields.flatMap(f=>f.split(' '));
 if(!words.every(w=>tokens.some(t=>t===w||t.startsWith(w))))return 0;
 const title=norm(b.title||raw.title),author=norm(b.author||raw.author);
 if(title===query)return 150;
 if(author===query)return 140;
 if(title.split(' ').join(' ').startsWith(query+' '))return 125;
 if(fields.some(f=>(' '+f+' ').includes(' '+query+' ')))return 110;
 if(words.every(w=>tokens.includes(w)))return 90;
 return 60;
};
swap('const contexts=[];',score.toString()+'\n const contexts=[];');
swap('return window.sl47Merge([...local,...remote],books);','return window.sl47Merge([...local,...remote].filter(b=>slStrictBookScore(b,q)>0),books).filter(b=>slStrictBookScore(b,q)>0).sort((a,b)=>slStrictBookScore(b,q)-slStrictBookScore(a,q)||String(a.title||"").localeCompare(String(b.title||"")));');
swap('panel.setAttribute(\'aria-label\',\'Book search results\');','panel.setAttribute(\'aria-label\',\'Book search results\');document.body.append(panel);');
swap("function paint(){const q=input.value.trim();","function position(){if(panel.hidden)return;const r=input.getBoundingClientRect(),w=Math.min(Math.max(r.width,280),window.innerWidth-24),left=Math.max(12,Math.min(r.left,window.innerWidth-w-12));const below=window.innerHeight-r.bottom-16,above=r.top-16;const up=below<160&&above>below;panel.style.left=left+'px';panel.style.width=w+'px';panel.style.maxHeight=Math.max(80,Math.min(420,up?above:below))+'px';panel.style.top=up?'auto':(r.bottom+6)+'px';panel.style.bottom=up?(window.innerHeight-r.top+6)+'px':'auto';}\n  window.addEventListener('resize',position);window.addEventListener('scroll',position,true);\n  function paint(){const q=input.value.trim();");
swap("panel.replaceChildren();panel.hidden=false;input.setAttribute('aria-expanded','true');","panel.replaceChildren();panel.hidden=false;input.setAttribute('aria-expanded','true');position();");
swap("cover.textContent='▤';","cover.innerHTML='<svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.5\" aria-hidden=\"true\"><rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M8 3v18M11 8h5M11 11h5\"/></svg>';");
swap("img.onerror=()=>img.remove();cover.append(img);","img.onerror=()=>img.remove();img.onload=()=>cover.querySelector('svg')?.remove();cover.append(img);");
swap("s.remote=result.rows||[];","s.remote=(result.rows||[]).filter(b=>slStrictBookScore(b,q)>0);");
writeFileSync(file,h);writeFileSync(style,readFileSync(style,'utf8')+"\n#slHomeGlobalSearch{padding:16px 18px!important;margin:0 0 18px!important;overflow:visible!important;position:relative;min-width:0;}\n#slHomeGlobalSearch h3{font-size:15px;line-height:1.35;margin:0 0 10px!important;font-weight:650;}\n.slInlineHost{position:relative;box-sizing:border-box;min-width:0;max-width:100%;}\n.slInlineHost>input{box-sizing:border-box;width:100%;min-height:42px;margin:0!important;padding:10px 34px 10px 13px!important;border-radius:10px!important;font-size:14px;line-height:20px;}\n.slInlineBrowse{flex:1 1 240px;width:auto;min-width:min(220px,100%);}\n.slInlineDropdown{position:fixed!important;inset:auto;z-index:1005;box-sizing:border-box;margin:0;padding:5px 0!important;max-height:420px;overflow-y:auto;overflow-x:hidden;background:var(--paper,#fff);border-radius:12px;box-shadow:0 8px 26px #0003;scrollbar-width:thin;}\n.slInlineLabel{font-size:11px!important;line-height:16px;font-weight:650;letter-spacing:.035em;padding:10px 13px 6px!important;}\n.slInlineRow{display:flex;align-items:center;gap:10px;min-height:64px;padding:5px 12px!important;margin:0!important;border-bottom:1px solid var(--line,#8883);}\n.slInlineResult{display:flex!important;flex:1 1 0;align-items:center!important;gap:12px!important;min-width:0!important;min-height:54px;padding:4px 0!important;border-radius:6px!important;white-space:normal!important;justify-content:flex-start!important;text-align:left!important;}\n.slInlineCover{width:34px!important;height:49px!important;flex:0 0 34px!important;position:relative;border-radius:4px;display:grid!important;place-items:center;background:#8882;overflow:hidden;}\n.slInlineCover svg{width:16px;height:20px;opacity:.55;}\n.slInlineCover img{position:absolute;inset:0;display:block!important;width:100%!important;height:100%!important;object-fit:cover!important;}\n.slInlineInfo{display:flex!important;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;flex:1;}\n.slInlineInfo strong{display:block;font-size:13px!important;line-height:1.35!important;font-weight:650;overflow-wrap:anywhere;white-space:normal!important;}\n.slInlineInfo small{display:block;font-size:11.5px!important;line-height:1.4!important;white-space:normal!important;color:var(--muted,#777);}\n.slInlineAdd{flex:0 0 auto;min-width:46px!important;padding:6px 10px!important;margin:0!important;min-height:30px;border-radius:7px!important;font-size:12px!important;line-height:16px;white-space:nowrap;}\n.slInlineStatus{margin:0!important;padding:9px 13px!important;font-size:11.5px;line-height:1.4;color:var(--muted,#777);}\n@media(max-width:600px){#slHomeGlobalSearch{padding:13px!important;margin-bottom:12px!important}.slInlineRow{padding:5px 9px!important;gap:7px}.slInlineInfo strong{font-size:13px!important}.slInlineResult{gap:9px!important}.slInlineAdd{padding:6px 8px!important}}\n");
execFileSync(process.execPath,['--check',file],{stdio:'inherit'});execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});console.log('STRICT_SEARCH_AND_LAYOUT_APPLIED');
