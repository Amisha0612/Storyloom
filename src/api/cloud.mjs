import {createRemoteClient} from '../cloud/turso-db.mjs';
import {createTursoHandler} from '../cloud/turso-api.mjs';
import {vercelOrigins} from '../cloud/vercel-origin.mjs';
import {normalizeIp} from '../cloud/rate-limit.mjs';
export function normalizeCloudRoute(raw){if(typeof raw!=='string'||!raw.startsWith('/api/')||raw.includes('#'))throw Error('Invalid API route');const u=new URL(raw,'https://local.invalid');const route=u.searchParams.getAll('slRoute');const direct=u.pathname==='/api/cloud';const p=direct?route[0]:u.pathname.slice(5);if(!p||p==='cloud'||! /^[a-z0-9-]+(?:\/[a-z0-9-]+)*$/.test(p)||raw.split('?')[0]!==u.pathname||route.length>1||[...u.searchParams.keys()].some(k=>k!=='slRoute')||direct&&route.length!==1||!direct&&route.length&&route[0]!==p)throw Error('Invalid API route');return '/api/'+p;}
let handler;
export default async function cloud(req,res){
 try{
  let normalized;try{normalized=normalizeCloudRoute(req.url);}catch{res.writeHead(400,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({error:'Invalid account request. Refresh Storyloom and try again.'}));}
  if(!handler){handler=(async()=>{const client=await createRemoteClient();try{return createTursoHandler({client,allowedOrigins:vercelOrigins(),ipOf:r=>normalizeIp(process.env.VERCEL==='1'?r.headers['x-vercel-forwarded-for']:r.socket?.remoteAddress)||'unknown'});}catch(e){client.close();throw e;}})();handler.catch(()=>{handler=null;});}
  req.url=normalized;
  return await (await handler)(req,res);
 }catch(e){if(!res.headersSent){res.writeHead(503,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify({error:'Cloud service is not configured or unavailable.'}));}}
}
