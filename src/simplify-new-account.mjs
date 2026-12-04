import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const paths=readdirSync('source/scripts').filter(f=>f.endsWith('.js')).map(f=>'source/scripts/'+f);
const file=paths.find(f=>readFileSync(f,'utf8').includes('function sl42Mount()'));if(!file)throw Error('Identity mount missing');
let s=readFileSync(file,'utf8');
const anchor="panel.dataset.sl44Mode=linked()?'link':signup?'signup':'signin';";
if(!s.includes(anchor))throw Error('Missing mode anchor');
s=s.replace(anchor,anchor+"queueMicrotask(()=>{const b=$('sl42Legacy');if(b&&!linked()){b.hidden=false;b.style.removeProperty('display');b.textContent='Use username and password';}});");
s += "\n;("+function(){
function mount(){
 const panel=document.getElementById('sl997CloudPanel'),identity=document.getElementById('sl42Identity');
 if(!panel||!identity)return;
 const legacy=document.getElementById('sl42Legacy');if(legacy&&panel.dataset.sl44Mode!=='link'&&legacy.textContent!=='Use username and password')legacy.textContent='Use username and password';
 const submit=document.getElementById('sl42Submit');if(submit&&panel.dataset.sl44Mode==='signin'&&submit.textContent!=='Sign in')submit.textContent='Sign in';
}
let queued=false;const observer=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mount();});});function start(){observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['data-sl44-mode']});mount();}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
}.toString()+")();\n";
writeFileSync(file,s);
execFileSync(process.execPath,['--check',file],{stdio:'inherit'});
execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});
console.log('NEW_ACCOUNT_ENTRY_READY');
