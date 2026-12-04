import {DatabaseSync,backup} from 'node:sqlite';
import {createHash,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {mkdirSync,chmodSync,mkdtempSync,rmSync,linkSync,openSync,fsyncSync,closeSync,lstatSync} from 'node:fs';
import path from 'node:path';
import {promisify} from 'node:util';
const derive=promisify(scrypt);
export const SESSION_MS=12*60*60*1000; // legacy temporary session policy
export const PERSISTENT_SESSION=-1;
export const MAX_BODY=32*1024*1024, MAX_REVISIONS=30, MAX_HISTORY_BYTES=256*1024*1024;
export const digest=token=>createHash('sha256').update(token).digest('hex');
import {ApiError} from './api-error.mjs';
export {ApiError};
export function openStore(filename){
 if(filename!==':memory:'){const dir=path.dirname(path.resolve(filename));mkdirSync(dir,{recursive:true,mode:0o700});}
 const db=new DatabaseSync(filename);if(filename!==':memory:')chmodSync(filename,0o600);
 db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS accounts(id TEXT PRIMARY KEY,label TEXT NOT NULL,token_hash TEXT NOT NULL UNIQUE,latest_revision INTEGER NOT NULL DEFAULT 0,created_at TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS snapshots(account_id TEXT NOT NULL REFERENCES accounts(id),revision INTEGER NOT NULL,iv TEXT NOT NULL,ciphertext TEXT NOT NULL,updated_at TEXT NOT NULL,size INTEGER NOT NULL,PRIMARY KEY(account_id,revision));`);
 db.exec(`CREATE TABLE IF NOT EXISTS logins(account_id TEXT PRIMARY KEY REFERENCES accounts(id),username TEXT NOT NULL UNIQUE,salt TEXT NOT NULL,password_hash TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,account_id TEXT NOT NULL REFERENCES accounts(id),expires INTEGER NOT NULL);
 CREATE INDEX IF NOT EXISTS sessions_account ON sessions(account_id);`);
 db.exec(`CREATE TABLE IF NOT EXISTS pdf_archives(account_id TEXT NOT NULL REFERENCES accounts(id),revision INTEGER NOT NULL,iv TEXT NOT NULL,ciphertext TEXT NOT NULL,updated_at TEXT NOT NULL,size INTEGER NOT NULL,PRIMARY KEY(account_id,revision));`);
 db.exec(`CREATE TABLE IF NOT EXISTS pdf_files(account_id TEXT NOT NULL REFERENCES accounts(id),slot TEXT NOT NULL,revision INTEGER NOT NULL,iv TEXT NOT NULL,ciphertext TEXT NOT NULL,updated_at TEXT NOT NULL,size INTEGER NOT NULL,PRIMARY KEY(account_id,slot,revision));`);
 db.exec(`CREATE TABLE IF NOT EXISTS signup_invites(code_hash TEXT PRIMARY KEY,expires INTEGER NOT NULL); CREATE TABLE IF NOT EXISTS recovery_codes(account_id TEXT PRIMARY KEY REFERENCES accounts(id),code_hash TEXT NOT NULL UNIQUE);`);
 // Keep short-lived authentication budgets across a process restart. Only keyed
 // digests are stored; no raw IP address or attempted username is retained.
 db.exec(`CREATE TABLE IF NOT EXISTS auth_rate_secret(id INTEGER PRIMARY KEY CHECK(id=1),secret TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS auth_rate_limits(scope TEXT NOT NULL,bucket TEXT NOT NULL,count INTEGER NOT NULL,until_ms INTEGER NOT NULL,PRIMARY KEY(scope,bucket));
 CREATE INDEX IF NOT EXISTS auth_rate_expiry ON auth_rate_limits(until_ms);`);
 db.prepare('INSERT OR IGNORE INTO auth_rate_secret(id,secret) VALUES(1,?)').run(randomBytes(32).toString('hex'));
 db.prepare('DELETE FROM auth_rate_limits WHERE until_ms<=?').run(Date.now());
 return db;
}
export function provision(db,label){if(typeof label!=='string'||!label.trim()||label.length>80||/[\u0000-\u001f\u007f]/.test(label))throw Error('Account label must be 1–80 printable characters');const id=randomBytes(16).toString('hex'),token=randomBytes(32).toString('hex'),key=randomBytes(32).toString('hex');db.prepare('INSERT INTO accounts(id,label,token_hash,created_at) VALUES(?,?,?,?)').run(id,label.trim(),digest(token),new Date().toISOString());return {account:id,label:label.trim(),token,encryptionKey:key};}
export function rotateToken(db,id){const token=randomBytes(32).toString('hex');db.exec('BEGIN IMMEDIATE');try{if(!db.prepare('UPDATE accounts SET token_hash=? WHERE id=?').run(digest(token),id).changes)throw Error('Account not found');db.prepare('DELETE FROM sessions WHERE account_id=?').run(id);db.exec('COMMIT');return token;}catch(e){db.exec('ROLLBACK');throw e;}}
export function authenticate(db,header){if(typeof header!=='string'||!/^Bearer [a-f0-9]{64}$/.test(header))throw new ApiError(401,'Invalid access token');const hash=digest(header.slice(7));const account=db.prepare('SELECT id,label,latest_revision FROM accounts WHERE token_hash=?').get(hash)||db.prepare('SELECT a.id,a.label,a.latest_revision FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND (s.expires=-1 OR s.expires>?)').get(hash,Date.now());if(!account)throw new ApiError(401,'Invalid or expired access token');return account;}
const usernameOf=v=>typeof v==='string'?v.trim().toLowerCase():'';
const validUsername=v=>/^[a-z0-9][a-z0-9_.-]{2,63}$/.test(v);
const validPassword=v=>typeof v==='string'&&v.length>=12&&Buffer.byteLength(v)<=256;
const passwordHash=(password,salt)=>derive(password,Buffer.from(salt,'hex'),32,{N:32768,r:8,p:1,maxmem:64*1024*1024});
export async function setLogin(db,id,username,password){username=usernameOf(username);if(!validUsername(username)||!validPassword(password))throw Error('Use a 3–64 character username and a password of at least 12 characters (max 256 bytes).');const salt=randomBytes(16).toString('hex'),hash=(await passwordHash(password,salt)).toString('hex');db.exec('BEGIN IMMEDIATE');try{if(!db.prepare('SELECT id FROM accounts WHERE id=?').get(id))throw Error('Account not found');db.prepare('INSERT INTO logins(account_id,username,salt,password_hash) VALUES(?,?,?,?) ON CONFLICT(account_id) DO UPDATE SET username=excluded.username,salt=excluded.salt,password_hash=excluded.password_hash').run(id,username,salt,hash);db.prepare('DELETE FROM sessions WHERE account_id=?').run(id);db.exec('COMMIT');return username;}catch(e){db.exec('ROLLBACK');throw e;}}
export async function login(db,username,password){username=usernameOf(username);if(!validUsername(username)||!validPassword(password))throw new ApiError(401,'Invalid username or password');const record=db.prepare('SELECT * FROM logins WHERE username=?').get(username);const salt=record?.salt||'00000000000000000000000000000000';const expected=Buffer.from(record?.password_hash||'00'.repeat(32),'hex'),actual=await passwordHash(password,salt);if(!timingSafeEqual(expected,actual)||!record)throw new ApiError(401,'Invalid username or password');const current=db.prepare('SELECT password_hash FROM logins WHERE account_id=?').get(record.account_id);if(current?.password_hash!==record.password_hash)throw new ApiError(401,'Invalid username or password');const token=randomBytes(32).toString('hex'),expires=PERSISTENT_SESSION;db.exec('BEGIN IMMEDIATE');try{db.prepare('DELETE FROM sessions WHERE expires>=0 AND expires<=?').run(Date.now());db.prepare('INSERT INTO sessions(token_hash,account_id,expires) VALUES(?,?,?)').run(digest(token),record.account_id,expires);if(db.prepare('SELECT COUNT(*) AS n FROM sessions WHERE account_id=?').get(record.account_id).n>10)throw new ApiError(409,'Device session limit reached. Sign out another session first.');db.exec('COMMIT');return {token,expiresAt:null,persistent:true};}catch(e){db.exec('ROLLBACK');throw e;}}
// First-time password enrollment requires the original administrator-issued token.
export async function enrollLogin(db,header,username,password){
 const a=authenticate(db,header),hash=digest(header.slice(7));username=usernameOf(username);
 if(!validUsername(username)||!validPassword(password))throw new ApiError(400,'Use a 3–64 character username and at least 12 password characters (max 256 bytes).');
 if(!db.prepare('SELECT id FROM accounts WHERE id=? AND token_hash=?').get(a.id,hash))throw new ApiError(403,'Original access token required.');
 const salt=randomBytes(16).toString('hex'),derived=(await passwordHash(password,salt)).toString('hex');
 db.exec('BEGIN IMMEDIATE');try{
  if(!db.prepare('SELECT id FROM accounts WHERE id=? AND token_hash=?').get(a.id,hash))throw new ApiError(401,'Access token revoked.');
  if(db.prepare('SELECT account_id FROM logins WHERE account_id=? OR username=?').get(a.id,username))throw new ApiError(409,'Sign-in already configured or username unavailable.');
  db.prepare('INSERT INTO logins(account_id,username,salt,password_hash) VALUES(?,?,?,?)').run(a.id,username,salt,derived);
  db.exec('COMMIT');return {username};
 }catch(e){db.exec('ROLLBACK');throw e;}
}
export async function changePassword(db,header,currentPassword,newPassword){
 const a=authenticate(db,header);if(!validPassword(currentPassword)||!validPassword(newPassword))throw new ApiError(400,'Enter the current password and a new password of at least 12 characters (max 256 bytes).');
 const record=db.prepare('SELECT * FROM logins WHERE account_id=?').get(a.id);if(!record)throw new ApiError(401,'Current password incorrect.');
 const actual=await passwordHash(currentPassword,record.salt);if(!timingSafeEqual(Buffer.from(record.password_hash,'hex'),actual))throw new ApiError(401,'Current password incorrect.');
 const salt=randomBytes(16).toString('hex'),derived=(await passwordHash(newPassword,salt)).toString('hex');
 db.exec('BEGIN IMMEDIATE');try{authenticate(db,header);if(!db.prepare('UPDATE logins SET salt=?,password_hash=? WHERE account_id=? AND password_hash=?').run(salt,derived,a.id,record.password_hash).changes)throw new ApiError(409,'Password changed elsewhere. Sign in again.');
  db.prepare('DELETE FROM sessions WHERE account_id=?').run(a.id);db.exec('COMMIT');return {changed:true};
 }catch(e){db.exec('ROLLBACK');throw e;}
}
export function sessionSummary(db,header){const a=authenticate(db,header),hash=digest(header.slice(7));const sessions=db.prepare('SELECT token_hash,expires FROM sessions WHERE account_id=? AND (expires=-1 OR expires>?) ORDER BY rowid DESC').all(a.id,Date.now());return {activeSessions:sessions.length,currentSession:sessions.some(x=>x.token_hash===hash),passwordConfigured:!!db.prepare('SELECT account_id FROM logins WHERE account_id=?').get(a.id)};}
export function revokeOtherSessions(db,header){const a=authenticate(db,header),hash=digest(header.slice(7));return {revoked:Number(db.prepare('DELETE FROM sessions WHERE account_id=? AND token_hash<>?').run(a.id,hash).changes)};}
export function logout(db,header){if(typeof header==='string'&&/^Bearer [a-f0-9]{64}$/.test(header))db.prepare('DELETE FROM sessions WHERE token_hash=?').run(digest(header.slice(7)));}
function decode(s){if(typeof s!=='string'||!s.length||s.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(s))throw new ApiError(400,'Invalid encrypted envelope');const b=Buffer.from(s,'base64');if(b.toString('base64')!==s)throw new ApiError(400,'Invalid base64 encoding');return b;}
export function validateEnvelope(v){if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).sort().join(',')!=='ciphertext,iv,revision'||!Number.isSafeInteger(v.revision)||v.revision<0)throw new ApiError(400,'Invalid snapshot envelope');if(typeof v.ciphertext!=='string'||v.ciphertext.length>MAX_BODY-512)throw new ApiError(413,'Snapshot exceeds limit');if(decode(v.iv).length!==12||decode(v.ciphertext).length<16)throw new ApiError(400,'Invalid AES-GCM envelope');return v;}
export function getSnapshot(db,id,revision){const row=revision===undefined?db.prepare('SELECT revision,iv,ciphertext,updated_at AS updatedAt FROM snapshots WHERE account_id=? ORDER BY revision DESC LIMIT 1').get(id):db.prepare('SELECT revision,iv,ciphertext,updated_at AS updatedAt FROM snapshots WHERE account_id=? AND revision=?').get(id,revision);if(!row&&revision!==undefined)throw new ApiError(404,'Revision not retained');return row||{revision:0};}
export function history(db,id){return db.prepare('SELECT revision,updated_at AS updatedAt,size FROM snapshots WHERE account_id=? ORDER BY revision DESC').all(id);}
export function putSnapshot(db,id,body){const {revision,iv,ciphertext}=validateEnvelope(body);db.exec('BEGIN IMMEDIATE');try{const row=db.prepare('SELECT latest_revision FROM accounts WHERE id=?').get(id);if(!row)throw new ApiError(401,'Invalid account');if(row.latest_revision!==revision){const prior=row.latest_revision===revision+1&&getSnapshot(db,id);if(prior&&prior.iv===iv&&prior.ciphertext===ciphertext){db.exec('COMMIT');return {revision:prior.revision,updatedAt:prior.updatedAt,replayed:true};}throw new ApiError(409,'Revision conflict');}if(revision>=Number.MAX_SAFE_INTEGER)throw new ApiError(507,'Revision capacity reached');const next=revision+1,updatedAt=new Date().toISOString();db.prepare('INSERT INTO snapshots(account_id,revision,iv,ciphertext,updated_at,size) VALUES(?,?,?,?,?,?)').run(id,next,iv,ciphertext,updatedAt,iv.length+ciphertext.length);db.prepare('UPDATE accounts SET latest_revision=? WHERE id=?').run(next,id);
 let bytes=0,retained=0;for(const r of history(db,id)){bytes+=r.size;retained++;if(retained>MAX_REVISIONS||bytes>MAX_HISTORY_BYTES)db.prepare('DELETE FROM snapshots WHERE account_id=? AND revision=?').run(id,r.revision);}
 db.exec('COMMIT');return {revision:next,updatedAt};}catch(e){db.exec('ROLLBACK');throw e;}}
// Verify without migrations or creating a missing database. Payload encryption is
// client-side; this checks SQLite and logical revision integrity, not decryption.
export function verifyStore(filename){
 const file=path.resolve(filename);if(!lstatSync(file).isFile())throw Error('Expected a regular database file');
 const db=new DatabaseSync(file,{readOnly:true});try{
  const result=db.prepare('PRAGMA integrity_check').all();if(result.length!==1||Object.values(result[0])[0]!=='ok')throw Error('Database integrity check failed');
  if(db.prepare('PRAGMA foreign_key_check').all().length)throw Error('Database foreign key check failed');
  const required=['accounts','snapshots','logins','sessions','pdf_archives','pdf_files','signup_invites','recovery_codes'];
  const tables=new Set(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(x=>x.name));if(required.some(t=>!tables.has(t)))throw Error('Not a current Storyloom database');
  if(db.prepare('SELECT a.id FROM accounts a WHERE a.latest_revision<>COALESCE((SELECT MAX(s.revision) FROM snapshots s WHERE s.account_id=a.id),0) LIMIT 1').get())throw Error('Snapshot revision mismatch');
  return {integrity:'ok',accounts:db.prepare('SELECT COUNT(*) n FROM accounts').get().n,snapshots:db.prepare('SELECT COUNT(*) n FROM snapshots').get().n,pdfArchives:db.prepare('SELECT COUNT(*) n FROM pdf_archives').get().n,pdfFiles:db.prepare('SELECT COUNT(*) n FROM pdf_files').get().n};
 }finally{db.close();}
}
export async function backupStore(db,destination){
 const target=path.resolve(destination);if([target,target+'-wal',target+'-shm',target+'-journal'].some(x=>{try{lstatSync(x);return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}}))throw Error('Backup destination or SQLite sidecar already exists');
 // Private same-filesystem staging; atomic no-clobber publication even when two
 // administrators choose the same name. Never publish a partial backup.
 const temp=mkdtempSync(path.join(path.dirname(target),'.storyloom-backup-')),staged=path.join(temp,'database.sqlite');
 try{await backup(db,staged);chmodSync(staged,0o600);const report=verifyStore(staged);const fd=openSync(staged,'r');try{fsyncSync(fd);}finally{closeSync(fd);}linkSync(staged,target);if(process.platform!=='win32'){const parent=openSync(path.dirname(target),'r');try{fsyncSync(parent);}finally{closeSync(parent);}}return report;}finally{rmSync(temp,{recursive:true,force:true});}
}
export async function restoreStoreCopy(source,destination){
 verifyStore(source);const db=new DatabaseSync(path.resolve(source),{readOnly:true});try{return await backupStore(db,destination);}finally{db.close();}
}

// Restore a backup without reactivating any historical authentication secret.
// The original encrypted data and account IDs remain intact. Administrators
// must provision fresh access using rotate and (optionally) set-login.
export async function restoreQuarantinedCopy(source,destination){
 const target=path.resolve(destination);const temp=mkdtempSync(path.join(path.dirname(target),'.storyloom-quarantine-')),staged=path.join(temp,'database.sqlite');
 try{
  await restoreStoreCopy(source,staged);
  const db=openStore(staged);let revoked;
  try{db.exec('BEGIN IMMEDIATE');try{
   revoked={sessions:Number(db.prepare('DELETE FROM sessions').run().changes),invites:Number(db.prepare('DELETE FROM signup_invites').run().changes),recoveryCodes:Number(db.prepare('DELETE FROM recovery_codes').run().changes),passwords:Number(db.prepare('DELETE FROM logins').run().changes),accessTokens:0};
   db.prepare('DELETE FROM auth_rate_limits').run();
   db.prepare('UPDATE auth_rate_secret SET secret=? WHERE id=1').run(randomBytes(32).toString('hex'));
   const update=db.prepare('UPDATE accounts SET token_hash=? WHERE id=?');
   for(const a of db.prepare('SELECT id FROM accounts').all()){update.run(digest(randomBytes(32).toString('hex')),a.id);revoked.accessTokens++;}
   db.exec('COMMIT');
  }catch(e){db.exec('ROLLBACK');throw e;}
  const report=await backupStore(db,target);return {...report,revoked};
  }finally{db.close();}
 }finally{rmSync(temp,{recursive:true,force:true});}
}

export const PDF_ARCHIVE_MAX=20*1024*1024, PDF_ARCHIVE_HISTORY=3;
export function pdfArchiveHistory(db,id){return db.prepare('SELECT revision,updated_at AS updatedAt,size FROM pdf_archives WHERE account_id=? ORDER BY revision DESC').all(id)}
export function getPdfArchive(db,id,revision){const row=revision===undefined?db.prepare('SELECT revision,iv,ciphertext,updated_at AS updatedAt FROM pdf_archives WHERE account_id=? ORDER BY revision DESC LIMIT 1').get(id):db.prepare('SELECT revision,iv,ciphertext,updated_at AS updatedAt FROM pdf_archives WHERE account_id=? AND revision=?').get(id,revision);if(!row&&revision!==undefined)throw new ApiError(404,'PDF archive revision not retained');return row||{revision:0};}
export function putPdfArchive(db,id,body){const {revision,iv,ciphertext}=validateEnvelope(body);if(decode(ciphertext).length>PDF_ARCHIVE_MAX+16)throw new ApiError(413,'PDF archive exceeds 20 MiB');db.exec('BEGIN IMMEDIATE');try{const latest=getPdfArchive(db,id);if(latest.revision!==revision){if(latest.revision===revision+1&&latest.iv===iv&&latest.ciphertext===ciphertext){db.exec('COMMIT');return {revision:latest.revision,updatedAt:latest.updatedAt,replayed:true};}throw new ApiError(409,'PDF archive revision conflict');}if(revision>=Number.MAX_SAFE_INTEGER)throw new ApiError(507,'Revision capacity reached');const next=revision+1,updatedAt=new Date().toISOString();db.prepare('INSERT INTO pdf_archives(account_id,revision,iv,ciphertext,updated_at,size) VALUES(?,?,?,?,?,?)').run(id,next,iv,ciphertext,updatedAt,iv.length+ciphertext.length);db.prepare('DELETE FROM pdf_archives WHERE account_id=? AND revision NOT IN (SELECT revision FROM pdf_archives WHERE account_id=? ORDER BY revision DESC LIMIT ?)').run(id,id,PDF_ARCHIVE_HISTORY);db.exec('COMMIT');return {revision:next,updatedAt};}catch(e){db.exec('ROLLBACK');throw e;}}

// Opaque per-book slots; independent CAS and a bounded aggregate quota.
export const PDF_FILE_QUOTA=128*1024*1024, PDF_FILE_SLOTS=500, PDF_FILE_HISTORY=2;
function validSlot(slot){if(typeof slot!=='string'||!/^[a-f0-9]{64}$/.test(slot))throw new ApiError(400,'Invalid PDF slot');}
export function pdfFileIndex(db,id){return db.prepare('SELECT slot,MAX(revision) AS revision FROM pdf_files WHERE account_id=? GROUP BY slot ORDER BY slot').all(id);}
export function pdfFileStats(db,id){const r=db.prepare('SELECT COUNT(DISTINCT slot) AS files,COUNT(*) AS revisions,COALESCE(SUM(size),0) AS bytes FROM pdf_files WHERE account_id=?').get(id);return {...r,maxBytes:PDF_FILE_QUOTA,maxFiles:PDF_FILE_SLOTS,maxPlainBytes:PDF_ARCHIVE_MAX,historyLimit:PDF_FILE_HISTORY};}
export function getPdfFile(db,id,slot,revision){validSlot(slot);const row=revision===undefined?db.prepare('SELECT revision,iv,ciphertext,updated_at AS updatedAt FROM pdf_files WHERE account_id=? AND slot=? ORDER BY revision DESC LIMIT 1').get(id,slot):db.prepare('SELECT revision,iv,ciphertext,updated_at AS updatedAt FROM pdf_files WHERE account_id=? AND slot=? AND revision=?').get(id,slot,revision);if(!row&&revision!==undefined)throw new ApiError(404,'PDF file revision not retained');return row||{revision:0};}
export function pdfFileHistory(db,id,slot){validSlot(slot);return db.prepare('SELECT revision,updated_at AS updatedAt,size FROM pdf_files WHERE account_id=? AND slot=? ORDER BY revision DESC').all(id,slot);}
export function putPdfFile(db,id,slot,body){validSlot(slot);const {revision,iv,ciphertext}=validateEnvelope(body);if(decode(ciphertext).length>PDF_ARCHIVE_MAX+16)throw new ApiError(413,'PDF file exceeds 20 MiB');db.exec('BEGIN IMMEDIATE');try{const latest=getPdfFile(db,id,slot);if(latest.revision!==revision){if(latest.revision===revision+1&&latest.iv===iv&&latest.ciphertext===ciphertext){db.exec('COMMIT');return {revision:latest.revision,updatedAt:latest.updatedAt,replayed:true};}throw new ApiError(409,'PDF file revision conflict');}if(revision>=Number.MAX_SAFE_INTEGER)throw new ApiError(507,'Revision capacity reached');const stats=pdfFileStats(db,id);if(!latest.revision&&stats.files>=PDF_FILE_SLOTS)throw new ApiError(413,'PDF file count limit reached');const next=revision+1,updatedAt=new Date().toISOString();db.prepare('INSERT INTO pdf_files(account_id,slot,revision,iv,ciphertext,updated_at,size) VALUES(?,?,?,?,?,?,?)').run(id,slot,next,iv,ciphertext,updatedAt,iv.length+ciphertext.length);db.prepare('DELETE FROM pdf_files WHERE account_id=? AND slot=? AND revision NOT IN (SELECT revision FROM pdf_files WHERE account_id=? AND slot=? ORDER BY revision DESC LIMIT ?)').run(id,slot,id,slot,PDF_FILE_HISTORY);if(pdfFileStats(db,id).bytes>PDF_FILE_QUOTA)throw new ApiError(413,'Per-book PDF storage quota reached');db.exec('COMMIT');return {revision:next,updatedAt};}catch(e){db.exec('ROLLBACK');throw e;}}

// Invite-only registration. Recovery codes are high-entropy client-generated secrets;
// only hashes are persisted. No encryption key is accepted or returned by these routes.
const validCode=v=>typeof v==='string'&&/^[a-f0-9]{64}$/.test(v);
export function createInvite(db){const code=randomBytes(32).toString('hex'),expires=Date.now()+7*24*60*60*1000;db.prepare('DELETE FROM signup_invites WHERE expires<=?').run(Date.now());db.prepare('INSERT INTO signup_invites VALUES(?,?)').run(digest(code),expires);return {code,expiresAt:new Date(expires).toISOString()};}
export async function signup(db,v){const username=usernameOf(v?.username),password=v?.password,invite=v?.invite,recovery=v?.recovery; if(!validUsername(username)||!validPassword(password)||!validCode(invite)||!validCode(recovery)||invite===recovery)throw new ApiError(400,'Enter a valid invite, username, password and recovery code.');
 const salt=randomBytes(16).toString('hex'),hash=(await passwordHash(password,salt)).toString('hex');db.exec('BEGIN IMMEDIATE');try{if(!db.prepare('SELECT code_hash FROM signup_invites WHERE code_hash=? AND expires>?').get(digest(invite),Date.now()))throw new ApiError(403,'Invite invalid, expired or already used.');if(db.prepare('SELECT account_id FROM logins WHERE username=?').get(username)||db.prepare('SELECT account_id FROM recovery_codes WHERE code_hash=?').get(digest(recovery)))throw new ApiError(409,'Username or recovery code unavailable.');const a=provision(db,username);db.prepare('INSERT INTO logins VALUES(?,?,?,?)').run(a.account,username,salt,hash);db.prepare('INSERT INTO recovery_codes VALUES(?,?)').run(a.account,digest(recovery));db.prepare('DELETE FROM signup_invites WHERE code_hash=?').run(digest(invite));db.exec('COMMIT');return {created:true};}catch(e){db.exec('ROLLBACK');throw e;}}
export async function configureRecovery(db,header,v){const a=authenticate(db,header),password=v?.password,code=v?.recovery;if(!validPassword(password)||!validCode(code))throw new ApiError(400,'Enter your current password and a new recovery code.');const r=db.prepare('SELECT * FROM logins WHERE account_id=?').get(a.id);if(!r||!timingSafeEqual(Buffer.from(r.password_hash,'hex'),await passwordHash(password,r.salt)))throw new ApiError(401,'Current password incorrect.');db.exec('BEGIN IMMEDIATE');try{authenticate(db,header);if(db.prepare('SELECT password_hash FROM logins WHERE account_id=?').get(a.id)?.password_hash!==r.password_hash)throw new ApiError(409,'Password changed. Sign in again.');if(db.prepare('SELECT account_id FROM recovery_codes WHERE code_hash=? AND account_id<>?').get(digest(code),a.id))throw new ApiError(409,'Recovery code unavailable.');db.prepare('INSERT INTO recovery_codes VALUES(?,?) ON CONFLICT(account_id) DO UPDATE SET code_hash=excluded.code_hash').run(a.id,digest(code));db.exec('COMMIT');return {configured:true};}catch(e){db.exec('ROLLBACK');throw e;}}
export async function recoverPassword(db,v){const username=usernameOf(v?.username),code=v?.recovery,next=v?.replacementRecovery,password=v?.password;if(!validUsername(username)||!validPassword(password)||!validCode(code)||!validCode(next)||code===next)throw new ApiError(400,'Enter a username, valid recovery codes and new password.');const salt=randomBytes(16).toString('hex'),hash=(await passwordHash(password,salt)).toString('hex');db.exec('BEGIN IMMEDIATE');try{const r=db.prepare('SELECT l.account_id FROM logins l JOIN recovery_codes c ON c.account_id=l.account_id WHERE l.username=? AND c.code_hash=?').get(username,digest(code));if(!r)throw new ApiError(401,'Recovery credentials invalid.');if(db.prepare('SELECT account_id FROM recovery_codes WHERE code_hash=?').get(digest(next)))throw new ApiError(409,'Replacement recovery code unavailable.');db.prepare('UPDATE logins SET salt=?,password_hash=? WHERE account_id=?').run(salt,hash,r.account_id);db.prepare('UPDATE recovery_codes SET code_hash=? WHERE account_id=?').run(digest(next),r.account_id);db.prepare('UPDATE accounts SET token_hash=? WHERE id=?').run(digest(randomBytes(32).toString('hex')),r.account_id);db.prepare('DELETE FROM sessions WHERE account_id=?').run(r.account_id);db.exec('COMMIT');return {recovered:true};}catch(e){db.exec('ROLLBACK');throw e;}}
