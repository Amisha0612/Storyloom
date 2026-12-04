// Native Vercel function: no routing rewrite or query injection needed.
import cloud from './cloud.mjs';
export default async function health(req,res){
 if(req.url!=='/api/health'||req.method!=='GET'){res.writeHead(400,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(JSON.stringify({error:'Invalid health request'}));}
 return cloud(req,res);
}
