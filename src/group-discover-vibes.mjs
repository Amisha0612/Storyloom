import {readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['--test','discover-trope-picker.test.mjs'],{stdio:'inherit'});
const path='source/scripts/004-catalogue-or-library-data.js';let source=readFileSync(path,'utf8');const a=source.indexOf('function sw968BuildExplorer('),b=source.indexOf('\nfunction ',a+1);assert(a>=0&&b>a,'Explorer boundaries missing');let s=source.slice(a,b);
function rep(from,to){assert(s.includes(from),'Trope picker anchor missing: '+from.slice(0,160));s=s.replace(from,()=>to);}
rep('const modeBtns={};',`const modeBtns={};
 const tropePicker=S('Choose tropes',[['','Choose a trope…']]);tropePicker.id='slDiscoverTropePicker';tropePicker.style.cssText='width:100%;min-width:0;min-height:44px;box-sizing:border-box';
 const pickerWrap=E('div');pickerWrap.style.cssText='width:100%;min-width:0;margin:10px 0';pickerWrap.hidden=true;
 const pickerLabel=E('label','Find a trope');pickerLabel.htmlFor=tropePicker.id;pickerLabel.style.cssText='display:block;font-size:.8rem;margin-bottom:6px;font-weight:600';
 const pickerHint=E('small','','muted');pickerHint.style.cssText='display:block;margin-top:6px;font-size:.78rem';pickerHint.setAttribute('aria-live','polite');
 pickerWrap.append(pickerLabel,tropePicker,pickerHint);
 tropePicker.onchange=()=>{const key=tropePicker.value;if(!key)return;if(key==='__unclassified'){chosen.clear();missingOnly=true}else if(key.startsWith('trope|')){missingOnly=false;chosen.has(key)?chosen.delete(key):chosen.add(key)}tropePicker.value='';limit=24;draw();};
 `);
rep('modes,chips);selection.append','modes,pickerWrap,chips);selection.append');
const start=s.indexOf('chips.replaceChildren();const list='),end=s.indexOf('rule.textContent=',start);assert(start>=0&&end>start,'Discover rendering boundaries changed');
const rendering=`chips.replaceChildren();
 const list=[...counts].filter(([k])=>k.startsWith(mode+'|')).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
 const isTrope=mode==='trope';
 pickerWrap.hidden=!isTrope;pickerWrap.style.display=isTrope?'block':'none';chips.hidden=isTrope;chips.style.display=isTrope?'none':'';
 const missing=classified.filter(z=>!z.labels.some(k=>k.startsWith(mode+'|'))).length;
 if(isTrope){
  const placeholder=new Option('Choose a trope…','');tropePicker.replaceChildren(placeholder);
  for(const group of slDiscoverPickerGroups(list,labelText,chosen)){
   const options=E('optgroup');options.label=group.emoji+' '+group.title;
   for(const item of group.items){const label=(item.selected?'✓ ':'')+slDiscoverVibeIcon(item.name,'trope')+' '+item.name+' ('+item.count+')';options.append(new Option(label,item.key));}
   tropePicker.append(options);
  }
  if(missing)tropePicker.append(new Option('Unclassified ('+missing+')','__unclassified'));
  tropePicker.value='';tropePicker.disabled=!list.length&&!missing;
  const n=[...chosen].filter(k=>k.startsWith('trope|')).length;
  pickerHint.textContent=missingOnly?'Showing unclassified books':n?n+' trope'+(n===1?'':'s')+' selected · choose another to refine':list.length+' tropes available · search or choose a category';
 }else{
  for(const [k,c] of list){const n=labelText(k),btn=B('',()=>{missingOnly=false;chosen.has(k)?chosen.delete(k):chosen.add(k);limit=24;draw();[...chips.querySelectorAll('button[data-label]')].find(b=>b.dataset.label===k)?.focus({preventScroll:true})});btn.dataset.label=k;btn.setAttribute('aria-pressed',String(chosen.has(k)));const emoji=E('span',mode==='collection'?(icons[n]||'✦'):slDiscoverVibeIcon(n,mode));emoji.setAttribute('aria-hidden','true');btn.append(emoji,E('span',n),E('small',String(c)),E('span',chosen.has(k)?'✓':'','sl987-checkmark'));chips.append(btn)}
  if(mode!=='collection'&&missing){const b=B('Unclassified · '+missing,()=>{missingOnly=!missingOnly;chosen.clear();limit=24;draw()});b.setAttribute('aria-pressed',String(missingOnly));chips.append(b)}
  if(!chips.children.length)chips.append(E('p','No available labels in this scope. Try another scope or enrich metadata.','muted'));
 }
 `;
s=s.slice(0,start)+rendering+s.slice(end);
assert(s.includes("sw952DiscoveryCandidates(all,'','',avoid.checked,eligibleType)")&&s.includes('chosen.has(key)?chosen.delete(key):chosen.add(key)'),'Existing filtering changed unexpectedly');
assert(!s.includes("['subject','Subjects']"),'Separate subject filter returned');
source=source.slice(0,a)+readFileSync('discover-vibe-groups.js','utf8')+'\n'+readFileSync('discover-trope-picker.js','utf8')+'\n'+s+source.slice(b);
writeFileSync(path,source);execFileSync(process.execPath,['--check',path],{stdio:'inherit'});console.log('DISCOVER_SINGLE_TROPE_PICKER_APPLIED');
