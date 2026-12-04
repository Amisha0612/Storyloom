import {normalizeStaged} from './catalogue-staging-bridge.mjs';
const chunks=(a,n)=>Array.from({length:Math.ceil(a.length/n)},(_,i)=>a.slice(i*n,(i+1)*n));
export async function planBulk(rows,db,{chunkSize=100}={}){
 if(!Number.isInteger(chunkSize)||chunkSize<1||chunkSize>100)throw Error('Invalid chunk size');
 const valid=[];let invalid=0;
 for(const row of rows){try{const record=normalizeStaged(row);if(record)valid.push(record);else invalid++;}catch{invalid++;}}
 const unique=[...new Map(valid.map(x=>[x.row.workId,x])).values()];
 const ids=new Set(),owners=new Map();
 for(const part of chunks(unique.map(x=>x.row.workId),chunkSize)){
 const result=await db.execute({sql:'SELECT id FROM catalogue_works WHERE id IN ('+part.map(()=>'?').join(',')+')',args:part});
 for(const row of result.rows)ids.add(row.id);
 }
 const codes=[...new Set(unique.flatMap(x=>x.row.editionIdentifiers))];
 // Compare canonical ISBN-13 with stored ISBN-10 equivalents too.
 const lookup=new Map();
 for(const code of codes){lookup.set(code,code);if(code.startsWith('978')){const nine=code.slice(3,12);const check=(11-[...nine].reduce((n,c,i)=>n+Number(c)*(10-i),0)%11)%11;lookup.set(nine+(check===10?'X':check),code);}}
 for(const part of chunks([...lookup.keys()],chunkSize)){
 const result=await db.execute({sql:'SELECT value,work_id FROM catalogue_identifiers WHERE value IN ('+part.map(()=>'?').join(',')+')',args:part});
 for(const row of result.rows){const code=lookup.get(row.value);if(!owners.has(code))owners.set(code,new Set());owners.get(code).add(row.work_id);}
 }
 // Reserve every claimed ISBN, including conflicts. No automatic merges.
 const claims=new Map();
 for(const x of unique)for(const code of x.row.editionIdentifiers){if(!claims.has(code))claims.set(code,new Set());claims.get(code).add(x.row.workId);}
 const fresh=[],existing=[],conflicts=[];
 for(const x of unique){const id=x.row.workId;if(ids.has(id)){existing.push(id);continue;}
 const other=[...new Set(x.row.editionIdentifiers.flatMap(code=>[...(owners.get(code)||[]),...(claims.get(code)||[])]))].filter(v=>v!==id);
 if(other.length){conflicts.push({id,existing:other});continue;}fresh.push(x);}
 return {scanned:rows.length,invalid,duplicateInput:valid.length-unique.length,existing,conflicts,fresh};
}
