import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
execFileSync(process.execPath,['--test','library-about-client.test.mjs'],{stdio:'inherit'});
const hook='patch-classification-offline.mjs';
writeFileSync(hook,readFileSync(hook,'utf8')+'\nawait import("./patch-library-about.mjs");\n');
await import('./prepare-library-final-resolution.mjs');
if(process.env.VERCEL==='1'&&process.env.VERCEL_ENV==='production'){
 const file='library-identity-repair.mjs';let s=readFileSync(file,'utf8');
 const start=s.indexOf(' const established='),end=s.indexOf(' kinds.push(eligible[0]);',start);
 if(start<0||end<0)throw Error('Final repair anchor changed');
 s=s.slice(0,start)+` const established=(await db.execute({sql:"SELECT DISTINCT kind FROM catalogue_identifiers WHERE value=? AND work_id IN (SELECT id FROM catalogue_works WHERE CAST(json_extract(data,'$.goodreadsId') AS TEXT)=?)",args:['212127083','217536270']})).rows;
 const eligible=[...new Set(established.map(x=>x.kind).filter(x=>/goodreads|^gr$/i.test(x)))];
 if(!eligible.length){result.unresolved.push({id,reason:'no verified alias identifier type'});continue;}
 kinds.push(...eligible);`+s.slice(end+' kinds.push(eligible[0]);'.length);
 writeFileSync(file,s);
 execFileSync(process.execPath,[file],{stdio:'inherit'});
 execFileSync(process.execPath,['library-coverage-audit.mjs'],{stdio:'inherit'});
}
