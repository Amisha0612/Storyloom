import {createHash,randomBytes} from 'node:crypto';
import {DatabaseSync} from 'node:sqlite';
import {databasePath} from '../cloud/deployment-config.mjs';
import {mkdir,realpath,lstat,readdir,unlink,statfs,rmdir} from 'node:fs/promises';
import path from 'node:path';
import {pathToFileURL} from 'node:url';
import {backupStore,verifyStore} from '../cloud/store.mjs';

const DAY=86400000, HOUR=3600000;
const lineage=db=>createHash('sha256').update('storyloom-auto-backup-v1:'+db.prepare('SELECT secret FROM auth_rate_secret WHERE id=1').get().secret).digest('hex').slice(0,24);
export function backupConfig(env=process.env){
 const directory=env.STORYLOOM_BACKUP_DIR;
 if(!directory)return null;
 const hours=Number(env.STORYLOOM_BACKUP_HOURS??24), keep=Number(env.STORYLOOM_BACKUP_KEEP??7);
 if(!Number.isInteger(hours)||hours<1||hours>168||!Number.isInteger(keep)||keep<2||keep>90)throw Error('Backup interval must be 1–168 hours and retention 2–90 copies');
 if(!path.isAbsolute(directory))throw Error('Backup directory must be absolute');
 return {directory,intervalMs:hours*HOUR,keep};
}
async function prepareDirectory(directory,dbPath){
 if(!dbPath||dbPath===':memory:')throw Error('Automatic backups require a persistent database');
 await mkdir(directory,{recursive:true,mode:0o700});
 const st=await lstat(directory);
 if(!st.isDirectory()||st.isSymbolicLink()||(st.mode&0o077)!==0)throw Error('Backup directory must be a private real directory (0700)');
 const root=await realpath(directory), live=await realpath(path.dirname(path.resolve(dbPath)));
 if(root===live||root.startsWith(live+path.sep)||live.startsWith(root+path.sep))throw Error('Backup directory must be separate from the live database directory');
 return root;
}
async function inventory(root,db){
 const prefix='storyloom-auto-'+lineage(db)+'-', valid=[], invalid=[];
 for(const entry of await readdir(root,{withFileTypes:true})){
  if(!entry.name.startsWith(prefix)||!/^\d{13}-[a-f0-9]{16}\.sqlite$/.test(entry.name.slice(prefix.length)))continue;
  const file=path.join(root,entry.name);let candidate;
  try{
   const st=await lstat(file);if(!st.isFile()||st.isSymbolicLink()||st.nlink!==1||(st.mode&0o077)!==0)throw Error('Unsafe backup entry');
   verifyStore(file);const copy=new DatabaseSync(file,{readOnly:true});try{if(lineage(copy)!==lineage(db))throw Error('Different database lineage');}finally{copy.close();}
   candidate={file,time:Number(entry.name.slice(prefix.length,prefix.length+13)),bytes:st.size};valid.push(candidate);
  }catch{invalid.push(entry.name);}
 }
 valid.sort((a,b)=>b.time-a.time||b.file.localeCompare(a.file));return {valid,invalid};
}
export async function backupStatus({db,dbPath,directory,now=Date.now()}){
 const root=await prepareDirectory(directory,dbPath);const {valid,invalid}=await inventory(root,db);
 return {verifiedCopies:valid.length,unverifiedCopies:invalid.length,lastVerifiedAt:valid.length?new Date(valid[0].time).toISOString():null,ageMs:valid.length?now-valid[0].time:null};
}
// Run under a single-process scheduler. Retention applies only to verified,
// lineage-matched copies in this dedicated directory, never unrelated files.
export async function backupCycle({db,dbPath,directory,intervalMs=DAY,keep=7,now=Date.now(),force=false,minReserve=64*1024*1024}){
 if(!Number.isInteger(keep)||keep<2||keep>90||!Number.isSafeInteger(now)||now<1e12||now>9999999999999)throw Error('Invalid backup policy');
 const root=await prepareDirectory(directory,dbPath),lock=path.join(root,'.storyloom-auto-lock');
 try{await mkdir(lock,{mode:0o700});}catch(e){if(e.code==='EEXIST')throw Error('Backup lock exists; another backup is running or a crashed runner needs review');throw e;}
 try{
  const before=await inventory(root,db);
  if(!force&&before.valid.some(x=>x.time<=now&&now-x.time<intervalMs))return {state:'recent',verifiedCopies:before.valid.length,unverifiedCopies:before.invalid.length,removed:0};
  const pageCount=db.prepare('PRAGMA page_count').get().page_count,pageSize=db.prepare('PRAGMA page_size').get().page_size;
  const fs=await statfs(root,{bigint:true});if(fs.bavail*fs.bsize<BigInt(pageCount)*BigInt(pageSize)+BigInt(minReserve))throw Error('Not enough free space for a new backup; existing copies retained');
  const file=path.join(root,`storyloom-auto-${lineage(db)}-${now}-${randomBytes(8).toString('hex')}.sqlite`);
  await backupStore(db,file);
  const after=await inventory(root,db);if(!after.valid.some(x=>x.file===file))throw Error('Published backup failed final verification; existing copies retained');
  // Always keep the newly verified copy, even if the system clock moved backwards.
  const preserve=new Set([file,...after.valid.filter(x=>x.file!==file).slice(0,keep-1).map(x=>x.file)]);let removed=0;
  for(const item of after.valid){if(preserve.has(item.file))continue;const st=await lstat(item.file);if(!st.isFile()||st.isSymbolicLink()||st.nlink!==1)continue;await unlink(item.file);removed++;}
  return {state:'created',verifiedCopies:after.valid.length-removed,unverifiedCopies:after.invalid.length,removed};
 }finally{await rmdir(lock);}
}
export function startBackupScheduler(options,{logger=console,interval=60000,cycle=backupCycle}={}){
 let running=null,stopped=false,next=0;
 function tick(){if(stopped||running||Date.now()<next)return running;running=Promise.resolve().then(()=>cycle(options)).then(result=>{logger.info('Automatic backup: '+JSON.stringify(result));next=Date.now()+Math.min(options.intervalMs??DAY,HOUR);return result;}).catch(e=>{logger.error('Automatic backup failed: '+e.message);next=Date.now()+5*60000;return null;}).finally(()=>{running=null;});return running;}
 const timer=setInterval(tick,interval);timer.unref();tick();return {tick,async stop(){stopped=true;clearInterval(timer);await running;}};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){
 const config=backupConfig();if(!config)throw Error('Set STORYLOOM_BACKUP_DIR');const dbPath=databasePath(process.env,{requireExisting:true});const db=new DatabaseSync(dbPath,{readOnly:true});try{const cmd=process.argv[2];if(cmd==='status'){const result=await backupStatus({db,dbPath,...config});console.log(JSON.stringify(result,null,2));if(result.ageMs===null||result.ageMs<0||result.ageMs>config.intervalMs+HOUR||result.unverifiedCopies)process.exitCode=1;}else if(cmd==='now'){console.log(JSON.stringify(await backupCycle({db,dbPath,...config,force:true}),null,2));}else throw Error('Use status or now');}finally{db.close();}
}
