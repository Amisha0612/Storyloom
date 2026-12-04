import {gunzipSync} from 'node:zlib';
import {validISBN,foldText} from './catalogue-quality.mjs';
export const DATASET='https://www.cs.cmu.edu/~dbamman/booksummaries.html';
export const LICENSE='https://creativecommons.org/licenses/by-sa/3.0/us/';
const clean=x=>typeof x==='string'?x.trim():'';
const titleKey=x=>foldText(clean(x).replace(/\s*\([^()]{1,150},\s*#\d+(?:\.\d+)?\)\s*$/,''));
const authorKey=x=>foldText(clean(x)).replace(/ /g,'');
const authors=x=>Array.isArray(x.authors)&&x.authors.length?x.authors:[x.author];
const year=x=>{const n=Number(String(x||'').slice(0,4));return Number.isInteger(n)&&n>0&&n<2100?n:null;};
export function extractCorpus(archive){
 const tar=gunzipSync(archive,{maxOutputLength:80*1024*1024});
 let off=0;
 while(off+512<=tar.length){
 const header=tar.subarray(off,off+512);if(header.every(x=>x===0))break;
 const name=header.subarray(0,100).toString().split('\0')[0],size=parseInt(header.subarray(124,136).toString().replace(/\0/g,'').trim(),8);
 if(!Number.isSafeInteger(size)||size<0||off+512+size>tar.length)throw Error('Invalid archive');
 if((name==='booksummaries/booksummaries.txt'||name==='booksummaries.txt'||name==='./booksummaries/booksummaries.txt')&&(header[156]===0||header[156]===48))return tar.subarray(off+512,off+512+size).toString('utf8');
 off+=512+Math.ceil(size/512)*512;
 }throw Error('Summary text not found in archive');
}
export function indexCorpus(text){
 const index=new Map();let count=0;
 for(const line of text.split(/\r?\n/)){
 const fields=line.split('\t');if(fields.length<7||!/^\d+$/.test(fields[0]))continue;
 count++;const [wiki,freebase,title,author,date]=fields;const plot=fields.slice(6).join('\t').trim();
 if(!titleKey(title)||!authorKey(author)||plot.length<100)continue;
 const key=titleKey(title)+'|'+authorKey(author),record={wiki,title,author,year:year(date),plot};
 if(!index.has(key))index.set(key,new Map());index.get(key).set(wiki,record);
 }
 return {index,count};
}
export function corpusPatch(row,index){
 if(clean(row.description))return {};
 const byId=new Map();
 for(const t of [row.originalTitle,row.title])for(const a of authors(row)){
 if(!titleKey(t)||!authorKey(a))continue;
 for(const [id,candidate] of index.get(titleKey(t)+'|'+authorKey(a))||[]){
 const y=year(row.publishedDate);
 if(y&&candidate.year&&Math.abs(y-candidate.year)>1)continue;
 byId.set(id,candidate);
 }}
 if(byId.size!==1)return {};
 const match=[...byId.values()][0];
 // Use a brief, clearly labeled plot excerpt, with attribution and license in the displayed text.
 // Never claim an excerpt is spoiler-free.
 let plot=match.plot.replace(/\s+/g,' ').trim();
 if(plot.length>620){const head=plot.slice(0,620),end=Math.max(head.lastIndexOf('. '),head.lastIndexOf('! '),head.lastIndexOf('? '));plot=end>=120?head.slice(0,end+1):head.slice(0,head.lastIndexOf(' '))+'…';}
 if(plot.length<100)return {};
 const source='https://en.wikipedia.org/?curid='+match.wiki;
 return {description:'Plot excerpt (may contain spoilers): '+plot+'\n\nSource: Wikipedia contributors, via CMU Book Summary Dataset (Bamman & Smith, 2013). Abridged. CC BY-SA 3.0 US: '+LICENSE+' · '+source,descriptionEvidence:{source,dataset:DATASET,rights:'CC BY-SA 3.0 US',licenseUrl:LICENSE,attribution:'Wikipedia contributors; CMU Book Summary Dataset (Bamman & Smith, 2013)',modified:'abridged',containsSpoilers:true,match:'title-author-year-when-known'}};
}
export function coverIndex(rows){
 const index=new Map();
 for(const r of rows){if(!/^ol:OL\d+W$/.test(r.workId||'')||!clean(r.coverUrl)||!/^https:\/\/covers\.openlibrary\.org\/b\/id\/\d+-[SML]\.jpg(?:\?default=false)?$/.test(r.coverUrl))continue;
 for(const a of authors(r))for(const t of [r.title,r.originalTitle]){if(!titleKey(t)||!authorKey(a))continue;const key=titleKey(t)+'|'+authorKey(a);if(!index.has(key))index.set(key,new Map());index.get(key).set(r.workId,r);}
 }return index;
}
export function sourceISBNs(row,source){
 if(!source||row.workId!=='grw:'+String(source.work_id)||String(row.goodreadsId)!==String(source.goodreads_book_id)||!authors(row).some(a=>String(source.authors||'').split(/\s*,\s*/).some(x=>authorKey(x)===authorKey(a)))||![row.title,row.originalTitle].some(t=>titleKey(t)&&[source.title,source.original_title].some(x=>titleKey(x)===titleKey(t))))return [];
 const a=String(source.isbn||'').trim().replace(/\.0$/,'').replace(/[\s-]/g,'').toUpperCase();
 const b=String(source.isbn13||'').trim().replace(/\.0$/,'').replace(/[\s-]/g,'');
 // Restore leading zeroes lost in numeric ISBN-10 fields; reject rounded scientific notation.
 return [...new Set([/^\d{1,10}$/.test(a)?a.padStart(10,'0'):a,b].map(validISBN).filter(Boolean))];
}
export function recoverCover(row,index,source){
 if(clean(row.coverUrl)||clean(row.cover))return {};
 const candidates=new Map();
 for(const t of [row.title,row.originalTitle])for(const a of authors(row)){
 if(!titleKey(t)||!authorKey(a))continue;
 for(const [id,r] of index.get(titleKey(t)+'|'+authorKey(a))||[]){
 const y=year(row.publishedDate),other=year(r.publishedDate);
 // For cover reuse across providers, require matching known publication years.
 if(!y||!other||Math.abs(y-other)>1)continue;
 candidates.set(id,r);
 }}
 if(candidates.size===1){const other=[...candidates.values()][0];return {coverUrl:other.coverUrl,coverEvidence:{source:'Open Library',workId:other.workId,kind:'matched-work-cover',availability:'unverified'}};}
 const isbns=sourceISBNs(row,source);if(isbns.length)return {coverUrl:'https://covers.openlibrary.org/b/isbn/'+isbns[0]+'-M.jpg?default=false',coverEvidence:{source:'Goodbooks-10k recovered edition ISBN; Open Library Covers API',kind:'isbn-reference',availability:'unverified'}};
 return {};
}
