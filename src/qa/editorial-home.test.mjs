import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {applyEditorialHome} from '../storyloom-editorial-home.mjs';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../storyloom-editorial-home.css',import.meta.url),'utf8');
test('editorial home is applied exactly once and V31 retained',()=>{
 assert.equal(html.split('id="storyloom-editorial-home-v32"').length,2);
 assert(html.includes('id="storyloom-next-ux-v31"'));
 assert.equal(applyEditorialHome(html,css),html);
});
test('home restyle changes only scoped CSS, not the native application markup or scripts',()=>{
 const old=html.replace('<style id="storyloom-editorial-home-v32">'+css+'</style>','');
 assert.equal(applyEditorialHome(old,css),html);
 assert(old.includes('slRegisterDashboardWidgets'));
 assert(old.includes('sw37-hidden'));
 assert(old.includes('sl989-compact'));
 assert(old.includes('slDashboardDrag'));
 assert(old.includes('slQuickActivityToggle'));
});
test('every stylesheet rule is home scoped and preserves hidden widget state',()=>{
 const noComments=css.replace(/\/\*[\s\S]*?\*\//g,'');
 for(const m of noComments.matchAll(/([^{}]+)\{/g)){
  const selector=m[1].trim();
  if(selector.startsWith('@media'))continue;
  assert(selector.startsWith('html body #readingPage.sl-dashboard-v2'),selector);
 }
 assert(css.includes('>:is([hidden],.sw37-hidden){display:none!important}'));
 assert(css.includes(':focus-visible'));
 assert.throws(()=>applyEditorialHome('<body></body>',css),/V31 baseline missing/);
});
