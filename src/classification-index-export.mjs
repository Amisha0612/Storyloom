import {writeFile,readFile} from 'node:fs/promises';import vm from 'node:vm';import assert from 'node:assert/strict';import {createRemoteClient} from './cloud/turso-db.mjs';
export async function exportClassificationIndex(dist){
 if(process.env.VERCEL!=='1'){
  /* storyloom-qa-classification-sample */
  let data={version:1,labels:[],rows:[]};
  if(process.env.STORYLOOM_QA_PUBLIC_SAMPLE){
   const shared=vm.runInNewContext(await readFile('classification-index-shared.js','utf8')+';({slClassIndexTitle,slClassIndexAuthor,slCreateClassificationLookup})');
   const {loadSampleClassifications}=await import('./qa/sample-classifications.mjs');
   data=loadSampleClassifications(process.env.STORYLOOM_QA_PUBLIC_SAMPLE,shared);
   console.log('LOCAL_SAMPLE_CLASSIFICATIONS '+JSON.stringify({rows:data.rows.length,labels:data.labels.length}));
  }
  await writeFile(dist+'/catalogue-classifications.json',JSON.stringify(data));return;
 }
 const shared=vm.runInNewContext(await readFile('classification-index-shared.js','utf8')+';({slClassIndexTitle,slClassIndexAuthor,slCreateClassificationLookup})');
 const db=await createRemoteClient(),labels=[],map=new Map(),rows=[],groups=['genres','subjects','moods','tropes'];
 const label=v=>{if(!map.has(v)){map.set(v,labels.length);labels.push(v)}return map.get(v)};
 try{let last='';for(;;){const batch=(await db.execute({sql:"SELECT id,title,author_text,json_extract(data,'$.originalTitle') AS original,json_extract(data,'$.goodreadsId') AS goodreads,json_extract(data,'$.classification') AS classification FROM catalogue_works WHERE id>? AND json_extract(data,'$.classification.version')=1 ORDER BY id LIMIT 500",args:[last]})).rows;if(!batch.length)break;for(const b of batch){last=b.id;const c=JSON.parse(b.classification||'{}'),title=shared.slClassIndexTitle(b.title),author=shared.slClassIndexAuthor(b.author_text),original=shared.slClassIndexTitle(b.original);if(!title||!author)continue;const a=groups.map(k=>[...new Set((Array.isArray(c[k])?c[k]:[]).filter(v=>typeof v==='string'&&v.trim()&&v.length<=100))].slice(0,40).map(label));if(!a.some(x=>x.length))continue;rows.push([b.id,String(b.goodreads||''),title,original,author,...a]);}if(batch.length<500)break;}}finally{db.close();}
 const data={version:1,source:{name:'Goodbooks-10k community tags and Storyloom synopsis analysis',url:'https://github.com/zygmuntz/goodbooks-10k',license:'CC BY-SA 4.0',licenseURL:'https://creativecommons.org/licenses/by-sa/4.0/'},labels,rows};assert(rows.length>=9500,'Classification index unexpectedly incomplete');assert(shared.slCreateClassificationLookup(data)?.count===rows.length);const bytes=JSON.stringify(data);assert(Buffer.byteLength(bytes)<5*1024*1024,'Classification index too large');await writeFile(dist+'/catalogue-classifications.json',bytes);console.log('CLASSIFICATION_INDEX_EXPORTED '+JSON.stringify({rows:rows.length,labels:labels.length,bytes:Buffer.byteLength(bytes)}));
}