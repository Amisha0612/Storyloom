import {readFileSync,writeFileSync} from 'node:fs';
const p='catalogue-expand-english-fiction.mjs';let s=readFileSync(p,'utf8');
function rep(a,b){if(s.split(a).length!==2)throw Error('Record shape anchor missing '+a);s=s.replace(a,()=>b);}
rep('const row=normalizeGutenberg(record);','const normalized=normalizeGutenberg(record),row=normalized?.row;');
rep('fresh.push(row);','row.subjects=[...new Set(String(record.Subjects||"").split(";").map(x=>x.trim()).filter(Boolean))].slice(0,24);row.sourceDataset="https://www.gutenberg.org/ebooks/offline_catalogs.html";row.metadataArchive=source;delete row.coverUrl;fresh.push(normalized);');
rep('const ids=batch.map(x=>x.workId);','const ids=batch.map(x=>x.row.workId);');
rep('y.workId===x.id&&fold(y.title)===fold(x.title)&&fold(y.author)===fold(x.author_text)','y.row.workId===x.id&&fold(y.row.title)===fold(x.title)&&fold(y.row.author)===fold(x.author_text)');
writeFileSync(p,s);
await import('./prepare-catalogue-expansion-archive.mjs');
