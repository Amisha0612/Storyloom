import {randomBytes} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {ApiError} from './api-error.mjs';
// The client is shared; every request owns a distinct transaction handle.
export function remoteConfig(env=process.env){
 const pairs=[['STORYLOOM_TURSO_DATABASE_URL','STORYLOOM_TURSO_AUTH_TOKEN'],['TURSO_DATABASE_URL','TURSO_AUTH_TOKEN']];
 const configured=pairs.filter(pair=>pair.some(key=>env[key]!==undefined));
 if(!configured.length)throw Error('Turso credentials are not configured');
 const values=configured.map(pair=>pair.map(key=>env[key]));
 if(values.some(pair=>pair.some(value=>typeof value!=='string'||!value.trim()||value!==value.trim())))throw Error('Incomplete or invalid Turso credential pair');
 if(values.length>1&&values.some(pair=>pair[0]!==values[0][0]||pair[1]!==values[0][1]))throw Error('Conflicting Turso credential pairs');
 const [raw,token]=values[0];
 const u=new URL(raw.replace(/^libsql:/,'https:'));
 if(u.protocol!=='https:'||u.username||u.password||u.port||u.pathname!=='/'||u.search||u.hash||!u.hostname.endsWith('.turso.io'))throw Error('Expected a Turso Cloud HTTPS/libsql database URL');
 return {url:u.origin,authToken:token,intMode:'number'};
}
export async function createRemoteClient(env=process.env){const config=remoteConfig(env);const {createClient}=await import('@libsql/client/web');return createClient(config);}
export class RemoteRequestDB{
 #client;#tx=null;#guard=null;#failed=false;
 constructor(client){this.#client=client;}
 guard(fn){this.#guard=fn;}
 async exec(sql){
  if(sql==='BEGIN IMMEDIATE'){
   if(this.#tx||this.#failed)throw Error('Invalid transaction state');
   this.#tx=await this.#client.transaction('write');
   try{if(this.#guard)await this.#guard(this);}catch(e){await this.close();throw e;}return;
  }
  if(sql==='COMMIT'){
   if(!this.#tx||this.#failed)throw Error('Missing transaction');const tx=this.#tx;
   try{await tx.commit();}catch(e){this.#failed=true;throw e;}finally{this.#tx=null;try{tx.close();}catch{}}return;
  }
  if(sql==='ROLLBACK'){await this.close();return;}
  throw Error('Unexpected transaction command');
 }
 prepare(sql){const execute=async args=>{if(this.#failed)throw Error('Transaction outcome uncertain');return (this.#tx||this.#client).execute({sql,args});};return {get:async(...args)=>(await execute(args)).rows[0],all:async(...args)=>(await execute(args)).rows,run:async(...args)=>({changes:(await execute(args)).rowsAffected})};}
 async close(){if(this.#tx){const tx=this.#tx;this.#tx=null;try{await tx.rollback();}catch{}finally{try{tx.close();}catch{}}}}
}
export async function initializeRemote(client){
 const schema=JSON.parse(await readFile(new URL('./turso-schema.json',import.meta.url),'utf8'));
 const tx=await client.transaction('write');try{for(const sql of schema)await tx.execute(sql);await tx.execute({sql:'INSERT OR IGNORE INTO auth_rate_secret(id,secret) VALUES(1,?)',args:[randomBytes(32).toString('hex')]});await tx.commit();}catch(e){try{await tx.rollback();}catch{}throw e;}finally{tx.close();}
}

// One read-only round trip: SQL compilation checks all required tables and columns.
// No account records or rate secret are returned, and no table scans are required.
const requiredColumns={accounts:'id,label,token_hash,latest_revision,created_at',snapshots:'account_id,revision,iv,ciphertext,updated_at,size',logins:'account_id,username,salt,password_hash',sessions:'token_hash,account_id,expires',pdf_archives:'account_id,revision,iv,ciphertext,updated_at,size',pdf_files:'account_id,slot,revision,iv,ciphertext,updated_at,size',signup_invites:'code_hash,expires',recovery_codes:'account_id,code_hash',auth_rate_limits:'scope,bucket,count,until_ms'};
const probes=Object.entries(requiredColumns).map(([table,columns])=>`(SELECT count(*) FROM (SELECT ${columns} FROM ${table} LIMIT 0)) AS ${table}_probe`);
export async function checkRemoteSchema(db){
 const result=await db.prepare(`SELECT (SELECT CASE WHEN length(secret)=64 AND secret NOT GLOB '*[^0-9a-f]*' THEN 1 ELSE 0 END FROM auth_rate_secret WHERE id=1) AS ready, ${probes.join(', ')}`).get();
 if(result?.ready!==1||Object.keys(requiredColumns).some(t=>result[t+'_probe']!==0))throw Error('Storyloom database schema incomplete');return true;
}
