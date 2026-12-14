import {verifyFirebaseToken,firebaseBridge} from './firebase-auth.mjs';
import {masterKey,ensureVault,getKey,migrateKey,insertNewKey} from './managed-keys.mjs';
import * as S from './turso-store.mjs';
import {RemoteRequestDB,checkRemoteSchema} from './turso-db.mjs';
import {consumeRate} from './turso-rate.mjs';
import {normalizeIp} from './rate-limit.mjs';
import {createAuthAdmission} from './auth-admission.mjs';
import {createTransferBudget,withTransfer} from './transfer-budget.mjs';
const {ApiError,MAX_BODY}=S;
function json(res,status,value){const text=JSON.stringify(value);if(Buffer.byteLength(text)>MAX_BODY)throw new ApiError(413,'Saved item exceeds this host transfer limit. Use an original export or local copy.');res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(text);}
async function body(req,max=MAX_BODY){
 if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))throw new ApiError(415,'JSON required');
 if(req.headers['content-encoding']&&req.headers['content-encoding']!=='identity')throw new ApiError(415,'Compressed requests not supported');
 const length=Number(req.headers['content-length']);if(Number.isFinite(length)&&length>max)throw new ApiError(413,'Encrypted backup exceeds free Cloud transfer limit');
 const chunks=[];let n=0;for await(const chunk of req){const c=Buffer.isBuffer(chunk)?chunk:Buffer.from(chunk);n+=c.length;if(n>max)throw new ApiError(413,'Encrypted backup exceeds free Cloud transfer limit');chunks.push(c);}
 try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new ApiError(400,'Invalid JSON');}
}
export function createTursoHandler({client,allowedOrigin,allowedOrigins,allowHttp=false,managedMaster=masterKey(),publicSignup=process.env.STORYLOOM_ENABLE_PUBLIC_SIGNUP==='true',firebaseEnabled=process.env.STORYLOOM_ENABLE_FIREBASE_AUTH==='true',ipOf=req=>normalizeIp(req.socket?.remoteAddress)||'unknown'}={}){
 const urls=allowedOrigins??[allowedOrigin];if(!Array.isArray(urls)||!urls.length||urls.length>8)throw Error('Exact HTTPS Cloud origin required');
 const origins=new Map();for(const raw of urls){const origin=new URL(raw);if(origin.origin!==raw||(!allowHttp&&origin.protocol!=='https:')||(allowHttp&&origin.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(origin.hostname))||origins.has(origin.host))throw Error('Exact HTTPS Cloud origin required');origins.set(origin.host,origin);}
 const admission=createAuthAdmission(),budget=createTransferBudget();
 return async function handler(req,res){
  const db=new RemoteRequestDB(client);for(const [k,v] of Object.entries({'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Permissions-Policy':'camera=(), microphone=(), geolocation=()','Cache-Control':'no-store'}))res.setHeader(k,v);
  try{
   const origin=origins.get(req.headers.host);if(!origin)throw new ApiError(421,'Unrecognized host');if(req.headers.origin&&req.headers.origin!==origin.origin)throw new ApiError(403,'Cross-origin request blocked');
   const u=new URL(req.url,origin);if(u.origin!==origin.origin||u.search||u.hash)throw new ApiError(400,'Invalid URL');const p=u.pathname,m=req.method,h=req.headers.authorization;
   const authBody=async(fn)=>{const ip=ipOf(req);await consumeRate(db,'ip',ip,10);const v=await admission.read(ip,req,()=>body(req,4096));return admission.run(async()=>{const name=typeof v?.username==='string'?v.username.trim().toLowerCase():'';if(/^[a-z0-9][a-z0-9_.-]{2,63}$/.test(name))await consumeRate(db,'account',name,20);return fn(v);});};
   if(p==='/api/health'&&m==='GET'){try{await checkRemoteSchema(db);}catch{throw new ApiError(503,'Database unavailable');}return json(res,200,{status:'ok',service:'storyloom-cloud',protocol:1,storage:'turso'});}
   if(p==='/api/auth-options'&&m==='GET')return json(res,200,{managed:!!managedMaster,signup:!!managedMaster&&publicSignup,firebase:!!managedMaster&&firebaseEnabled});
   if(p==='/api/firebase-session'&&m==='POST'){if(!managedMaster||!firebaseEnabled)throw new ApiError(503,'Google and email sign-in are not available yet.');if(req.headers.origin!==origin.origin)throw new ApiError(403,'Same-origin request required');return await authBody(async v=>{const identity=await verifyFirebaseToken(v?.idToken);await consumeRate(db,'account','firebase:'+identity.uid,20);return json(res,200,await firebaseBridge(db,managedMaster,identity,{header:h,link:v?.link===true,device:v?.device,expectedAccount:v?.expectedAccount??'',allowCreate:publicSignup,rememberDevice:v?.rememberDevice===true}));});}
   if(p==='/api/signup-simple'&&m==='POST'){if(!managedMaster||!publicSignup)throw new ApiError(403,'Registration is not open yet.');if(req.headers.origin!==origin.origin)throw new ApiError(403,'Same-origin request required');return await authBody(async v=>{await ensureVault(db);return json(res,200,await S.signupManaged(db,v,(tx,id,key)=>insertNewKey(tx,managedMaster,id,key)));});}
   if(p==='/api/login'&&m==='POST')return await authBody(async v=>json(res,200,await S.login(db,v?.username,v?.password)));
   if(['/api/signup','/api/recover','/api/security/recovery'].includes(p)&&m==='POST'){if(req.headers.origin!==origin.origin)throw new ApiError(403,'Same-origin request required');return await authBody(async v=>json(res,200,await(p==='/api/signup'?S.signup(db,v):p==='/api/recover'?S.recoverPassword(db,v):S.configureRecovery(db,h,v))));}
   const a=await S.authenticate(db,h);
   if(p==='/api/library-key'&&m==='GET')return json(res,200,await getKey(db,managedMaster,a.id));
   if(p==='/api/library-key'&&m==='POST'){if(req.headers.origin!==origin.origin)throw new ApiError(403,'Same-origin request required');return await authBody(async v=>json(res,200,await migrateKey(db,managedMaster,h,v?.key)));}
   const writeGuard=()=>db.guard(async tx=>{const fresh=await S.authenticate(tx,h);if(fresh.id!==a.id)throw new ApiError(401,'Access token revoked.');});
   if(p==='/api/security'&&m==='GET')return json(res,200,await S.sessionSummary(db,h));
   if(p==='/api/security/revoke-others'&&m==='POST')return json(res,200,await S.revokeOtherSessions(db,h));
   if(['/api/security/enroll','/api/security/password'].includes(p)&&m==='POST')return await authBody(async v=>json(res,200,await(p.endsWith('/enroll')?S.enrollLogin(db,h,v?.username,v?.password):S.changePassword(db,h,v?.currentPassword,v?.newPassword))));
   if(p==='/api/logout'&&m==='POST'){await S.logout(db,h);return json(res,200,{status:'signed out'});}
   if(p==='/api/account'&&m==='GET')return json(res,200,{account:a.label,accountId:a.id,revision:a.latest_revision,maxRequestBytes:MAX_BODY,historyLimit:S.MAX_REVISIONS,historyBytes:S.MAX_HISTORY_BYTES});
   if(p==='/api/pdf-files'&&m==='GET')return json(res,200,await S.pdfFileStats(db,a.id));
   if(p==='/api/pdf-file-index'&&m==='GET')return json(res,200,{files:await S.pdfFileIndex(db,a.id)});
   const transfer=(kind,fn)=>withTransfer(budget,a.id,kind,req,res,fn,{deadlineMs:25000});
   const upload=fn=>transfer('upload',async()=>{const v=await body(req);writeGuard();return json(res,200,await fn(v));});
   const download=fn=>transfer('download',async()=>json(res,200,await fn()));
   const file=p.match(/^\/api\/pdf-files\/([a-f0-9]{64})(?:\/(history|[1-9]\d*))?$/);
   if(file){const [,slot,sub]=file;if(m==='GET'){if(sub==='history')return json(res,200,{revisions:await S.pdfFileHistory(db,a.id,slot)});if(!sub||Number.isSafeInteger(Number(sub)))return await download(()=>S.getPdfFile(db,a.id,slot,sub?Number(sub):undefined));}if(m==='PUT'&&!sub)return await upload(v=>S.putPdfFile(db,a.id,slot,v));}
   if(p==='/api/pdf-archives'&&m==='GET')return json(res,200,{revisions:await S.pdfArchiveHistory(db,a.id),maxPlainBytes:S.PDF_ARCHIVE_MAX,historyLimit:S.PDF_ARCHIVE_HISTORY});
   if(p==='/api/pdf-archive'){if(m==='GET')return await download(()=>S.getPdfArchive(db,a.id));if(m==='PUT')return await upload(v=>S.putPdfArchive(db,a.id,v));}
   const pdfRev=p.match(/^\/api\/pdf-archives\/([1-9]\d*)$/);if(pdfRev&&m==='GET'&&Number.isSafeInteger(Number(pdfRev[1])))return await download(()=>S.getPdfArchive(db,a.id,Number(pdfRev[1])));
   if(p==='/api/snapshot'){if(m==='GET')return await download(()=>S.getSnapshot(db,a.id));if(m==='PUT')return await upload(v=>S.putSnapshot(db,a.id,v));}
   if(p==='/api/history'&&m==='GET')return json(res,200,{revisions:await S.history(db,a.id)});
   const rev=p.match(/^\/api\/history\/([1-9]\d*)$/);if(rev&&m==='GET'&&Number.isSafeInteger(Number(rev[1])))return await download(()=>S.getSnapshot(db,a.id,Number(rev[1])));
   throw new ApiError(404,'API route not found');
  }catch(e){if(res.destroyed)return;if(res.headersSent)return res.destroy();if(e instanceof ApiError){if(Number.isSafeInteger(e.retryAfter))res.setHeader('Retry-After',String(e.retryAfter));return json(res,e.status,{error:e.message});}console.error('Cloud database operation failed');return json(res,503,{error:'Cloud temporarily unavailable. Check the latest revision before retrying.'});}finally{await db.close();}
 };
}
