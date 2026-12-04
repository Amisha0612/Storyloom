import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readingEditionSelection} from '../storyloom-reading-edition-model.mjs';
import {integrateReadingEdition} from '../storyloom-reading-edition.mjs';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
test('reading edition only presents active books or native verified eligible next reads',()=>{const r=(title,shelf,ok)=>({b:{title},t:{shelf},ok});const a=r('Active','currently-reading'),b=r('Eligible','to-read',true),c=r('Incomplete','to-read',false),d=r('DNF','did-not-finish',true);assert.deepEqual(readingEditionSelection([a,b,c,d,b],x=>x.ok,x=>x.title),{active:[a],next:[b]});assert.deepEqual(readingEditionSelection([b],()=>{throw Error('unverified')},x=>x.title),{active:[],next:[]});});
test('Reading Edition extends original customization and does not persist or embed private records',()=>{const html=read('index.html'),css=read('storyloom-reading-edition.css'),js=read('storyloom-reading-edition.js');assert.equal(html.split('id="storyloom-reading-edition-v36"').length,2);assert.equal(integrateReadingEdition(html,css,js),html);for(const a of ["entries.unshift((function createReadingEdition","id:'sl-v2-reading-edition'","Customize dashboard","slDashboardDrag","sl989-compact","slQuickActivityToggle","sw37-hidden"])assert(html.includes(a),a);assert(!/localStorage|sessionStorage|persistTracker|fetch\(/.test(js));assert(css.includes('var(--paper)'));assert(css.includes('prefers-reduced-motion'));assert(!/\.shelf-nav|\.mobile-nav|#booksPage|#seriesPage|#discoverPage/.test(css));});

test('actual assembled release keeps the existing dashboard button binding',()=>{const html=read('index.html');assert(html.includes("const slDashCustomize=B('Customize dashboard',"));assert(html.includes('window.slDashboardCustomizeButton=slDashCustomize'));});
