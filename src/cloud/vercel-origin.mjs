// Only platform-configured origins are trusted. Never derive an allowlist from request headers.
export function vercelOrigins(env=process.env){
 if(env.STORYLOOM_ORIGIN!==undefined){const raw=env.STORYLOOM_ORIGIN,u=new URL(raw);if(u.protocol!=='https:'||u.origin!==raw||u.username||u.password)throw Error('Invalid STORYLOOM_ORIGIN');return [raw];}
 const candidates=[env.VERCEL_URL];
 if(env.VERCEL_ENV==='production')candidates.push(env.VERCEL_PROJECT_PRODUCTION_URL,env.STORYLOOM_PRODUCTION_HOST);
 if(env.VERCEL_ENV==='preview')candidates.push(env.VERCEL_BRANCH_URL);
 const origins=candidates.filter(x=>x!==undefined&&x!=='').map(host=>{if(typeof host!=='string'||! /^(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/i.test(host))throw Error('Invalid deployment hostname');return new URL('https://'+host).origin;});
 if(!origins.length)throw Error('Missing deployment origin');return [...new Set(origins)];
}
