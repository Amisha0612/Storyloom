import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
const paths=readdirSync('source/scripts').filter(f=>f.endsWith('.js')).map(f=>'source/scripts/'+f);
const file=paths.find(f=>readFileSync(f,'utf8').includes('async function sl42Finish('));if(!file)throw Error('Identity flow missing');
let s=readFileSync(file,'utf8');
const a="const expected=(link||refresh)?sl997Cloud.fileAccount:sl63hBoundAccount();";
if(!s.includes(a))throw Error('Identity anchor missing');
s=s.replace(a,"const expected=(link||refresh)?sl997Cloud.fileAccount:'';");
const b="await sl997Connect(v);if(sl997Cloud.key&&sl997Cloud.fileAccount===v.accountId)";
if(!s.includes(b))throw Error('Finish anchor missing');
s=s.replace(b,"if(slAccountFirstSelect(v.accountId))return;await sl997Connect(v);if(sl997Cloud.key&&sl997Cloud.fileAccount===v.accountId)");
s += "\n"+function slAccountFirstSelect(accountId){
 if(!/^[a-f0-9]{32}$/.test(accountId))throw Error('Invalid account identity.');
 const bound=sl63hBoundAccount();
 if(bound===accountId&&!swProfile.demo)return false;
 const match=swProfiles.find(p=>!p.demo&&p.id!==swProfile.id&&swNative.getItem('sw8.'+p.id+'.storyloom.cloud.boundAccount')===accountId);
 if(match){
  swNative.setItem('sw8.'+match.id+'.storyloom.firebase.connected',accountId);
  if(!sw957SwitchProfile(match.id))throw Error('Could not open your saved library. Your data remains unchanged.');
  return true;
 }
 if(!bound&&!swProfile.demo)return false;
 if(sw954Restoring||sw956ImportBusy||!sl63kCheck())throw Error('Finish the current library operation before signing in.');
 const id='p'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),prefix='sw8.'+id+'.';
 const before=swNative.getItem('sw8.profiles'),active=swNative.getItem('sw8.active');
 const keys=[prefix+'shelfwise.tracker.v1',prefix+'storyloom.cloud.boundAccount',prefix+'storyloom.firebase.connected'];
 try{
  sw890Flush();
  swNative.setItem(keys[0],JSON.stringify({books:{},sessions:[],rereadDates:{},goal:12}));
  swNative.setItem(keys[1],accountId);swNative.setItem(keys[2],accountId);
  swNative.setItem('sw8.profiles',JSON.stringify([...swProfiles,{id,name:'My library',demo:false}]));
  swNative.setItem('sw8.active',id);
  if(swNative.getItem('sw8.active')!==id)throw Error('Profile selection failed');
 }catch(e){try{for(const k of keys)swNative.removeItem(k);if(before!==null)swNative.setItem('sw8.profiles',before);if(active!==null)swNative.setItem('sw8.active',active);}catch{}throw Error('Could not open the account library. Existing libraries remain saved.');}
 location.reload();return true;
}.toString()+"\n";
const old=s.indexOf("function mount(){\n const identity=document.getElementById('sl42Identity'),panel=document.getElementById('sl997CloudPanel');");
if(old>=0)s=s.replace("if(!identity||!panel||identity.querySelector('#slSeparateProfile'))return;","if(true)return;");
writeFileSync(file,s);execFileSync(process.execPath,['--check',file],{stdio:'inherit'});execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});console.log('ACCOUNT_FIRST_READY');
