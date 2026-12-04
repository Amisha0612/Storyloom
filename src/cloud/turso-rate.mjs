import {createHmac} from 'node:crypto';
import {ApiError} from './api-error.mjs';
export async function consumeRate(db,scope,key,limit,now=Date.now()){
 const t=now,windowMs=60000,capacity=10000;
 if(!Number.isSafeInteger(t)||t<0||!['ip','account'].includes(scope)||!Number.isSafeInteger(limit)||limit<1)throw Error('Invalid limiter configuration');
 const row=await db.prepare('SELECT secret FROM auth_rate_secret WHERE id=1').get();if(!/^[a-f0-9]{64}$/.test(row?.secret||''))throw Error('Authentication schema not initialized');
 const bucket=createHmac('sha256',Buffer.from(row.secret,'hex')).update(scope).update('\0').update(String(key)).digest('hex');let retry=0;
 await db.exec('BEGIN IMMEDIATE');try{
  await db.prepare('DELETE FROM auth_rate_limits WHERE until_ms<=?').run(t);
  const v=await db.prepare('SELECT count,until_ms FROM auth_rate_limits WHERE scope=? AND bucket=?').get(scope,bucket);
  if(v){if(v.count>=limit)retry=Math.max(1,Math.ceil((v.until_ms-t)/1000));else await db.prepare('UPDATE auth_rate_limits SET count=count+1 WHERE scope=? AND bucket=?').run(scope,bucket);}
  else if((await db.prepare('SELECT COUNT(*) n FROM auth_rate_limits WHERE scope=?').get(scope)).n>=capacity)retry=60;
  else await db.prepare('INSERT INTO auth_rate_limits(scope,bucket,count,until_ms) VALUES(?,?,1,?)').run(scope,bucket,t+windowMs);
  await db.exec('COMMIT');
 }catch(e){await db.exec('ROLLBACK');throw e;}
 if(retry){const e=new ApiError(429,'Too many authentication attempts; try again shortly.');e.retryAfter=retry;throw e;}
}
