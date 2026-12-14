import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const path='source/scripts/091-inline.js';let s=readFileSync(path,'utf8');
const addition=String.raw`
;(()=>{if(typeof window==='undefined'||typeof document==='undefined'||typeof MutationObserver==='undefined'||typeof NodeFilter==='undefined'||window.slInlineReadingNotes)return;window.slInlineReadingNotes=true;
const marker=/\s*Reading note:\s*([^\n]+?)\s*$/i;
const ignored='script,style,textarea,input,select,option,button,a,[contenteditable="true"],strong.sl-inline-reading-note';
function format(n){if(n.nodeType!==3||!n.parentElement||n.parentElement.closest(ignored))return;const text=n.nodeValue||'',m=marker.exec(text);if(!m||!m[1]||m[1].length>600||!/[.!?]$/.test(m[1]))return;const tail=m[1].trim();if(!/^(?:Book \d|Part of|Can be read|With a |No cliffhanger|Contains a cliffhanger)/i.test(tail))return;const before=text.slice(0,m.index),frag=document.createDocumentFragment();if(before){frag.append(document.createTextNode(before.trimEnd()),document.createElement('br'),document.createElement('br'));}const strong=document.createElement('strong');strong.className='sl-inline-reading-note';strong.textContent=tail;frag.append(strong);n.replaceWith(frag);}
function scan(node){if(node.nodeType===3){format(node);return;}if(node.nodeType!==1||node.closest(ignored)||!String(node.textContent||'').includes('Reading note:'))return;const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);const found=[];for(let t=walker.nextNode();t;t=walker.nextNode())if(t.nodeValue.includes('Reading note:'))found.push(t);found.forEach(format);}
function start(){if(!document.body)return;scan(document.body);new MutationObserver(records=>{for(const r of records){if(r.type==='characterData')format(r.target);else for(const n of r.addedNodes)scan(n);}}).observe(document.body,{subtree:true,childList:true,characterData:true});}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
})();
`;
assert(!s.includes('slInlineReadingNotes'),'Duplicate inline note formatter');writeFileSync(path,s+'\n'+addition+'\n');console.log('INLINE_READING_NOTE_UI_PATCHED');
