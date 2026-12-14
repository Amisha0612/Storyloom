// QA only: inspect a rendered fixture, never a user's private account.
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);

export async function auditUI(page,entry,scope='body'){
 await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 if(!await page.evaluate(()=>!!window.axe))await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
 const axe=await page.evaluate(async scope=>{const root=document.querySelector(scope);if(!root)throw Error('Missing audit surface '+scope);const result=await window.axe.run(root,{runOnly:{type:'rule',values:['color-contrast','button-name','link-name','label','aria-valid-attr-value','aria-required-attr','image-alt','target-size']},resultTypes:['violations','incomplete']});const simplify=x=>({id:x.id,impact:x.impact,nodes:x.nodes.map(n=>({target:n.target,summary:n.failureSummary,html:n.html.slice(0,300),data:n.any.map(y=>y.data)}))});return {violations:result.violations.map(simplify),incomplete:result.incomplete.map(simplify)}},scope);
 const geometry=await page.evaluate(scope=>{
  const root=document.querySelector(scope),doc=document.documentElement,round=x=>Math.round(x*10)/10;
  const visible=n=>!!n.getClientRects().length&&!n.closest('[hidden],[inert],[aria-hidden=true]')&&getComputedStyle(n).visibility==='visible';
  const name=n=>n.tagName.toLowerCase()+(n.id?'#'+n.id:'')+(typeof n.className==='string'&&n.className.trim()?'.'+n.className.trim().split(/\s+/).slice(0,3).join('.'):'');
  const controls='button,a[href],input:not([type=hidden]),select,textarea,summary,[role=button],[role=tab]';
  const components=[root,...root.querySelectorAll('section,article,header,nav,fieldset,details,dialog,form,table,ul,ol,h1,h2,h3,h4,'+controls)].filter(visible);
  const records=components.map(n=>{const r=n.getBoundingClientRect(),c=getComputedStyle(n);return {component:name(n),label:(n.getAttribute('aria-label')||n.textContent||'').trim().slice(0,80),x:round(r.x),y:round(r.y),w:round(r.width),h:round(r.height),padding:[c.paddingTop,c.paddingRight,c.paddingBottom,c.paddingLeft],margin:[c.marginTop,c.marginRight,c.marginBottom,c.marginLeft],gap:[c.rowGap,c.columnGap],align:c.alignItems,justify:c.justifyContent,display:c.display,overflow:[c.overflowX,c.overflowY],scroll:[n.scrollWidth,n.scrollHeight],client:[n.clientWidth,n.clientHeight]};});
  const findings=[],review=[];const emit=(arr,kind,n,detail)=>arr.push({kind,component:name(n),detail});
  if(doc.scrollWidth>doc.clientWidth+3)emit(findings,'document-overflow',root,doc.scrollWidth-doc.clientWidth);
  for(const n of components){const r=n.getBoundingClientRect(),c=getComputedStyle(n);if(n.matches(controls)&&!n.disabled&&!n.closest('[aria-disabled=true]')&&r.width>0&&r.height>0){
   if(r.width<24||r.height<24)emit(review,'small-control',n,[round(r.width),round(r.height)]);
   if(n.matches('button,summary,[role=button]')&&n.clientWidth>0&&n.scrollWidth>n.clientWidth+4&&c.whiteSpace!=='nowrap'&&['hidden','clip'].includes(c.overflowX))emit(review,'clipped-action-content',n,[n.scrollWidth,n.clientWidth]);
   if(!n.closest('svg')&&!n.closest('label')&&r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth){const x=Math.min(innerWidth-1,Math.max(0,r.left+r.width/2)),y=Math.min(innerHeight-1,Math.max(0,r.top+r.height/2));const hit=document.elementFromPoint(x,y);if(hit&&!n.contains(hit)&&!hit.contains(n)){emit(review,'obscured-control',n,name(hit));const describe=e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e);return {component:name(e),id:e.id||'',label:(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,100),rect:[round(r.left),round(r.top),round(r.width),round(r.height)],position:c.position,closedDetails:!!e.closest('details:not([open])')&&!e.closest('summary'),ancestors:[e.parentElement,e.parentElement?.parentElement,e.parentElement?.parentElement?.parentElement].filter(Boolean).map(name)}};review.at(-1).evidence={control:describe(n),blocker:describe(hit),dock:!!hit.closest('#sl40Dock'),point:[round(x),round(y)]};}}
  }
  if(n.clientWidth>0&&n.scrollWidth>n.clientWidth+4&&!['auto','scroll','visible'].includes(c.overflowX))emit(review,'clipped-content',n,[n.scrollWidth,n.clientWidth]);
  }
  for(const parent of components){const c=getComputedStyle(parent);if(!['flex','inline-flex','grid','inline-grid'].includes(c.display))continue;const children=[...parent.children].filter(n=>visible(n)&&n.matches(controls)&&!['absolute','fixed'].includes(getComputedStyle(n).position));for(let i=0;i<children.length;i++)for(let j=i+1;j<children.length;j++){const a=children[i].getBoundingClientRect(),b=children[j].getBoundingClientRect(),w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(w>3&&h>3)emit(review,'overlapping-sibling-controls',parent,[name(children[i]),name(children[j]),round(w),round(h)])}}
  return {count:records.length,records,findings,review};
 },scope);
 entry.uiQuality={scope,axe,geometry};
 for(const v of axe.violations)entry.errors.push('Accessibility '+v.id+': '+v.nodes.length+' violation(s)');
 for(const f of geometry.findings)entry.errors.push('Layout '+f.kind+': '+f.component+' '+JSON.stringify(f.detail));
 // Incomplete contrast (e.g. image or gradient backgrounds) and heuristics are retained for visual review; never silently marked passed.
 return entry.uiQuality;
}
