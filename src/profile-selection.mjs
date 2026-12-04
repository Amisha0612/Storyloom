import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const paths=readdirSync('source/scripts').filter(f=>f.endsWith('.js')).map(f=>'source/scripts/'+f);
const file=paths.find(f=>readFileSync(f,'utf8').includes('function sl42Mount()'));if(!file)throw Error('Identity mount missing');
let s=readFileSync(file,'utf8');
const candidates=['This reading profile belongs to another Storyloom account','Switch profiles before signing in','belongs to another','expectedAccount','function sl42Firebase','function sl42Marker'];
for(const p of paths){let x=readFileSync(p,'utf8');if(p!==file&&!x.includes('expectedAccount'))continue;for(const term of candidates){const i=x.indexOf(term);if(i>=0)console.log('PROFILE_DIAG '+term+' '+x.slice(Math.max(0,i-350),i+350));}}
let api=readFileSync('cloud/firebase-auth.mjs','utf8');for(const term of ['expectedAccount','belongs to another','Switch profiles']){let i=api.indexOf(term);if(i>=0)console.log('SERVER_PROFILE_DIAG '+api.slice(Math.max(0,i-200),i+350));}
s += "\n;("+function(){
function mount(){
 const identity=document.getElementById('sl42Identity'),panel=document.getElementById('sl997CloudPanel');
 if(!identity||!panel||identity.querySelector('#slSeparateProfile'))return;
 const button=document.createElement('button');button.id='slSeparateProfile';button.type='button';button.className='secondary';button.textContent='Open another reading profile';button.onclick=()=>{if(typeof sw8ProfilesUI==='function')sw8ProfilesUI(false);};
 const fresh=document.createElement('button');fresh.type='button';fresh.className='secondary';fresh.textContent='Start a separate library';fresh.onclick=()=>{if(sw954Restoring||sw956ImportBusy)return;if(!confirm('Create a separate reading profile? Your existing library remains saved on this browser.'))return;if(typeof sw8Create==='function')sw8Create('Google library',false);};
 const wrap=document.createElement('div');wrap.id='slSeparateProfile';button.removeAttribute('id');wrap.style.cssText='display:flex;flex-wrap:wrap;gap:8px;margin-top:12px';wrap.append(button,fresh);identity.append(wrap);
}
let queued=false;const observer=new MutationObserver(()=>{if(queued)return;queued=true;requestAnimationFrame(()=>{queued=false;mount();});});function start(){observer.observe(document.body,{childList:true,subtree:true});mount();}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true});else start();
}.toString()+")();\n";
writeFileSync(file,s);execFileSync(process.execPath,['--check',file],{stdio:'inherit'});execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});console.log('PROFILE_SELECTION_READY');
