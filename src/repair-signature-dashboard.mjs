import {readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';
const p='patch-signature-dashboard.mjs';let s=readFileSync(p,'utf8');
function rep(a,b){assert.equal(s.split(a).length,2,'Unexpected dashboard patch anchor: '+a);s=s.replace(a,()=>b);}
rep("const js='source/scripts/091-inline.js'","const js='source/scripts/089-sl63i-onboarding-script.js'");
rep("custom.append(opts);root.append(custom);home.prepend(root);","custom.append(opts);custom.open=true;const original=window.slDashboardCustomizeButton;if(original&&typeof window.slAppendSignatureWidgetOptions==='undefined'){window.slAppendSignatureWidgetOptions=list=>{if(list&&typeof list.append==='function')list.append(custom);};original.classList.add('secondary','sl-signature-customize-button');root.append(original);}else root.append(custom);home.prepend(root);");
rep("Customize new dashboard sections","New dashboard sections");
rep("if(typeof window==='undefined'||typeof document==='undefined'||window.slSignatureHome)return;","if(typeof window==='undefined'||typeof document==='undefined'||typeof document.createElement!=='function'||window.slSignatureHome)return;");
writeFileSync(p,s);
const native='source/scripts/016-data.js';let n=readFileSync(native,'utf8');
const start=n.indexOf('// Dashboard widgets:'),end=n.indexOf('// Palette preferences',start);assert(start>=0&&end>start,'Existing dashboard widget system not found');const region=n.slice(start,end);
console.log('LEGACY_DASHBOARD_WIDGET_SOURCE',region.slice(0,11000).replace(/\n/g,' '));
const anchor="homebar.append(B('Customise dashboard',()=>{showWidgets();wd.showModal()}));applyWidgets();";
assert.equal(n.split(anchor).length,2,'Existing customizer button anchor changed');
let defaults='';
// Only use the widget preference key found inside its own initialization code; never reset an existing saved preference.
const get=[...region.matchAll(/\b(?:swStorage|localStorage)\.getItem\(\s*([^()\n;]{1,160})\s*\)/g)].map(m=>m[0]);
if(get.length===1){
 const expr=get[0];defaults="try{if("+expr+"==null){for(let i=0;i<64;i++){showWidgets();const checked=widgetList.querySelector('input[type=checkbox]:checked');if(!checked)break;checked.click();}console.info('Legacy dashboard widgets default to off');}}catch(e){console.warn('Dashboard defaults',e);}";
 console.log('LEGACY_DASHBOARD_DEFAULTS_HOOK',expr);
}else console.log('LEGACY_DASHBOARD_DEFAULTS_NEEDS_REVIEW',JSON.stringify(get));
const replacement="const slDashCustomize=B('Customise dashboard',()=>{showWidgets();window.slAppendSignatureWidgetOptions?.(widgetList);wd.showModal()});homebar.append(slDashCustomize);window.slDashboardCustomizeButton=slDashCustomize;"+defaults+"applyWidgets();";
n=n.replace(anchor,()=>replacement);writeFileSync(native,n);
console.log('DASHBOARD_CUSTOMIZER_INTEGRATED');
