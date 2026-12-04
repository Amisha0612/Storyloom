import {databasePath} from '../cloud/deployment-config.mjs';
import {randomBytes,createCipheriv,createDecipheriv} from 'node:crypto';
import {createReadStream,createWriteStream,constants} from 'node:fs';
import {open,lstat,realpath,mkdtemp,rm,link} from 'node:fs/promises';
import {pipeline} from 'node:stream/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {DatabaseSync} from 'node:sqlite';
import {backupStore,verifyStore,restoreQuarantinedCopy} from '../cloud/store.mjs';

// Versioned authenticated envelope: 8-byte magic, 12-byte random nonce,
// ciphertext, 16-byte GCM tag. No plaintext metadata or client keys.
const MAGIC=Buffer.from('SLBKP001'), HEADER=20, TAG=16;
async function privateDirectory(dir){const s=await lstat(dir);if(!s.isDirectory()||s.isSymbolicLink()||(s.mode&0o077)!==0)throw Error('Use a private real directory (0700)');return realpath(dir);}
async function input(file){const fd=await open(file,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);try{const st=await fd.stat();if(!st.isFile()||st.nlink!==1||(st.mode&0o077)!==0)throw Error('Input must be a private regular file (0600), not a link');return {fd,st};}catch(e){await fd.close();throw e;}}
async function loadKey(file){const {fd,st}=await input(file);try{if(st.size!==32)throw Error('Backup key must be exactly 32 random bytes');const key=Buffer.alloc(32);await readExactly(fd,key,0);if((await fd.stat()).size!==32){key.fill(0);throw Error('Backup key changed during read');}return key;}finally{await fd.close();}}
async function sync(file){const fd=await open(file,'r');try{await fd.sync();}finally{await fd.close();}}
async function publish(staged,target){await sync(staged);await link(staged,target);if(process.platform!=='win32')await sync(path.dirname(target));}
async function targetPath(file){const full=path.resolve(file);const root=await privateDirectory(path.dirname(full));return path.join(root,path.basename(full));}
async function absent(file){try{await lstat(file);throw Error('Destination already exists');}catch(e){if(e.code!=='ENOENT')throw e;}}
async function stage(root,fn){const work=await mkdtemp(path.join(root,'.storyloom-portable-'));try{return await fn(work);}finally{await rm(work,{recursive:true,force:true});}}
async function readExactly(fd,buf,position){let off=0;while(off<buf.length){const {bytesRead}=await fd.read(buf,off,buf.length-off,position+off);if(!bytesRead)throw Error('Truncated portable backup');off+=bytesRead;}}
export async function createBackupKey(file){const target=await targetPath(file);await absent(target);return stage(path.dirname(target),async work=>{const f=path.join(work,'key');const h=await open(f,'wx',0o600);const key=randomBytes(32);try{await h.writeFile(key);await h.sync();}finally{key.fill(0);await h.close();}await publish(f,target);return {created:true};});}

