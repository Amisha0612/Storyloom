import {createHash} from 'node:crypto';
import {authorKey} from './catalogue.mjs';
const hash=v=>createHash('sha256').update(v).digest('hex');
export const ATTRIBUTION={name:'Goodbooks-10k by Zygmunt Zając',url:'https://github.com/zygmuntz/goodbooks-10k',license:'CC BY-SA 4.0',licenseUrl:'https://creativecommons.org/licenses/by-sa/4.0/'};
const text=(v,max=300)=>typeof v==='string'?v.trim().slice(0,max):'';
const code=v=>String(v??'').trim().replace(/\.0$/,'').replace(/[\s-]/g,'').toUpperCase();
export function normalizeGoodbooks(d){
 const work=code(d.work_id),book=code(d.goodreads_book_id),title=text(d.title),originalTitle=text(d.original_title);
 if(!/^\d+$/.test(work)||!/^\d+$/.test(book)||!title)return null;
 const names=String(d.authors||'').split(/\s*,\s*/).map(v=>text(v)).filter(Boolean).slice(0,12);
 const credits=names.map(name=>({name,id:'grname:'+hash(authorKey(name)).slice(0,32)}));
 const ids=[...new Set([code(d.isbn),code(d.isbn13)].filter(x=>/^(?:\d{9}[\dX]|\d{13})$/.test(x)))];
 const row={workId:'grw:'+work,title,originalTitle:originalTitle||title,author:names.join(' & '),authors:names,authorIds:credits.map(x=>x.id),goodreadsId:book,editionIdentifiers:ids,source:'Goodbooks-10k',url:'https://www.goodreads.com/book/show/'+book,sourceDataset:ATTRIBUTION.url,sourceLicense:ATTRIBUTION.license,sourceAttribution:ATTRIBUTION.name};
 const year=Number(d.original_publication_year);if(Number.isInteger(year)&&year>0&&year<=2017)row.publishedDate=year;
 // Keep historical popularity as a ranking signal, not a current community rating.
 const popularity=Number(d.ratings_count);if(Number.isSafeInteger(popularity)&&popularity>0)row.cataloguePopularity=popularity;
 return {row,credits,ids:[...ids.map(v=>['isbn',v]),['goodreads_book',book],['goodreads_work',work]]};
}
export function parseCSV(s){const out=[];let row=[],v='',quoted=false;for(let i=0;i<s.length;i++){const c=s[i];if(c==='"'){if(quoted&&s[i+1]==='"'){v+='"';i++;}else quoted=!quoted;}else if(c===','&&!quoted){row.push(v);v='';}else if(c==='\n'&&!quoted){row.push(v.replace(/\r$/,''));out.push(row);row=[];v='';}else v+=c;}if(v||row.length){row.push(v);out.push(row);}const head=out.shift().map(x=>x.replace(/^\uFEFF/,''));return out.map(r=>Object.fromEntries(head.map((k,i)=>[k,r[i]||''])));}
