import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const paths=readdirSync('source/scripts').filter(f=>f.endsWith('.js')).map(f=>'source/scripts/'+f);
const file=paths.find(f=>f.includes('sl63i-onboarding-script'));if(!file)throw Error('Home onboarding source missing');
let s=readFileSync(file,'utf8');
for(const p of paths){const x=readFileSync(p,'utf8');for(const needle of ['Want to use your library on another device?','function sw830Typing','function openAddBook']){const i=x.indexOf(needle);if(i>=0)console.log('HOME_SOURCE '+needle+' '+x.slice(Math.max(0,i-150),i+450).replace(/\n/g,' '));}}
s += "\n;("+function(){
 const home=document.getElementById('readingPage');if(!home||document.getElementById('slHomeGlobalSearch'))return;
 const root=document.createElement('section');root.id='slHomeGlobalSearch';root.className='panel';root.style.cssText='margin:0 0 16px;padding:14px';
 const heading=document.createElement('h3');heading.textContent='Find your next book';heading.style.margin='0 0 8px';
 const form=document.createElement('form');form.style.cssText='display:flex;flex-wrap:wrap;gap:8px;align-items:center';
 const input=document.createElement('input');input.type='search';input.placeholder='Search books, authors or ISBN';input.setAttribute('aria-label','Global book search');input.required=true;input.style.cssText='flex:1 1 180px;min-width:0';
 const search=document.createElement('button');search.type='submit';search.textContent='Search';
 const online=document.createElement('button');online.type='button';online.className='secondary';online.textContent='Search online';
 form.append(input,search,online);root.append(heading,form);home.prepend(root);
 function librarySearch(){const q=input.value.trim();if(!q)return;window.sw878Navigate('books');const target=document.getElementById('search');if(target){target.value=q;target.dispatchEvent(new Event('input',{bubbles:true}));target.dispatchEvent(new Event('change',{bubbles:true}));target.focus();}}
 form.addEventListener('submit',e=>{e.preventDefault();librarySearch();});
 online.onclick=()=>{const q=input.value.trim();if(!q){input.focus();return;}openAddBook();const target=document.getElementById('sw8query');if(target){target.value=q;target.dispatchEvent(new Event('input',{bubbles:true}));if(typeof sw830Typing==='function')sw830Typing();target.focus();}};
 const refresh=()=>{const connected=document.getElementById('sl997CloudPanel')?.dataset.accountState==='connected';for(const node of home.querySelectorAll('p,small,div')){if(node.children.length||!node.textContent.includes('Want to use your library on another device?'))continue;let parent=node.parentElement;while(parent&&parent!==home){const txt=parent.textContent;if(txt.includes('Sign in to Cloud')&&txt.includes('Create an account')){parent.style.setProperty('display',connected?'none':'','important');break;}parent=parent.parentElement;}}};
 let pending=false;const obs=new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;refresh();});});obs.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-account-state']});refresh();
}.toString()+")();\n";
writeFileSync(file,s);execFileSync(process.execPath,['--check',file],{stdio:'inherit'});execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});console.log('HOME_GLOBAL_SEARCH_READY');
