import {createHash} from 'node:crypto';
import {createRemoteClient} from './turso-db.mjs';
export const fold=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’']/g,' ').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
export const authorKey=v=>fold(v).replace(/ /g,'');
const hash=v=>createHash('sha256').update(v).digest('hex');
const txt=(v,n=300)=>typeof v==='string'?v.trim().slice(0,n):'';
const arr=x=>Array.isArray(x)?x:[];
const isbn=x=>String(x??'').replace(/[\s-]/g,'').toUpperCase();
const isbnOK=x=>/^(?:\d{9}[\dX]|\d{13})$/.test(x);
export const schema=[
 'CREATE TABLE IF NOT EXISTS catalogue_works (id TEXT PRIMARY KEY, title TEXT NOT NULL, title_key TEXT NOT NULL, author_text TEXT NOT NULL, data TEXT NOT NULL, updated_at INTEGER NOT NULL)',
 'CREATE INDEX IF NOT EXISTS catalogue_title_idx ON catalogue_works(title_key)',
 'CREATE TABLE IF NOT EXISTS catalogue_authors (id TEXT PRIMARY KEY, name TEXT NOT NULL, name_key TEXT NOT NULL)',
 'CREATE INDEX IF NOT EXISTS catalogue_author_name_idx ON catalogue_authors(name_key)',
 'CREATE TABLE IF NOT EXISTS catalogue_credits (author_id TEXT NOT NULL, work_id TEXT NOT NULL, PRIMARY KEY(author_id,work_id))',
 'CREATE INDEX IF NOT EXISTS catalogue_credit_work_idx ON catalogue_credits(work_id)',
 'CREATE TABLE IF NOT EXISTS catalogue_identifiers (kind TEXT NOT NULL, value TEXT NOT NULL, work_id TEXT NOT NULL, PRIMARY KEY(kind,value,work_id))',
 'CREATE TABLE IF NOT EXISTS catalogue_terms (term TEXT NOT NULL, work_id TEXT NOT NULL, PRIMARY KEY(term,work_id))',
 'CREATE TABLE IF NOT EXISTS catalogue_queries (id TEXT PRIMARY KEY, result TEXT NOT NULL, expires_at INTEGER NOT NULL)',
 'CREATE TABLE IF NOT EXISTS catalogue_budget (id INTEGER PRIMARY KEY CHECK(id=1), next_at INTEGER NOT NULL, day INTEGER NOT NULL, count INTEGER NOT NULL)',
 'INSERT OR IGNORE INTO catalogue_budget(id,next_at,day,count) VALUES(1,0,0,0)'
];
let shared,ready;
export async function catalogueDB(){if(!shared)shared=await createRemoteClient();if(!ready)ready=init(shared).catch(e=>{ready=null;throw e});await ready;return shared;}
export async function init(db){await db.batch(schema,'write');}
const stmt=(sql,args=[])=>({sql,args});
export function normalizeOL(d){
 const id=String(d?.key||'').match(/^(?:\/works\/)?(OL\d+W)$/)?.[1],title=txt(d?.title);
 if(!id||!title)return null;
 const names=arr(d.author_name).map(v=>txt(v)).filter(Boolean).slice(0,12),keys=arr(d.author_key);
 const credits=names.map((name,i)=>({name,id:/^OL\d+A$/.test(String(keys[i]||''))?'ol:'+keys[i]:'name:'+hash(authorKey(name)).slice(0,32)}));
 const isbns=[...new Set(arr(d.isbn).map(isbn).filter(isbnOK))].slice(0,30);
 const row={workId:'ol:'+id,title,author:names.join(' & '),authors:names,authorIds:credits.map(x=>x.id),source:'Open Library',url:'https://openlibrary.org/works/'+id};
 if(isbns.length)row.editionIdentifiers=isbns;
 if(Number.isInteger(d.cover_i)&&d.cover_i>0)row.coverUrl='https://covers.openlibrary.org/b/id/'+d.cover_i+'-M.jpg';
 if(Number.isInteger(d.first_publish_year)&&d.first_publish_year>0)row.publishedDate=d.first_publish_year;
 if(Number.isInteger(d.number_of_pages_median)&&d.number_of_pages_median>0)row.pages=d.number_of_pages_median;
 return {row,credits,ids:isbns.map(v=>['isbn',v])};
}
export function normalizeGutenberg(d){
 const id=String(d['Text#']||'').trim(),title=txt(d.Title);if(!/^\d+$/.test(id)||!title||d.Type!=='Text'||!String(d.Language||'').split(/[; ]+/).includes('en'))return null;
 const names=String(d.Authors||'').split(';').map(x=>x.replace(/\s*,\s*(?:\d{3,4}|-?\d{1,4}\?|active|fl\.).*$/i,'').trim()).filter(Boolean).map(x=>{const p=x.split(',').map(v=>v.trim());return p.length===2?p[1]+' '+p[0]:x;}).map(v=>txt(v)).slice(0,8);
 if(!names.length)return null;
 const credits=names.map(name=>({name,id:'pgname:'+hash(authorKey(name)).slice(0,32)}));
 return {row:{workId:'pg:'+id,title,author:names.join(' & '),authors:names,authorIds:credits.map(x=>x.id),source:'Project Gutenberg',url:'https://www.gutenberg.org/ebooks/'+id,coverUrl:'https://www.gutenberg.org/cache/epub/'+id+'/pg'+id+'.cover.medium.jpg'},credits,ids:[]};
}
function multi(table,cols,values,tail=''){return stmt('INSERT '+(tail?'':'OR IGNORE ')+'INTO '+table+'('+cols.join(',')+') VALUES '+values.map(v=>'('+v.map(()=>'?').join(',')+')').join(',')+' '+tail,values.flat());}
export async function storeWorks(db,records,now=Date.now()){
 const valid=records.filter(Boolean);
 for(let start=0;start<valid.length;start+=120){
 const chunk=valid.slice(start,start+120),w=[],a=new Map(),c=[],i=[],terms=[];
 for(const {row,credits,ids} of chunk){w.push([row.workId,row.title,fold(row.title),row.author,JSON.stringify(row),now]);
 for(const v of credits){a.set(v.id,[v.id,v.name,authorKey(v.name)]);c.push([v.id,row.workId]);}
 for(const [k,v] of ids)i.push([k,v,row.workId]);
 for(const token of new Set(fold([row.title,row.originalTitle,row.author].join(' ')).split(' ').filter(x=>x.length>1).slice(0,50)))terms.push([token,row.workId]);}
 const jobs=[multi('catalogue_works',['id','title','title_key','author_text','data','updated_at'],w,'ON CONFLICT(id) DO UPDATE SET title=excluded.title,title_key=excluded.title_key,author_text=excluded.author_text,data=excluded.data,updated_at=excluded.updated_at')];
 for(const [table,cols,values] of [['catalogue_authors',['id','name','name_key'],[...a.values()]],['catalogue_credits',['author_id','work_id'],c],['catalogue_identifiers',['kind','value','work_id'],i],['catalogue_terms',['term','work_id'],terms]])for(let j=0;j<values.length;j+=300)jobs.push(multi(table,cols,values.slice(j,j+300)));
 await db.batch(jobs,'write');
 }
 return valid.length;
}
export function querySpec(q,mode='all',page=0,authorId=''){
 const raw=txt(q,160),explicit=/^author:\s*/i.test(raw),value=raw.replace(/^author:\s*/i,''),norm=fold(value),code=isbn(value),p=Number(page);
 if(!norm||norm.length<2||norm.split(' ').length>12||!Number.isInteger(p)||p<0||p>30)throw Error('Invalid catalogue query');
 return {raw:value,norm,words:[...new Set(norm.split(' ').filter(x=>x.length>1))],mode:explicit||mode==='author'?'author':'all',isbn:isbnOK(code)?code:'',page:p,authorId:/^(?:ol:OL\d+A|(?:name|pgname|grname):[a-f0-9]{32})$/.test(authorId)?authorId:''};
}
export function rank(row,q){
 if(q.isbn)return arr(row.editionIdentifiers).includes(q.isbn)?300:0;
 const names=arr(row.authors).length?row.authors:[row.author],title=fold(row.title),author=fold(row.author),tokens=fold(title+' '+(row.originalTitle||'')+' '+author).split(' ');
 if(q.mode==='author')return q.authorId?arr(row.authorIds).includes(q.authorId)?200:0:names.some(x=>authorKey(x)===authorKey(q.raw))?200:0;
 if(!q.words.length||!q.words.every(w=>tokens.some(t=>t.startsWith(w))))return 0;
 if(title===q.norm||fold(row.originalTitle)===q.norm)return 250;
 if(names.some(x=>authorKey(x)===authorKey(q.raw)))return 220;
 if(title.startsWith(q.norm+' '))return 190;
 if((' '+title+' ').includes(' '+q.norm+' '))return 170;
 return q.words.every(w=>tokens.includes(w))?120:70;
}
export async function indexedSearch(db,q,limit=24){
 let sql,args;
 if(q.isbn){sql="SELECT w.data FROM catalogue_identifiers i JOIN catalogue_works w ON w.id=i.work_id WHERE i.kind='isbn' AND i.value=? LIMIT 100";args=[q.isbn];}
 else if(q.mode==='author'){sql='SELECT DISTINCT w.data FROM catalogue_authors a JOIN catalogue_credits c ON c.author_id=a.id JOIN catalogue_works w ON w.id=c.work_id WHERE '+(q.authorId?'a.id=?':'a.name_key=?')+' LIMIT 1200';args=[q.authorId||authorKey(q.raw)];}
 else{const first=q.words[0];if(!first)return {rows:[],more:false};const parts=q.words.slice(1).map(()=> ' AND EXISTS(SELECT 1 FROM catalogue_terms x WHERE x.work_id=t.work_id AND x.term>=? AND x.term<?)').join('');sql='SELECT DISTINCT w.data FROM catalogue_terms t JOIN catalogue_works w ON w.id=t.work_id WHERE t.term>=? AND t.term<?'+parts+' LIMIT 1000';args=q.words.flatMap(x=>[x,x+'\uffff']);}
 const rows=(await db.execute(stmt(sql,args))).rows.map(x=>{try{return JSON.parse(x.data)}catch{return null}}).filter(Boolean).map(row=>({row,score:rank(row,q)})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||(b.row.cataloguePopularity||0)-(a.row.cataloguePopularity||0)||a.row.title.localeCompare(b.row.title)||a.row.workId.localeCompare(b.row.workId)).map(x=>x.row);
 return {rows:rows.slice(q.page*limit,(q.page+1)*limit),more:rows.length>(q.page+1)*limit};
}
export async function reserve(db,now=Date.now()){
 const day=Math.floor(now/86400000);
 const res=await db.execute(stmt('UPDATE catalogue_budget SET next_at=?,day=?,count=CASE WHEN day=? THEN count+1 ELSE 1 END WHERE id=1 AND next_at<=? AND (day<>? OR count<240) RETURNING id',[now+1200,day,day,now,day]));
 return res.rows.length>0;
}
const queryHash=q=>hash(JSON.stringify([q.mode,q.norm,q.isbn,q.authorId,q.page]));
export async function searchCatalogue(db,q,{expand=true,fetcher=fetch,now=Date.now(),refresh=false}={}){
 const indexed=await indexedSearch(db,q);
 const key=queryHash(q),cached=refresh?null:(await db.execute(stmt('SELECT result FROM catalogue_queries WHERE id=? AND expires_at>?',[key,now]))).rows[0];
 if(cached){const old=JSON.parse(cached.result);const merged=new Map([...indexed.rows,...old.rows].map(b=>[b.workId,b]));return {...old,rows:[...merged.values()].sort((a,b)=>rank(b,q)-rank(a,q)||(b.cataloguePopularity||0)-(a.cataloguePopularity||0)||a.title.localeCompare(b.title)).slice(0,48),ok:true,cached:true,shared:true};}
 // Serve already-indexed results immediately for general searches; author mode fills incomplete bibliographies.
 if(!expand||(indexed.rows.length&&q.mode!=='author'&&q.page===0))return {...indexed,ok:true,shared:true,cached:true,more:indexed.more||(!q.isbn&&indexed.rows.length>0)};
 if(!await reserve(db,now))return {...indexed,ok:true,shared:true,limited:true,more:indexed.more};
 try{
  const p=new URLSearchParams({limit:'24',page:String(q.page+1),fields:'key,title,author_name,author_key,cover_i,first_publish_year,isbn,number_of_pages_median'});
  if(q.isbn)p.set('isbn',q.isbn);else if(q.authorId?.startsWith('ol:'))p.set('author_key',q.authorId.slice(3));else if(q.mode==='author')p.set('author',q.raw);else p.set('q',q.raw);
  const response=await fetcher('https://openlibrary.org/search.json?'+p,{signal:AbortSignal.timeout(6500),headers:{'User-Agent':'Storyloom/10.40 shared catalogue (storyloom-cloud.vercel.app)'}});
  if(!response.ok){if(response.status===429||response.status>=500)await db.execute(stmt('UPDATE catalogue_budget SET next_at=MAX(next_at,?) WHERE id=1',[now+(response.status===429?300000:15000)]));return {...indexed,ok:!!indexed.rows.length,shared:true,limited:true};}
  const data=await response.json(),records=arr(data.docs).map(normalizeOL).filter(Boolean);
  await storeWorks(db,records,now);
  const fresh=records.map(x=>x.row).filter(b=>rank(b,q)>0),map=new Map([...indexed.rows,...fresh].map(b=>[b.workId,b]));
  const rows=[...map.values()].sort((a,b)=>rank(b,q)-rank(a,q)||(b.cataloguePopularity||0)-(a.cataloguePopularity||0)||a.title.localeCompare(b.title)).slice(0,48);
  const result={rows,more:indexed.more||Number(data.numFound)>(q.page+1)*24,ok:true,shared:true};
  await db.execute(stmt('INSERT INTO catalogue_queries(id,result,expires_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET result=excluded.result,expires_at=excluded.expires_at',[key,JSON.stringify(result),now+(rows.length?7*86400000:300000)]));
  // Bounded query cache cleanup, no personal tables involved.
  await db.execute(stmt('DELETE FROM catalogue_queries WHERE expires_at<?',[now]));
  return result;
 }catch{return {...indexed,ok:!!indexed.rows.length,shared:true,limited:true};}
}
export async function catalogueCounts(db){const r=await db.execute('SELECT (SELECT count(*) FROM catalogue_works) works,(SELECT count(*) FROM catalogue_authors) authors,(SELECT count(*) FROM catalogue_identifiers) identifiers');return r.rows[0];}
