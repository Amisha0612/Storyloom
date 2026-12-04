import {readFileSync,writeFileSync} from 'node:fs';
const p='catalogue-expand-english-fiction.mjs';let s=readFileSync(p,'utf8');const a=s.indexOf('const urls='),b=s.indexOf('const raw=parseCSV(input);',a);if(a<0||b<a)throw Error('Import source anchor missing');
s=s.slice(0,a)+`const base='https://raw.githubusercontent.com/rfordatascience/tidytuesday/main/data/2025/2025-06-03/';
async function download(name){const res=await fetch(base+name,{signal:AbortSignal.timeout(40000)});if(!res.ok)throw Error(name+' HTTP '+res.status);return parseCSV(await res.text());}
const [meta,subjects]=await Promise.all([download('gutenberg_metadata.csv'),download('gutenberg_subjects.csv')]);
assert(meta.length>10000&&subjects.length>10000,'Unexpected archive dimensions');
assert(meta[0].gutenberg_id&&Object.hasOwn(meta[0],'gutenberg_bookshelf')&&Object.hasOwn(subjects[0],'subject'),'Unexpected archive schema');
const subjectMap=new Map();for(const row of subjects){if(row.subject_type!=='lcsh')continue;const key=row.gutenberg_id;if(!subjectMap.has(key))subjectMap.set(key,[]);subjectMap.get(key).push(row.subject);}
const raw=meta.filter(x=>/^(?:true|t|1)$/i.test(x.has_text)&&/public domain/i.test(x.rights)).map(x=>({'Text#':x.gutenberg_id,Type:'Text',Title:x.title,Language:x.language,Authors:x.author,Subjects:(subjectMap.get(x.gutenberg_id)||[]).join('; '),Bookshelves:x.gutenberg_bookshelf,Issued:'',LoCC:''}));
const source=base+'gutenberg_metadata.csv';console.log('CATALOGUE_ARCHIVE_SOURCE',JSON.stringify({metadata:meta.length,subjects:subjects.length,publicDomainRows:raw.length}));
`+s.slice(b+'const raw=parseCSV(input);'.length);
writeFileSync(p,s);
await import('./prepare-catalogue-expansion-original.mjs');
