import {ApiError} from './api-error.mjs';

// Count active encrypted transfers until both application processing and HTTP
// response delivery finish. No queue retains request bodies or ciphertext.
export function createTransferBudget({total=3,uploads=2,downloads=2,perAccount=2}={}){
 for(const n of [total,uploads,downloads,perAccount])if(!Number.isSafeInteger(n)||n<1||n>16)throw Error('Invalid encrypted transfer concurrency limit');
 const counts={upload:0,download:0},accounts=new Map();let active=0;
 function acquire(account,kind){
  if(!['upload','download'].includes(kind)||typeof account!=='string'||!account)throw Error('Invalid encrypted transfer identity');
  const current=accounts.get(account)||0;
  if(active>=total||counts[kind]>=(kind==='upload'?uploads:downloads)||current>=perAccount){const e=new ApiError(503,'Cloud is busy transferring encrypted files. Retry shortly; saved data is unchanged.');e.retryAfter=3;throw e;}
  active++;counts[kind]++;accounts.set(account,current+1);let released=false;
  return ()=>{if(released)return;released=true;active--;counts[kind]--;const remaining=accounts.get(account)-1;if(remaining)accounts.set(account,remaining);else accounts.delete(account);};
 }
 return {acquire,stats:()=>({active,uploads:counts.upload,downloads:counts.download,accounts:accounts.size})};
}
export async function withTransfer(budget,account,kind,req,res,handler,{deadlineMs=60000}={}){
 if(!Number.isSafeInteger(deadlineMs)||deadlineMs<1)throw Error('Invalid transfer deadline');
 const release=budget.acquire(account,kind);let processing=true,settled=false;
 const cleanup=()=>{if(processing||!settled)return;clearTimeout(timer);res.off('finish',done);res.off('close',done);release();};
 const done=()=>{settled=true;cleanup();};
 const timer=setTimeout(()=>{if(!settled){req.destroy();res.destroy();}},deadlineMs);timer.unref();
 res.once('finish',done);res.once('close',done);
 try{return await handler();}finally{processing=false;if(res.destroyed||res.writableFinished)settled=true;cleanup();}
}
