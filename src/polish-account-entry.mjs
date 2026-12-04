import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const paths=readdirSync('source/scripts').filter(x=>x.endsWith('.js')).map(x=>'source/scripts/'+x);
let modes=0,helps=0;
for(const f of paths){let s=readFileSync(f,'utf8'),old=s;
if(s.includes('const mode=()=>{$(\'sl42Title\')')){const anchor="const mode=()=>{";const i=s.indexOf(anchor,s.indexOf('function sl42Mount()'));if(i<0)throw Error('Identity mode missing');s=s.slice(0,i)+s.slice(i).replace(anchor,anchor+"panel.dataset.sl44Mode=linked()?'link':signup?'signup':'signin';$('sl42Reset').hidden=signup||linked();$('sl42Legacy').hidden=signup||linked();$('sl42EmailPassword').placeholder=signup?'Create a password':'Your password';identity.querySelector('.sl39-subtitle').textContent=signup?'A little space for every story.':linked()?'Connect another way to sign in.':'Your library, wherever you read.';");modes++;}
if(s.includes('const accountHelp=el("aside","sl41-account-help")')){const a=s.indexOf('const accountHelp=el("aside","sl41-account-help")'),b=s.indexOf('sl43OrganizeAccount(cloud,views,profileButton);',a);if(b<0)throw Error('Help block missing');s=s.slice(0,a)+s.slice(b);helps++;}
if(old!==s)writeFileSync(f,s);}
if(modes!==1||helps!==1)throw Error('Expected one auth mode and one redundant help block: '+modes+','+helps);
const css='source/styles/059-sl1038-touch-a11y.css';
const rules=`
/* 10.40.2: cohesive account entry */
html body #sw7Extra .sl40-settings-pane[data-setting="account"]:has(#sl997CloudPanel[data-account-state="signed-out"]){grid-template-columns:minmax(0,1fr)!important;gap:16px!important}
html body #sw7Extra #sl997CloudPanel[data-account-state="signed-out"]{width:100%!important;max-width:560px!important;margin-inline:auto!important;box-sizing:border-box;align-self:start}
html body #sw7Extra #sl997CloudPanel[data-account-state="signed-out"]>h3,html body #sw7Extra #sl997CloudPanel[data-account-state="signed-out"]>.sl39-account-intro{display:none!important}
html body #sw7Extra #sl997CloudPanel .sl42-identity:not([hidden]){padding:clamp(20px,4vw,36px)!important;gap:16px!important;border-radius:18px!important;width:100%!important;max-width:100%!important;box-sizing:border-box}
html body #sw7Extra #sl997CloudPanel .sl42-identity .sl39-brand{justify-content:center;align-items:center;margin:0 auto 5px!important}
html body #sw7Extra #sl997CloudPanel .sl42-identity h2{font-family:Georgia,serif!important;font-weight:500!important;font-size:clamp(25px,4vw,32px)!important;text-align:center!important;line-height:1.18!important}
html body #sw7Extra #sl997CloudPanel .sl42-identity .sl39-subtitle{text-align:center!important;line-height:1.55;color:var(--muted)!important;margin:0 0 6px!important}
html body #sw7Extra #sl997CloudPanel .sl42-identity form{display:grid;gap:13px;width:100%;min-width:0}
html body #sw7Extra #sl997CloudPanel .sl42-identity form label{min-width:0}
html body #sw7Extra #sl997CloudPanel .sl42-identity :is(input[type=email],input[type=password],input[type=text]){width:100%;min-width:0;min-height:46px;border-radius:11px;box-sizing:border-box}
html body #sw7Extra #sl997CloudPanel .sl42-identity :is(#sl42Submit,#sl42Google){min-height:48px;width:100%;border-radius:12px!important;justify-content:center}
html body #sw7Extra #sl997CloudPanel .sl42-identity #sl42Toggle{text-align:center!important;align-self:center;justify-self:center;font-size:.9rem;max-width:100%;line-height:1.5;padding:8px!important}
html body #sw7Extra #sl997CloudPanel .sl42-identity #sl42Legacy{text-align:center!important;justify-self:center;font-size:.8rem}
html body #sw7Extra #sl997CloudPanel .sl42-identity .sl42-small-actions{justify-content:center!important;align-items:center;gap:6px!important}
html body #sw7Extra #sl997CloudPanel .sl42-identity #sl42Reset[hidden],html body #sw7Extra #sl997CloudPanel .sl42-identity #sl42Legacy[hidden],html body #sw7Extra #sl997CloudPanel .sl42-identity #sl42Resend[hidden],html body #sw7Extra #sl997CloudPanel .sl42-identity .sl42-small-actions:has(#sl42Reset[hidden]):has(#sl42Resend[hidden]){display:none!important}
html body #sw7Extra #sl997CloudPanel[data-sl44-mode="signup"] :is(#sl42Reset,#sl42Legacy){display:none!important}
html body #sw7Extra #sl997CloudPanel .sl42-identity #sl997Status:empty{display:none!important}
@media(max-width:600px){html body #sw7Extra #sl997CloudPanel .sl42-identity:not([hidden]){padding:20px 16px!important;gap:13px!important}html body #sw7Extra #sl997CloudPanel[data-account-state="signed-out"]{max-width:100%!important}html body #sw7Extra #sl997CloudPanel .sl42-identity input{font-size:16px}}
`;
writeFileSync(css,readFileSync(css,'utf8')+'\n'+rules);
for(const f of ['source/template.html','sw.template.js']){const s=readFileSync(f,'utf8');if(!s.includes('10.40.1'))throw Error('Version marker missing in '+f);writeFileSync(f,s.replaceAll('10.40.1','10.40.2'));}
execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});for(const f of paths)execFileSync(process.execPath,['--check',f],{stdio:'inherit'});console.log('AUTH_POLISH_VERIFIED modes='+modes+' redundantHelpRemoved='+helps);
