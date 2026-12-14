import {randomBytes,verify} from 'node:crypto';
import {ApiError} from './api-error.mjs';
import * as S from './turso-store.mjs';
import {ensureVault,insertNewKey} from './managed-keys.mjs';
export const PROJECT_ID='storyloom-2cde0';
const certificateURL='https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';
let cached=null,pending=null;
async function certificates(){
 if(cached&&Date.now()<cached.until)return cached.keys;
 if(!pending)pending=(async()=>{try{const res=await fetch(certificateURL,{redirect:'error',signal:AbortSignal.timeout(7000)});if(!res.ok)throw Error();const keys=await res.json();if(!keys||typeof keys!=='object')throw Error();const seconds=Number((res.headers.get('cache-control')||'').match(/max-age=(\d+)/)?.[1]||60);cached={keys,until:Date.now()+Math.max(1,Math.min(3600,seconds))*1000};return keys;}catch{throw new ApiError(503,'Identity verification is temporarily unavailable.');}})().finally(()=>{pending=null;});
 return pending;
}
const rejected=()=>new ApiError(401,'Your Google or email session is not valid. Sign in again.');
export async function verifyFirebaseToken(token,{keySource=certificates,now=Math.floor(Date.now()/1000)}={}){
 if(typeof token!=='string'||token.length>3800||!/^[-_A-Za-z0-9]+\.[-_A-Za-z0-9]+\.[-_A-Za-z0-9]+$/.test(token))throw rejected();
 const [a,b,c]=token.split('.');let header,claims;try{header=JSON.parse(Buffer.from(a,'base64url').toString());claims=JSON.parse(Buffer.from(b,'base64url').toString());}catch{throw rejected();}
 if(header?.alg!=='RS256'||typeof header.kid!=='string'||!/^[A-Za-z0-9_-]{1,128}$/.test(header.kid))throw rejected();
 if(claims?.aud!==PROJECT_ID||claims.iss!=='https://securetoken.google.com/'+PROJECT_ID||typeof claims.sub!=='string'||!claims.sub||claims.sub.length>128||![claims.exp,claims.iat,claims.auth_time].every(Number.isSafeInteger)||claims.exp<=now||claims.iat>now+60||claims.auth_time>claims.iat||claims.exp>now+3660)throw rejected();
 const keys=await keySource();if(!Object.hasOwn(keys,header.kid))throw rejected();let valid=false;try{valid=verify('RSA-SHA256',Buffer.from(a+'.'+b),keys[header.kid],Buffer.from(c,'base64url'));}catch{}if(!valid)throw rejected();
 if(!['google.com','password'].includes(claims.firebase?.sign_in_provider)||typeof claims.email!=='string'||claims.email.length>254||claims.email_verified!==true)throw new ApiError(403,'Verify your email address before connecting to Storyloom.');
 return {uid:claims.sub,email:claims.email,expiresAt:claims.exp*1000};
}
export async function firebaseBridge(db,master,identity,{header,link=false,device,expectedAccount='',allowCreate=false,rememberDevice=false}={}){
 if(!master)throw new ApiError(503,'Account setup is temporarily unavailable.');
 if(typeof device!=='string'||!/^[a-f0-9]{64}$/.test(device)||typeof expectedAccount!=='string'||expectedAccount&&!/^[a-f0-9]{32}$/.test(expectedAccount))throw new ApiError(400,'Invalid account request.');
 if(!identity?.uid||!Number.isSafeInteger(identity.expiresAt)||identity.expiresAt<=Date.now())throw rejected();
 await ensureVault(db);
 await db.prepare('CREATE TABLE IF NOT EXISTS firebase_identities(uid TEXT PRIMARY KEY,account_id TEXT NOT NULL UNIQUE REFERENCES accounts(id))').run();
 await db.prepare('CREATE TABLE IF NOT EXISTS firebase_bridge_devices(uid TEXT NOT NULL,device_hash TEXT NOT NULL,token_hash TEXT NOT NULL,PRIMARY KEY(uid,device_hash))').run();
 await db.exec('BEGIN IMMEDIATE');
 try{
  const mapping=await db.prepare('SELECT account_id FROM firebase_identities WHERE uid=?').get(identity.uid);
  let accountId;
  if(link){
   const current=await S.authenticate(db,header);accountId=current.id;
   if(expectedAccount&&expectedAccount!==accountId)throw new ApiError(409,'This device belongs to a different library.');
   if(mapping&&mapping.account_id!==accountId)throw new ApiError(409,'This Google or email account already belongs to another Storyloom library.');
   if(!(await db.prepare('SELECT account_id FROM managed_library_keys WHERE account_id=?').get(accountId)))throw new ApiError(409,'First enable automatic library unlocking in your existing account.');
   const other=await db.prepare('SELECT uid FROM firebase_identities WHERE account_id=?').get(accountId);if(other&&other.uid!==identity.uid)throw new ApiError(409,'This library already has a linked identity.');
   if(!mapping)await db.prepare('INSERT INTO firebase_identities(uid,account_id) VALUES(?,?)').run(identity.uid,accountId);
   await db.exec('COMMIT');return {linked:true,accountId};
  }
  if(mapping){accountId=mapping.account_id;if(expectedAccount&&accountId!==expectedAccount)throw new ApiError(409,'This reading profile belongs to another Storyloom account. Switch profiles before signing in.');}
  else{
   if(expectedAccount)throw new ApiError(409,'Sign in with your existing Storyloom username and link this Google or email account from Account settings first.');
   if(!allowCreate)throw new ApiError(403,'New account registration is not available.');
   const a=await S.provision(db,'Reader');accountId=a.account;
   await insertNewKey(db,master,accountId,a.encryptionKey);
   await db.prepare('INSERT INTO firebase_identities(uid,account_id) VALUES(?,?)').run(identity.uid,accountId);
  }
  const deviceHash=S.digest(device),previous=await db.prepare('SELECT token_hash FROM firebase_bridge_devices WHERE uid=? AND device_hash=?').get(identity.uid,deviceHash);
  if(previous)await db.prepare('DELETE FROM sessions WHERE token_hash=? AND account_id=?').run(previous.token_hash,accountId);
  await db.prepare('DELETE FROM sessions WHERE expires>=0 AND expires<=?').run(Date.now());
  await db.prepare('DELETE FROM firebase_bridge_devices WHERE token_hash NOT IN (SELECT token_hash FROM sessions)').run();
  if((await db.prepare('SELECT COUNT(*) n FROM sessions WHERE account_id=?').get(accountId)).n>=10)throw new ApiError(409,'Device session limit reached. Sign out another device.');
  const token=randomBytes(32).toString('hex'),hash=S.digest(token),expires=rememberDevice===true?Date.now()+30*24*60*60*1000:Math.min(identity.expiresAt,Date.now()+3600000);
  await db.prepare('INSERT INTO sessions(token_hash,account_id,expires) VALUES(?,?,?)').run(hash,accountId,expires);
  await db.prepare('INSERT INTO firebase_bridge_devices(uid,device_hash,token_hash) VALUES(?,?,?) ON CONFLICT(uid,device_hash) DO UPDATE SET token_hash=excluded.token_hash').run(identity.uid,deviceHash,hash);
  await db.exec('COMMIT');return {token,accountId,expiresAt:expires,rememberDevice:rememberDevice===true};
 }catch(e){await db.exec('ROLLBACK');throw e;}
}
