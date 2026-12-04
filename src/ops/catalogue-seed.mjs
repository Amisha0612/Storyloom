import {catalogueDB,catalogueCounts,normalizeGutenberg,storeWorks} from '../cloud/catalogue.mjs';
import {readFileSync} from 'node:fs';
function parseCSV(s){const out=[];let row=[],v='',quoted=false;for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(v);v='';}else if(c==='\n'&&!quoted){row.push(v.replace(/\r$/,''));out.push(row);row=[];v='';}else v+=c;}if(v||row.length){row.push(v);out.push(row);}const head=out.shift().map(x=>x.replace(/^\uFEFF/,''));return out.map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]||''])));}
try{
 const db=await catalogueDB(),before=await catalogueCounts(db);
 if(process.argv.includes('--initial')&&Number(before.works)>=3000){console.log('CATALOGUE_SEED_EXISTING',JSON.stringify(before));process.exit(0);}
 const file=process.argv.find(x=>x.endsWith('.csv'));
 const input=file?readFileSync(file,'utf8'):await(async()=>{const r=await fetch('https://www.gutenberg.org/cache/epub/feeds/pg_catalog.csv',{signal:AbortSignal.timeout(25000)});if(!r.ok)throw Error('Bulk catalogue HTTP '+r.status);return r.text();})();
 const rows=parseCSV(input).map(normalizeGutenberg).filter(Boolean);
 const cap=process.argv.includes('--initial')?5000:Math.max(1,Math.min(100000,Number(process.env.STORYLOOM_CATALOGUE_IMPORT_LIMIT)||5000));
 const selected=rows.slice(0,cap);
 if(!selected.length)throw Error('No valid catalogue records');
 await storeWorks(db,selected);
 console.log('CATALOGUE_SEED_VERIFIED',JSON.stringify(await catalogueCounts(db)));
}catch(e){console.log('CATALOGUE_SEED_NOT_COMPLETED',e.code||e.name);if(!process.argv.includes('--initial'))process.exitCode=1;}
