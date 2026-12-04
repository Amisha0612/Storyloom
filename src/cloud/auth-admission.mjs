import {ApiError} from './api-error.mjs';

// Body readers and password hashing have independent budgets. A slow body must
// never reserve a password worker. No queued bodies or passwords are retained.
export function createAuthAdmission({readers=12,perIp=2,workers=2,readDeadlineMs=5000}={}){
 for(const [n,max] of [[readers,128],[perIp,128],[workers,16],[readDeadlineMs,60000]])if(!Number.isSafeInteger(n)||n<1||n>max)throw Error('Invalid authentication admission policy');
 let reading=0,running=0;const ips=new Map();
 function busy(){const e=new ApiError(429,'Too many authentication attempts; try again shortly.');e.retryAfter=1;return e;}
 async function read(ip,req,reader){
  const count=ips.get(ip)||0;if(reading>=readers||count>=perIp)throw busy();
  reading++;ips.set(ip,count+1);
  const timer=setTimeout(()=>req.destroy(),readDeadlineMs);timer.unref();
  try{return await reader();}finally{clearTimeout(timer);reading--;const left=ips.get(ip)-1;if(left)ips.set(ip,left);else ips.delete(ip);}
 }
 async function run(handler){if(running>=workers)throw busy();running++;try{return await handler();}finally{running--;}}
 return {read,run,stats:()=>({reading,running,ips:ips.size})};
}
