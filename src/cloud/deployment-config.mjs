import path from 'node:path';
import {lstatSync,realpathSync,readFileSync} from 'node:fs';
// Resolve existing ancestors without silently accepting symlink redirects.
function canonical(candidate){
 let cursor=path.resolve(candidate),tail=[];
 for(;;){try{const st=lstatSync(cursor);if(st.isSymbolicLink()||realpathSync(cursor)!==cursor)throw Error('Storage path must not traverse symlinks');return path.join(cursor,...tail);}catch(e){if(e.code!=='ENOENT')throw e;tail.unshift(path.basename(cursor));const parent=path.dirname(cursor);if(parent===cursor)throw e;cursor=parent;}}
}
const contains=(parent,child)=>child===parent||child.startsWith(parent+path.sep);
export function mountPoints(mountinfo){return new Set(mountinfo.split('\n').filter(Boolean).map(line=>line.split(' ')[4]).filter(Boolean).map(value=>value.replace(/\\([0-7]{3})/g,(_,n)=>String.fromCharCode(parseInt(n,8)))));}
export function databasePath(env=process.env,{dist='dist',requireExisting=false,readMountInfo=()=>readFileSync('/proc/self/mountinfo','utf8')}={}){
 const configured=env.STORYLOOM_DB;
 if(env.NODE_ENV!=='production')return configured||'data/storyloom.sqlite';
 if(!configured||!path.isAbsolute(configured)||configured===':memory:')throw Error('Production requires explicit absolute STORYLOOM_DB');
 const db=canonical(configured),served=canonical(dist);
 if(contains(served,db))throw Error('Database must be outside the served release');
 const mount=env.STORYLOOM_DATA_MOUNT;
 if(mount){if(!path.isAbsolute(mount)||path.resolve(mount)==='/'||!contains(canonical(mount),db)||canonical(mount)===db)throw Error('Database must be inside the configured data mount');if(!mountPoints(readMountInfo()).has(canonical(mount)))throw Error('Configured data mount is not mounted');}
 const requireFlag=env.STORYLOOM_DB_REQUIRE_EXISTING;
 if(requireFlag!==undefined&&!['0','1'].includes(requireFlag))throw Error('STORYLOOM_DB_REQUIRE_EXISTING must be 0 or 1');
 let st;try{st=lstatSync(db);}catch(e){if(e.code!=='ENOENT')throw e;}
 if(st&&(!st.isFile()||st.isSymbolicLink()))throw Error('Database must be a regular file');
 if((requireExisting||requireFlag==='1')&&(!st||st.size===0))throw Error('Existing database required; refusing to create a replacement');
 return db;
}
export function productionOrigin(env=process.env,port=41738){
 if(env.NODE_ENV==='production'&&!env.STORYLOOM_ORIGIN)throw Error('Production requires explicit STORYLOOM_ORIGIN');
 const value=env.STORYLOOM_ORIGIN||'http://127.0.0.1:'+port,origin=new URL(value);
 if(value!==origin.origin||(origin.protocol!=='https:'&&!(origin.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(origin.hostname))))throw Error('Use exact HTTPS origin or loopback HTTP for local testing');
 return value;
}
