import cloud,{normalizeCloudRoute} from './cloud.mjs';
export default async function nativeAuth(req,res){
 const path='/api/auth-options';
 let normalized;try{normalized=normalizeCloudRoute(req.url)}catch{}
 if(normalized!==path){res.writeHead(400,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({error:'Invalid account request'}));}
 if(!["GET"].includes(req.method)){res.writeHead(405,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({error:'Method not allowed'}));}
 req.url=path;return cloud(req,res);
}
