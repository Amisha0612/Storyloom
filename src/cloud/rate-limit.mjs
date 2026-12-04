import {isIP} from 'node:net';
import {createHmac} from 'node:crypto';
import {ApiError} from './api-error.mjs';
// Only accept the proxy's overwritten header from an explicitly configured peer.
export function normalizeIp(value){
 if(typeof value!=='string'||value.includes('%')||!isIP(value))return null;
 if(value.toLowerCase().startsWith('::ffff:')&&isIP(value.slice(7))===4)return value.slice(7);
 if(isIP(value)===6){const normalized=new URL('http://['+value+']/').hostname.slice(1,-1);if(normalized.startsWith('::ffff:')){const a=normalized.slice(7).split(':').map(x=>parseInt(x,16));if(a.length===2)return [a[0]>>8,a[0]&255,a[1]>>8,a[1]&255].join('.');}return normalized;}
 return value;
}
export function clientAddress(req,trustedProxy=null){const peer=normalizeIp(req.socket.remoteAddress)||'unknown';if(trustedProxy&&peer===trustedProxy){const forwarded=normalizeIp(req.headers['x-storyloom-client-ip']);if(forwarded)return forwarded;}return peer;}
export function createRateLimiter({limit,windowMs=60000,capacity=10000,now=Date.now}={}){
 const buckets=new Map();let lastSweep=-Infinity;
 return {consume(key){const t=now();if(t-lastSweep>=windowMs||(buckets.size>=capacity&&t-lastSweep>=1000)){for(const [k,v] of buckets)if(v.until<=t)buckets.delete(k);lastSweep=t;}
  const old=buckets.get(key);const v=old&&old.until>t?old:{count:0,until:t+windowMs};
  if(v.count>=limit||(!old&&buckets.size>=capacity))throw new ApiError(429,'Too many authentication attempts; try again shortly.');v.count++;buckets.set(key,v);
 },get size(){return buckets.size;}};
}

// Shared durable limiter. BEGIN IMMEDIATE serializes decisions across DB connections.
// Expired buckets are removed, active buckets are never displaced by a flood.
export function createPersistentRateLimiter(db,{scope,limit,windowMs=60000,capacity=10000,now=Date.now}={}){
 if(typeof scope!=='string'||!scope||![limit,windowMs,capacity].every(v=>Number.isSafeInteger(v)&&v>0))throw Error('Invalid limiter configuration');
 const secret=Buffer.from(db.prepare('SELECT secret FROM auth_rate_secret WHERE id=1').get().secret,'hex');
 const purge=db.prepare('DELETE FROM auth_rate_limits WHERE until_ms<=?');
 const lookup=db.prepare('SELECT count,until_ms FROM auth_rate_limits WHERE scope=? AND bucket=?');
 const size=db.prepare('SELECT COUNT(*) n FROM auth_rate_limits WHERE scope=?');
 const insert=db.prepare('INSERT INTO auth_rate_limits(scope,bucket,count,until_ms) VALUES(?,?,1,?)');
 const increment=db.prepare('UPDATE auth_rate_limits SET count=count+1 WHERE scope=? AND bucket=?');
 return {consume(key){
  const t=now();if(!Number.isSafeInteger(t)||t<0||!Number.isSafeInteger(t+windowMs))throw Error('Invalid limiter clock');
  const bucket=createHmac('sha256',secret).update(scope).update('\0').update(String(key)).digest('hex');
  let retry=0;db.exec('BEGIN IMMEDIATE');
  try{purge.run(t);const v=lookup.get(scope,bucket);
   if(v){if(v.count>=limit)retry=Math.max(1,Math.ceil((v.until_ms-t)/1000));else increment.run(scope,bucket);}
   else if(size.get(scope).n>=capacity)retry=Math.max(1,Math.ceil(windowMs/1000));
   else insert.run(scope,bucket,t+windowMs);
   db.exec('COMMIT');
  }catch(e){db.exec('ROLLBACK');throw e;}
  if(retry){const e=new ApiError(429,'Too many authentication attempts; try again shortly.');e.retryAfter=retry;throw e;}
 },get size(){return size.get(scope).n;}};
}
