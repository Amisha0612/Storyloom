import http from 'node:http';
import {pathToFileURL} from 'node:url';
import path from 'node:path';
// Use the configured public Host, not localhost's Host. No tokens are required.
export async function probe({origin=process.env.STORYLOOM_ORIGIN,port=Number(process.env.PORT||41738),timeout=3000}={}){
 const host=new URL(origin).host;
 return new Promise((resolve,reject)=>{
  const req=http.get({hostname:'127.0.0.1',port,path:'/api/health',headers:{Host:host},agent:false},res=>{
   let raw='';res.setEncoding('utf8');res.on('error',reject);res.on('data',chunk=>{raw+=chunk;if(raw.length>4096)req.destroy(Error('Invalid health response'));});res.on('end',()=>{try{const data=JSON.parse(raw);if(res.statusCode!==200||data.status!=='ok'||data.service!=='storyloom-cloud'||data.protocol!==1)throw Error('Unexpected health response');resolve(data);}catch(e){reject(e)}});
  });req.on('error',reject);req.setTimeout(timeout,()=>req.destroy(Error('Health probe timed out')));
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href){try{await probe();console.log('Storyloom Cloud ready');}catch(e){console.error('Storyloom Cloud not ready:',e.message);process.exitCode=1;}}
