import cloud from './cloud.mjs';
export default async function nativeAuth(req,res){
 const path='/api/library-key';
 if(req.url!==path){res.writeHead(400,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({error:'Invalid account request'}));}
 if(!["GET","POST"].includes(req.method)){res.writeHead(405,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({error:'Method not allowed'}));}
 return cloud(req,res);
}
