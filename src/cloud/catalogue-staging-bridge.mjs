import {validISBN} from './catalogue-quality.mjs';
export function normalizeStaged(row){
 const key=String(row.source_key||''),title=String(row.title||'').trim();
 if(!/^\/works\/OL\d+W$/.test(key)||!title)return null;
 const credits=[...new Map(JSON.parse(row.credits||'[]').filter(a=>/^\/authors\/OL\d+A$/.test(a.key||'')&&String(a.name||'').trim()).map(a=>['ol:'+a.key.slice(9),{id:'ol:'+a.key.slice(9),name:a.name.trim()}])).values()];
 if(!credits.length)return null;
 const ids=[...new Set(JSON.parse(row.isbns||'[]').map(validISBN).filter(Boolean))];
 const year=Number(row.first_year);
 return {row:{workId:'ol:'+key.slice(7),title,author:credits.map(x=>x.name).join(' & '),authors:credits.map(x=>x.name),authorIds:credits.map(x=>x.id),editionIdentifiers:ids,source:'Open Library',sourceDataset:'https://openlibrary.org/developers/dumps',url:'https://openlibrary.org'+key,...(Number.isInteger(year)&&year>0&&year<2100?{publishedDate:year}:{})},credits};
}
export async function planStaged(rows,{findExisting}){
 const valid=rows.map(normalizeStaged).filter(Boolean);const unique=[...new Map(valid.map(x=>[x.row.workId,x])).values()];const fresh=[],conflicts=[],existing=[];
 for(const record of unique){const found=await findExisting(record);if(found.includes(record.row.workId)){existing.push(record.row.workId);continue;}if(found.length){conflicts.push({id:record.row.workId,existing:found});continue;}fresh.push(record);}
 return {scanned:rows.length,invalid:rows.length-valid.length,duplicateInput:valid.length-unique.length,existing,conflicts,fresh};
}