// Always export from an online SQLite snapshot in private local scratch storage,
// not directly from a mutable live database. Destination receives ciphertext only.
export async function exportPortable({db,dbPath,destination,keyFile,scratch}){
 const target=await targetPath(destination),scratchRoot=await privateDirectory(scratch),keyRoot=await realpath(path.dirname(path.resolve(keyFile))),destRoot=path.dirname(target);
 if(keyRoot===destRoot||keyRoot.startsWith(destRoot+path.sep)||destRoot.startsWith(keyRoot+path.sep))throw Error('Keep the encryption key in a separate directory from the backup');
 if(scratchRoot===destRoot||scratchRoot.startsWith(destRoot+path.sep)||destRoot.startsWith(scratchRoot+path.sep))throw Error('Keep plaintext scratch storage separate from the encrypted backup destination');
 const liveRoot=await realpath(path.dirname(path.resolve(dbPath)));if(destRoot===liveRoot||destRoot.startsWith(liveRoot+path.sep)||liveRoot.startsWith(destRoot+path.sep))throw Error('Backup destination must be separate from the live database directory');
 await absent(target);const key=await loadKey(keyFile);
 try{return await stage(scratchRoot,async local=>{const snapshot=path.join(local,'snapshot.sqlite');const report=await backupStore(db,snapshot);const nonce=randomBytes(12),header=Buffer.concat([MAGIC,nonce]);return stage(destRoot,async remote=>{const encrypted=path.join(remote,'backup.slb');const out=await open(encrypted,'wx',0o600);try{await out.writeFile(header);}finally{await out.close();}const cipher=createCipheriv('aes-256-gcm',key,nonce);cipher.setAAD(header);await pipeline(createReadStream(snapshot),cipher,createWriteStream(encrypted,{flags:'a'}));const tail=await open(encrypted,'a');try{await tail.writeFile(cipher.getAuthTag());}finally{await tail.close();}await publish(encrypted,target);return {...report,encrypted:true};});});}finally{key.fill(0);}
}
async function withVerifiedBackup({source,keyFile,scratch},fn){const root=await privateDirectory(scratch),sourceRoot=await realpath(path.dirname(path.resolve(source)));if(root===sourceRoot||root.startsWith(sourceRoot+path.sep)||sourceRoot.startsWith(root+path.sep))throw Error('Keep plaintext scratch storage separate from the encrypted backup source');const key=await loadKey(keyFile);try{return await stage(root,async work=>{const {fd,st}=await input(source);const plain=path.join(work,'verified.sqlite');try{if(st.size<HEADER+TAG+100)throw Error('Invalid or truncated portable backup');const header=Buffer.alloc(HEADER),tag=Buffer.alloc(TAG);await readExactly(fd,header,0);if(!header.subarray(0,8).equals(MAGIC))throw Error('Unsupported portable backup format');await readExactly(fd,tag,st.size-TAG);const decipher=createDecipheriv('aes-256-gcm',key,header.subarray(8));decipher.setAAD(header);decipher.setAuthTag(tag);try{await pipeline(fd.createReadStream({start:HEADER,end:st.size-TAG-1,autoClose:false}),decipher,createWriteStream(plain,{flags:'wx',mode:0o600}));}catch(e){throw Error('Portable backup authentication or read failed',{cause:e});}}finally{await fd.close();}const report=verifyStore(plain);return fn(plain,report);});}finally{key.fill(0);}}
export async function verifyPortable(options){return withVerifiedBackup(options,async(_file,report)=>({...report,authenticated:true}));}
export async function restorePortable(options){const target=await targetPath(options.destination);await absent(target);return withVerifiedBackup(options,async(file)=>restoreQuarantinedCopy(file,target));}

if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){process.umask(0o077);const [cmd,...args]=process.argv.slice(2);const keyFile=process.env.STORYLOOM_PORTABLE_KEY,scratch=process.env.STORYLOOM_PORTABLE_SCRATCH;try{let result;if(cmd==='keygen'&&args.length===1)result=await createBackupKey(args[0]);else if(keyFile&&scratch&&cmd==='export'&&args.length===1){const dbPath=databasePath(process.env,{requireExisting:true}),db=new DatabaseSync(dbPath,{readOnly:true});try{result=await exportPortable({db,dbPath,destination:args[0],keyFile,scratch});}finally{db.close();}}else if(keyFile&&scratch&&cmd==='verify'&&args.length===1)result=await verifyPortable({source:args[0],keyFile,scratch});else if(keyFile&&scratch&&cmd==='restore'&&args.length===2)result=await restorePortable({source:args[0],destination:args[1],keyFile,scratch});else throw Error('Use keygen KEY, or set STORYLOOM_PORTABLE_KEY and STORYLOOM_PORTABLE_SCRATCH and run export FILE, verify FILE, or restore FILE NEW_DB');console.log(JSON.stringify(result,null,2));}catch(e){console.error('Portable backup failed: '+e.message);process.exitCode=1;}}
