import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
import {DatabaseSync} from 'node:sqlite';
import {backupCycle} from './backup.mjs';

// The scheduler sends only policy/path values, not a live SQLite handle or secrets.
export function backupCycleInWorker(options){
 const {dbPath,directory,intervalMs,keep,now,force,minReserve}=options;
 if(!dbPath||dbPath===':memory:')return Promise.reject(Error('Automatic backups require a persistent database'));
 return new Promise((resolve,reject)=>{
  const worker=new Worker(new URL(import.meta.url),{workerData:{dbPath,directory,intervalMs,keep,now,force,minReserve}});
  let outcome=null;
  worker.once('message',message=>{outcome=message;});
  worker.once('error',reject);
  worker.once('exit',code=>{if(code!==0||!outcome)return reject(Error('Backup worker exited without a verified result'));if(!outcome.ok)return reject(Error(outcome.error));resolve(outcome.result);});
 });
}
if(!isMainThread){
 let db,outcome;
 try{db=new DatabaseSync(workerData.dbPath,{readOnly:true});db.exec('PRAGMA busy_timeout=5000');outcome={ok:true,result:await backupCycle({...workerData,db})};}
 catch(e){outcome={ok:false,error:e.message};}
 finally{db?.close();}
 parentPort.postMessage(outcome);
}
