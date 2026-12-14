
/* Storyloom 10.18: multi-source book discovery */
(()=>{
 const $=id=>document.getElementById(id), state={seq:0,timer:0,controller:null,picked:null,googleKey:'',hardcoverToken:'',cache:new Map()};
 const known=[{title:'The Alpha’s Fated Choice',author:'Jaymin Snow',goodreadsId:'216861972',seriesName:'Alpha’s Fated Encounter Trilogy',number:1,source:'Goodreads • verified reference',url:'https://www.goodreads.com/book/show/216861972-the-alpha-s-fated-choice'}];
 const clean=v=>String(v??'').trim(), n=v=>clean(v).normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’'`]/g,'').replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim(), isbn=v=>clean(v).replace(/[^0-9Xx]/g,'').toUpperCase(), validISBN=v=>/^(?:\d{9}[\dX]|\d{13})$/.test(isbn(v))&&/^[\dXx\s-]+$/.test(clean(v)), idFrom=v=>{try{const u=new URL(clean(v));return u.protocol==='https:'&&['goodreads.com','www.goodreads.com'].includes(u.hostname)?u.pathname.match(/\/(?:en\/)?book\/show\/(\d+)(?:\b|[-.])/)?.[1]||'':''}catch{return ''}}, https=v=>{try{const u=new URL(v);return u.protocol==='https:'?u.href:''}catch{return ''}};
 const button=(s,fn)=>{const e=document.createElement('button');e.type='button';e.className='secondary';e.textContent=s;e.onclick=fn;return e};
 function link(s,url){const e=document.createElement('a');e.textContent=s;e.href=url;e.target='_blank';e.rel='noopener noreferrer';return e}
 function status(t){$('sl116Status').textContent=t}
 function cancel(){clearTimeout(state.timer);state.seq++;state.controller?.abort();state.controller=null;}
 const originalOpen=openAddBook, originalClose=closeAddBook;
 openAddBook=function(){cancel();state.picked=null;originalOpen();$('sl116GR').value='';$('sl116Meta').textContent='';updateLinks('');status('Search by title, author, ISBN or Goodreads book URL.');};
 closeAddBook=function(){cancel();state.picked=null;originalClose();};
 const oldCancel=sw830Cancel;sw830Cancel=function(){oldCancel();cancel()};
 function local(q,limit=35){const gr=idFrom(q), words=n(q).split(' ').filter(Boolean), search=x=>gr?String(x.goodreadsId||x.bookId||'')===gr:validISBN(q)?[x.isbn,x.isbn13].some(v=>sl57ISBNKeys(v).some(k=>sl57ISBNKeys(q).includes(k))):words.every(w=>n([x.title,x.author,x.seriesName].join(' ')).includes(w));let rows=[];if(!gr&&!validISBN(q)&&!words.length)return rows;for(const b of bookCatalog())if(search(b))rows.push({...b,source:'My library',inLibrary:true,goodreadsId:/^\d+$/.test(String(b.bookId))?String(b.bookId):b.goodreadsId});for(const s of BASE.series||[])for(const x of orderedKnown(s)){if(x.book)continue;const b={title:x.title,author:s.author,seriesName:s.name,number:x.number,source:'Storyloom catalogue',catalogueKey:sl115BookKey(s,x),upcoming:x.kind==='upcoming'};if(search(b))rows.push(b)}return [...rows,...known.filter(search)].slice(0,limit);}
 function providerRows(values,normalize){if(!Array.isArray(values))throw Error('Unrecognized catalogue response');const out=[];for(const value of values.slice(0,200)){try{if(!value||typeof value!=='object'||Array.isArray(value))continue;const b=normalize(value);if(typeof b.title!=='string'||!b.title.trim()||b.title.trim().length>300)continue;b.title=b.title.trim();b.author=typeof b.author==='string'?b.author.trim().slice(0,300):'';const pages=Number(b.pages);b.pages=Number.isSafeInteger(pages)&&pages>0&&pages<=1000000?pages:undefined;b.isbn13=validISBN(b.isbn13)?isbn(b.isbn13):undefined;b.coverUrl=https(b.coverUrl);for(const k of ['description','publisher','seriesName'])if(typeof b[k]!=='string')delete b[k];if(typeof b.description==='string')b.description=b.description.slice(0,50000);if(typeof b.publisher==='string')b.publisher=b.publisher.slice(0,1000);if(typeof b.seriesName==='string')b.seriesName=b.seriesName.slice(0,300);if(b.publishedDate!=null&&typeof b.publishedDate!=='string'&&typeof b.publishedDate!=='number')delete b.publishedDate;if(b.categories!=null)b.categories=Array.isArray(b.categories)?b.categories.filter(x=>typeof x==='string').map(x=>x.slice(0,300)).slice(0,50):undefined;for(const [k,max,integer] of [['averageRating',5,false],['ratingsCount',Number.MAX_SAFE_INTEGER,true]]){const v=Number(b[k]);b[k]=b[k]!=null&&Number.isFinite(v)&&v>=0&&v<=max&&(!integer||Number.isSafeInteger(v))?v:undefined}out.push(b)}catch{}}return out}
 function normalizeOL(x){const authors=sl61AuthorNames(x.author_name);return {title:x.title,author:authors.join(' & '),authors,pages:x.number_of_pages_median,isbn13:(x.isbn||[]).find(v=>String(v).length===13)||(x.isbn||[])[0],coverUrl:x.cover_i?'https://covers.openlibrary.org/b/id/'+x.cover_i+'-M.jpg':'',publishedDate:x.first_publish_year,source:'Open Library',url:/^\/works\/OL\d+W$/.test(x.key||'')?'https://openlibrary.org'+x.key:''}}
 function normalizeGB(x){const v=x.volumeInfo||{},authors=sl61AuthorNames(v.authors);return {title:v.title,author:authors.join(' & '),authors,pages:v.pageCount,isbn13:v.industryIdentifiers?.find(i=>i.type==='ISBN_13')?.identifier||v.industryIdentifiers?.find(i=>i.type==='ISBN_10')?.identifier,coverUrl:clean(v.imageLinks?.thumbnail).replace(/^http:/,'https:'),description:goodreadsText(v.description),publisher:v.publisher,publishedDate:v.publishedDate,categories:v.categories,averageRating:v.averageRating,ratingsCount:v.ratingsCount,source:'Google Books',url:https(v.infoLink)||'https://books.google.com/books?id='+encodeURIComponent(x.id||'')}}
 function normalizeHC(x){const v=x.document||x;const authors=v.author_names||v.authors||v.author||[];const names=sl61AuthorNames((Array.isArray(authors)?authors:[authors]).map(a=>typeof a==='string'?a:a?.name));return {title:v.title,author:names.join(' & '),authors:names,pages:v.pages||v.page_count,description:goodreadsText(v.description),coverUrl:v.image?.url||v.image_url||v.cached_image?.url,seriesName:typeof v.series==='string'?v.series:undefined,source:'Hardcover',url:v.slug?'https://hardcover.app/books/'+encodeURIComponent(v.slug):''}}
 function normalizeGR(x){const id=String(x.bookId||x.id||'');return {title:x.bookTitleBare||x.title||x.bookTitle,author:typeof x.author==='string'?x.author:x.author?.name||x.authorName,goodreadsId:/^\d+$/.test(id)?id:'',coverUrl:x.imageUrl||x.image_url,source:'Goodreads • unofficial lookup',url:/^\d+$/.test(id)?'https://www.goodreads.com/book/show/'+id:''}}
 function resultKey(x){const sourceUrl=String(x.url||'');const ol=sourceUrl.startsWith('https://openlibrary.org/works/')?sourceUrl.split('/')[4]:'';if(ol&&/^OL[0-9]+W$/.test(ol))return 'ol:'+ol;if(x.workId)return x.workId;const title=n(x.title),author=n(x.author);if(author&&title)return 'work:'+title+'|'+author;const gr=clean(x.goodreadsId),code=validISBN(x.isbn13)?isbn(x.isbn13):'',url=https(x.url);return gr?'gr:'+gr:code?'isbn:'+code:url?'url:'+url:null}
 function merge(rows,keyFor=resultKey){const map=new Map();let anonymous=0;for(const x of rows){if(!clean(x.title))continue;const k=keyFor(x)??'anonymous:'+(anonymous++);if(!map.has(k)){map.set(k,{...x,sources:[x.source],sourceLinks:https(x.url)?[{source:x.source,url:https(x.url)}]:[],ratingSource:x.averageRating||x.ratingsCount!=null?x.source:''});continue}const b=map.get(k);b.sources=[...new Set([...b.sources,x.source])];if(https(x.url)&&!b.sourceLinks.some(l=>l.url===https(x.url)))b.sourceLinks.push({source:x.source,url:https(x.url)});if((x.averageRating||x.ratingsCount!=null)&&(!b.ratingSource||(x.source.includes('Goodreads')&&!b.ratingSource.includes('Goodreads')))){b.averageRating=x.averageRating;b.ratingsCount=x.ratingsCount;b.ratingSource=x.source}for(const [key,v] of Object.entries(x))if(!b[key]&&v)b[key]=v;if(x.goodreadsId){b.goodreadsId=x.goodreadsId;b.goodreadsUrl=x.url}}return [...map.values()]}
 // Quick Find uses the same catalogue identity, source normalization and add form.
 window.sl47Local=q=>local(q,Infinity);
 function sl57OwnershipIndex(books){const ids=new Map(),codes=new Map(),works=new Map(),add=(m,k,b)=>{if(k&&!m.has(k))m.set(k,b)};for(const b of books){for(const id of [b.goodreadsId,b.bookId,...(b.alternateBookIds||[])])add(ids,clean(id),b);for(const code of [b.isbn,b.isbn13].flatMap(sl57ISBNKeys))add(codes,code,b);if(clean(b.author))add(works,workKey(b),b)}return {find(b){const id=clean(b.goodreadsId||b.bookId);if(id&&ids.has(id))return ids.get(id);for(const code of [b.isbn,b.isbn13].flatMap(sl57ISBNKeys))if(codes.has(code))return codes.get(code);return clean(b.author)?works.get(workKey(b)):undefined}}}
 window.sl47Own=function(b,books=bookCatalog()){return sl57OwnershipIndex(books).find(b)};
function slRelatedAuthorKeys(b){
 const fold=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 const names=[b?.author,...(Array.isArray(b?.authors)?b.authors:[])].filter(x=>typeof x==='string').flatMap(x=>[x,...x.split(/\s+&\s+|\s+and\s+/i)]);
 return [...new Set(names.map(fold).filter(Boolean))];
}
function slRelatedContext(books,ownership){
 const authors=new Set(books.flatMap(slRelatedAuthorKeys));
 return {matches:b=>slRelatedAuthorKeys(b).some(a=>authors.has(a))&&!ownership.find(b),authors};
}
function slRelatedStore(storage,{now=()=>Date.now(),ttl=30*86400000,cap=900}={}){
 const key='storyloom.relatedCatalogue.v1';
 let data={rows:[],attempts:{},day:'',daily:0};
 try{const raw=JSON.parse(storage.getItem(key)||'null');if(raw&&Array.isArray(raw.rows))data={rows:raw.rows.slice(0,cap),attempts:raw.attempts&&typeof raw.attempts==='object'?raw.attempts:{},day:String(raw.day||''),daily:Math.max(0,Number(raw.daily)||0)};}catch{}
 const text=(v,n)=>typeof v==='string'?v.slice(0,n):'';
 const url=v=>typeof v==='string'&&/^https:\/\//i.test(v)?v.slice(0,1000):'';
 const slim=b=>({title:text(b.title,300),author:text(b.author,300),authors:Array.isArray(b.authors)?b.authors.filter(x=>typeof x==='string').slice(0,12).map(x=>x.slice(0,300)):undefined,isbn13:text(b.isbn13,20),goodreadsId:text(String(b.goodreadsId||''),30),seriesName:text(b.seriesName,300),number:Number.isFinite(b.number)?b.number:undefined,publishedDate:typeof b.publishedDate==='number'?b.publishedDate:text(b.publishedDate,50),pages:Number.isSafeInteger(b.pages)?b.pages:undefined,description:text(b.description,12000),publisher:text(b.publisher,300),categories:Array.isArray(b.categories)?b.categories.slice(0,10):undefined,averageRating:Number.isFinite(b.averageRating)?b.averageRating:undefined,ratingsCount:Number.isFinite(b.ratingsCount)?b.ratingsCount:undefined,coverUrl:url(b.coverUrl),url:url(b.url),source:text(b.source,120)||'Public book catalogue',upcoming:b.upcoming===true});
 const identity=b=>{const norm=x=>String(x||'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();return norm(b.title)+'|'+norm(b.author);};
 const clean=()=>{data.rows=data.rows.filter(x=>x&&Number.isFinite(x.at)&&now()-x.at>=0&&now()-x.at<ttl&&x.book?.title&&x.book?.author).slice(0,cap);};
 const save=()=>{try{storage.setItem(key,JSON.stringify(data));}catch{}};
 function rows(matches){clean();return data.rows.map(x=>x.book).filter(matches);}
 function remember(items,matches){clean();const m=new Map(data.rows.map(x=>[identity(x.book),x]));let changed=false;for(const item of items||[]){if(!item||!matches(item))continue;const b=slim(item);if(!b.title||!b.author)continue;const k=identity(b),old=m.get(k);m.set(k,{book:{...old?.book,...Object.fromEntries(Object.entries(b).filter(([,v])=>v!==''&&v!==undefined))},at:now()});changed=true;}if(changed){data.rows=[...m.values()].sort((a,b)=>b.at-a.at).slice(0,cap);save();}return changed;}
 function claim(author){const day=new Date(now()).toISOString().slice(0,10);if(data.day!==day){data.day=day;data.daily=0;}if(data.daily>=2||now()-(Number(data.attempts[author])||0)<7*86400000&&Object.hasOwn(data.attempts,author))return false;data.daily++;data.attempts[author]=now();data.attempts=Object.fromEntries(Object.entries(data.attempts).filter(([,v])=>now()-Number(v)<30*86400000).slice(-300));save();return true;}
 return {rows,remember,claim};
}

 const slRelatedCache=slRelatedStore(swStorage);
 let slRelatedForeground=0,slRelatedWarmAttempts=0,slRelatedWarmStopped=false;
 const slRelatedRemember=items=>{try{const books=bookCatalog(),ctx=slRelatedContext(books,sl57OwnershipIndex(books));if(slRelatedCache.remember(items,ctx.matches))window.slInlineInvalidateLibrary?.();}catch{}};
 function slRelatedKnown(books,ctx){
  const rows=[],data=typeof sl1013Data==='object'?sl1013Data:{};
  for(const x of [...(data.standalones||[]),...(data.links||[]),...(data.unresolved||[])]){
   if(!x?.title||!x?.author)continue;
   const b={title:x.title,author:x.author,goodreadsId:String(x.id||''),source:'Storyloom catalogue',url:typeof x.sourceUrl==='string'&&x.sourceUrl.startsWith('https://')?x.sourceUrl:''};
   if(ctx.matches(b))rows.push(b);
  }
  return [...rows,...slRelatedCache.rows(ctx.matches)];
 }
 function slRelatedWarm(){
  if(slRelatedWarmStopped||slRelatedWarmAttempts>=2||swProfile.demo)return;
  if(document.hidden||navigator.onLine===false||navigator.connection?.saveData||slRelatedForeground||document.activeElement?.matches('input,textarea,[contenteditable=true]')){setTimeout(slRelatedWarm,45000);return;}
  const books=bookCatalog(),ctx=slRelatedContext(books,sl57OwnershipIndex(books)),counts=new Map();
  for(const b of books){const author=String(b.author||'').trim();if(!author||author.length>100||author.includes(' & '))continue;const k=slRelatedAuthorKeys({author})[0];if(!k)continue;const row=counts.get(k)||{author,n:0};row.n++;counts.set(k,row);}
  const next=[...counts.entries()].sort((a,b)=>b[1].n-a[1].n).find(([k])=>slRelatedCache.claim(k));
  if(!next){slRelatedWarmStopped=true;return;}
  slRelatedWarmAttempts++;
  const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),6500);
  const p=new URLSearchParams({author:next[1].author,limit:'25',fields:'key,title,author_name,cover_i,first_publish_year'});
  req('https://openlibrary.org/search.json?'+p,ctl.signal).then(d=>slRelatedRemember(providerRows(d.docs??[],normalizeOL))).catch(()=>{slRelatedWarmStopped=true;}).finally(()=>{clearTimeout(timeout);if(!slRelatedWarmStopped&&slRelatedWarmAttempts<2)setTimeout(slRelatedWarm,60000);});
 }
 // Bounded, idle-only warming. No bulk scan, no Google Books requests here.
 setTimeout(slRelatedWarm,45000);

 window.sl47OwnershipIndex=sl57OwnershipIndex;window.sl47IndexCatalogue=(books=bookCatalog())=>{const rows=[],ctx=slRelatedContext(books,sl57OwnershipIndex(books));for(const s of BASE.series||[])for(const x of orderedKnown(s)){if(x.book)continue;rows.push({title:x.title,author:s.author,seriesName:s.name,number:x.number,source:'Storyloom catalogue',catalogueKey:sl115BookKey(s,x),upcoming:x.kind==='upcoming'});}return [...rows,...known,...slRelatedKnown(books,ctx)];};
 function slDedupeWorkRows(rows,keyOfOwned){
 const clean=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 const valid=v=>v!==undefined&&v!==null&&(typeof v!=='string'||!!v.trim()&&!/^(unknown|not supplied|n\/a|author not supplied|unknown author|not available)$/i.test(v.trim()))&&(!Array.isArray(v)||v.length>0);
 const uniq=(xs,fn=x=>JSON.stringify(x))=>{const seen=new Set();return xs.filter(x=>{if(!valid(x))return false;const k=fn(x);if(seen.has(k))return false;seen.add(k);return true;});};
 const title=b=>clean(String(b.title||'').replace(/\s*\([^()]+,\s*#\s*\d+(?:\.\d+)?\)\s*$/i,''));
 const authors=b=>{const names=Array.isArray(b.authors)&&b.authors.filter(valid).length?b.authors.filter(valid):String(b.author||'').split(/\s*;\s*|\s+&\s+|\s+and\s+/i).filter(valid);return uniq(names.map(clean).filter(Boolean)).sort().join('|');};
 const slot=b=>{const m=String(b.title||'').match(/\(([^()]+),\s*#\s*(\d+(?:\.\d+)?)\)\s*$/i),s=clean(b.seriesName||m?.[1]),n=b.number??m?.[2];return {s,n:n!=null&&n!==''&&Number.isFinite(Number(n))?Number(n):null};};
 const compatible=(a,b)=>{const x=slot(a),y=slot(b);return !(x.s&&y.s&&x.s!==y.s)&&!(x.n!==null&&y.n!==null&&x.n!==y.n);};
 const owned=b=>b.owned?String(keyOfOwned(b.owned)||''):'';
 const rank=b=>b.owned?4:b.catalogueKey?3:/storyloom catalogue/i.test(b.source||'')?2:1;
 function combine(a,b){const [p,q]=rank(a)>=rank(b)?[a,b]:[b,a],o={...p};for(const [k,v] of Object.entries(q))if(!valid(o[k])&&valid(v)&&!['__proto__','constructor','prototype'].includes(k))o[k]=v;
 for(const k of ['authors','authorIds','categories','editionIdentifiers','sources','sourceLinks','moods','tropes','genres','workAliases']){const v=uniq([...(Array.isArray(p[k])?p[k]:[]),...(Array.isArray(q[k])?q[k]:[])]);if(v.length)o[k]=v;}
 o.sources=uniq([...(o.sources||[]),p.source,q.source],clean);
 o.sourceLinks=uniq([...(o.sourceLinks||[]),...[p,q].filter(v=>valid(v.url)).map(v=>({source:v.source||'Catalogue',url:v.url}))],v=>v.url||JSON.stringify(v));
 o.workAliases=uniq([...(o.workAliases||[]),...[p,q].map(v=>({workId:v.workId||'',goodreadsId:v.goodreadsId||'',isbn:v.isbn13||v.isbn||'',url:v.url||'',catalogueKey:v.catalogueKey||''})).filter(v=>Object.values(v).some(Boolean))]);return o;}
 const groups=new Map(),out=[];for(const row of rows||[]){if(!row||typeof row!=='object')continue;const a=authors(row),n=title(row),key=a&&n?a+'\u0000'+n:'';if(!key){out.push(row);continue;}const indices=groups.get(key)||[],matches=indices.filter(i=>compatible(out[i],row)&&!(owned(out[i])&&owned(row)&&owned(out[i])!==owned(row)));if(matches.length===1){out[matches[0]]=combine(out[matches[0]],row);continue;}indices.push(out.length);groups.set(key,indices);out.push(row);}return out;
}

window.slDedupeWorkRows=slDedupeWorkRows;
window.sl47Merge=function(rows,books=bookCatalog(),index=sl57OwnershipIndex(books)){return slDedupeWorkRows(merge(rows.map(b=>{const own=index.find(b);return own?{...b,...own,source:b.source||'My library',inLibrary:true}:b}),b=>{const own=index.find(b);return own?'owned:'+bookKey(own):resultKey(b)}).map(b=>({...b,owned:index.find(b)})),bookKey)};
function slFastCatalogueBroker(fetchProvider,{delay=1800,timeout=6500,ttl=900000,now=()=>Date.now()}={}){
 const cache=new Map(),pending=new Map(),blockedUntil=new Map();
 const keyOf=q=>String(q).trim().replace(/\s+/g,' ').toLowerCase();
 function run(q,match){
  const key=keyOf(q),hit=cache.get(key);
  if(hit&&hit.until>now())return Promise.resolve({...hit.value,cached:true});
  if(pending.has(key))return pending.get(key);
  const promise=new Promise(resolve=>{
   let done=false,timer=null,primaryFinished=false,fallbackFinished=false,primaryOk=false,fallbackOk=false,startedFallback=false;
   const controllers=new Set();
   const finish=value=>{if(done)return;done=true;clearTimeout(timer);for(const ctl of controllers)ctl.abort();if(value.ok){cache.delete(key);cache.set(key,{until:now()+(value.rows.length?ttl:60000),value});while(cache.size>60)cache.delete(cache.keys().next().value);}resolve(value);};
   const maybeFinish=()=>{if(primaryFinished&&fallbackFinished)finish({rows:[],ok:primaryOk||fallbackOk});};
   const launch=async name=>{
    if((blockedUntil.get(name)||0)>now())return {rows:[],ok:false};
    const ctl=new AbortController();controllers.add(ctl);
    let clock;try{
     const result=await Promise.race([fetchProvider(name,q,ctl.signal),new Promise((_,reject)=>{clock=setTimeout(()=>{ctl.abort();reject(new Error('Timeout'));},timeout);})]);
     const rows=Array.isArray(result)?result.filter(match):[];
     return {rows,ok:true};
    }catch(e){const status=Number(e.status||String(e.message||'').match(/HTTP (\d+)/)?.[1]);if(status===429)blockedUntil.set(name,now()+300000);else if(status>=500)blockedUntil.set(name,now()+15000);return {rows:[],ok:false};}
    finally{clearTimeout(clock);controllers.delete(ctl);}
   };
   const fallback=()=>{if(done||startedFallback)return;startedFallback=true;launch('Google Books').then(x=>{fallbackFinished=true;fallbackOk=x.ok;if(x.rows.length)finish({...x,source:'Google Books'});else maybeFinish();});};
   timer=setTimeout(fallback,delay);
   launch('Open Library').then(x=>{primaryFinished=true;primaryOk=x.ok;if(x.rows.length)finish({...x,source:'Open Library'});else{fallback();maybeFinish();}});
  });
  pending.set(key,promise);promise.finally(()=>pending.delete(key));return promise;
 }
 return {run};
}
 const slQuickCatalogue=slFastCatalogueBroker(async(name,q,signal)=>{
  if(name==='Open Library'){
   const p=new URLSearchParams({limit:'15',fields:'key,title,author_name,cover_i,first_publish_year'+(validISBN(q)?',isbn':'')});
   p.set(validISBN(q)?'isbn':'q',validISBN(q)?isbn(q):q);
   const d=await req('https://openlibrary.org/search.json?'+p,signal);return providerRows(d.docs??[],normalizeOL);
  }
  const g=new URLSearchParams({q:validISBN(q)?'isbn:'+isbn(q):q,maxResults:'15',printType:'books'});
  if(state.googleKey)g.set('key',state.googleKey);
  const d=await req('https://www.googleapis.com/books/v1/volumes?'+g,signal);return providerRows(d.items??[],normalizeGB);
 });
 window.sl47QuickOnline=async(q,match)=>{slRelatedForeground++;try{const result=await slQuickCatalogue.run(q,match);if(result.ok&&!result.cached)slRelatedRemember(result.rows);return result;}finally{slRelatedForeground--;}};
 window.sl47Online=async function(q,signal,authorMode=false,page=0,cursors=null){
 const count=authorMode?40:30, cap=20;const providers=['Open Library','Google Books'];
 const initial=name=>{const prior=authorMode&&cursors?.[name];return prior&&Number.isSafeInteger(prior.next)&&prior.next>=0?{next:Math.min(cap,prior.next),done:!!prior.done,last:typeof prior.last==='string'?prior.last:''}:{next:authorMode?Math.max(0,Math.min(cap,Number.isSafeInteger(page)?page:0)):0,done:false,last:''}};
 const states=Object.fromEntries(providers.map(name=>[name,initial(name)]));
 const jobs=providers.map(async name=>{const stateFor=states[name],index=stateFor.next;if(authorMode&&(stateFor.done||index>=cap)){stateFor.done=true;return {name,rows:[],ok:true,skipped:true}}
 try{let d,raw,total,rows;if(name==='Open Library'){const p=new URLSearchParams({limit:String(count),fields:'key,title,author_name,cover_i,isbn,number_of_pages_median,first_publish_year'});p.set(authorMode?'author':validISBN(q)?'isbn':'q',!authorMode&&validISBN(q)?isbn(q):q);if(authorMode)p.set('page',String(index+1));d=await req('https://openlibrary.org/search.json?'+p,signal);raw=d.docs??[];total=d.numFound;rows=providerRows(raw,normalizeOL)}else{const g=new URLSearchParams({q:authorMode?'inauthor:'+q:validISBN(q)?'isbn:'+isbn(q):q,maxResults:String(count),printType:'books'});if(authorMode)g.set('startIndex',String(index*count));if(state.googleKey)g.set('key',state.googleKey);d=await req('https://www.googleapis.com/books/v1/volumes?'+g,signal);raw=d.items??[];total=d.totalItems;rows=providerRows(raw,normalizeGB)}
 if(authorMode){const signature=JSON.stringify(rows.map(x=>[x.title,x.author,x.url,x.isbn13]));const repeated=index>0&&stateFor.last===signature;stateFor.next=index+1;stateFor.last=signature;stateFor.done=repeated||raw.length===0||stateFor.next>=cap||(Number.isSafeInteger(total)&&total>=0?stateFor.next*count>=total:raw.length<count);if(repeated)rows=[]}
 return {name,rows,ok:true};}catch{return {name,rows:[],ok:false}}});
 const results=await Promise.all(jobs);const allRows=results.flatMap(r=>r.rows);slRelatedRemember(allRows);return {rows:allRows,status:results.map(r=>r.name+': '+(r.skipped?'finished':r.ok?r.rows.length+' found':'unavailable')).join(' · '),ok:results.some(r=>r.ok&&!r.skipped),more:authorMode&&Object.values(states).some(v=>!v.done&&v.next<cap),cursors:authorMode?states:null};
 };
function slCatalogueText(v){return typeof v==='string'&&v.trim()&&!/^(?:unknown|n\/a|not available|not supplied|undefined|null|author not supplied|author not listed|unknown author|unknown publisher)$/i.test(v.trim())?v.trim():'';}
function slCatalogueAuthorKey(v){return String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');}
function slCatalogueAuthorMatches(b,author){const key=slCatalogueAuthorKey(author);return !!key&&[b.author,...(Array.isArray(b.authors)?b.authors:[])].filter(x=>typeof x==='string').flatMap(x=>[x,...x.split(/\s*;\s*|\s+&\s+|\s+and\s+/i)]).some(x=>slCatalogueAuthorKey(x)===key);}
function slPersistentCatalogue(storage,{now=()=>Date.now(),ttl=7*86400000,cap=80}={}){
 const storageKey='storyloom.catalogueSearch.v5';let entries={};try{const d=JSON.parse(storage.getItem(storageKey)||'{}');if(d&&typeof d==='object'&&!Array.isArray(d))entries=d;}catch{}
 const key=(q,author=false,page=0)=>JSON.stringify([String(q).trim().normalize('NFKC').toLowerCase().replace(/\s+/g,' '),!!author,page]);
 const safeURL=v=>typeof v==='string'&&/^https:\/\/[^/\s]+/i.test(v)?v.slice(0,1500):'';
 const row=b=>{const x={};for(const k of ['title','originalTitle','author','workId','sourceDataset','sourceLicense','sourceAttribution','isbn13','isbn','goodreadsId','seriesName','catalogueKey','publisher','source','ratingSource','publishedDate']){const v=slCatalogueText(b[k]);if(v)x[k]=v.slice(0,300);}for(const k of ['coverUrl','url']){const v=safeURL(b[k]);if(v)x[k]=v;}for(const k of ['pages','pageCount','number','averageRating','ratingsCount','publishedDate'])if(typeof b[k]==='number'&&Number.isFinite(b[k])&&b[k]>0)x[k]=b[k];for(const k of ['authors','authorIds','editionIdentifiers','categories','sources','genres','subjects','moods','tropes'])if(Array.isArray(b[k]))x[k]=b[k].map(slCatalogueText).filter(Boolean).slice(0,20);if(slCatalogueText(b.description))x.description=b.description.slice(0,12000);if(b.classification?.version===1){const c=b.classification;x.classification={version:1};for(const k of ['genres','subjects','moods','tropes'])x.classification[k]=(Array.isArray(c[k])?c[k]:[]).map(slCatalogueText).filter(Boolean).slice(0,40);if(c.source?.license==='CC BY-SA 4.0')x.classification.source={name:'Goodbooks-10k community tags',url:'https://github.com/zygmuntz/goodbooks-10k',license:'CC BY-SA 4.0',licenseURL:'https://creativecommons.org/licenses/by-sa/4.0/'};}if(b.upcoming===true)x.upcoming=true;return x;};
 const save=()=>{try{storage.setItem(storageKey,JSON.stringify(entries));}catch{}};
 const prune=()=>{entries=Object.fromEntries(Object.entries(entries).filter(([,v])=>v&&Number.isFinite(v.at)&&now()-v.at>=0&&now()-v.at<ttl&&Array.isArray(v.value?.rows)).sort((a,b)=>b[1].at-a[1].at).slice(0,cap));};
 function get(q,author=false,page=0,maxAge=ttl){prune();const e=entries[key(q,author,page)];return e&&now()-e.at<maxAge?{...e.value,cached:true}:null;}
 function put(q,author,page,result){if(!result?.ok||!Array.isArray(result.rows)||!result.rows.length)return;const rows=result.rows.slice(0,60).map(row).filter(b=>b.title);if(!rows.length)return;entries[key(q,author,page)]={at:now(),value:{rows,ok:true,more:!!result.more,cursors:result.cursors||null,authorPageComplete:result.authorPageComplete,status:''}};prune();let json=JSON.stringify(entries);while(json.length>950000&&Object.keys(entries).length>1){delete entries[Object.keys(entries).at(-1)];json=JSON.stringify(entries);}save();}
 function improve(b){const identity=x=>x.url&&x.url===b.url||x.isbn13&&x.isbn13===b.isbn13||x.title&&b.title&&slCatalogueAuthorKey(x.title)===slCatalogueAuthorKey(b.title)&&x.author&&b.author&&slCatalogueAuthorMatches(x,b.author);let changed=false;for(const e of Object.values(entries))for(let i=0;i<(e.value?.rows||[]).length;i++){const x=e.value.rows[i];if(identity(x)){e.value.rows[i]={...x,...row(b)};changed=true;}}if(changed)save();}
 return {get,put,improve};
}

 const slPersistedSearch=slPersistentCatalogue(swStorage);
 const slQueryPending=new Map();
 window.slCatalogueText=slCatalogueText;window.slCatalogueAuthorMatches=slCatalogueAuthorMatches;
 function authorPageReady(value,page){
 if(!value?.ok||!value.rows?.length||value.authorPageComplete===false)return false;
 return ['Open Library','Google Books'].every(name=>{const cursor=value.cursors?.[name];return cursor&&(cursor.done===true||Number.isSafeInteger(cursor.next)&&cursor.next>=page+1)});
}
function slFreshCatalogue(q,author,page){const cached=slPersistedSearch.get(q,author,page,author?86400000:undefined);return author&&navigator.onLine&&!authorPageReady(cached,page)?null:cached;}
window.slCatalogueCached=(q,author=false,page=0)=>navigator.onLine?slFreshCatalogue(q,author,page):slPersistedSearch.get(q,author,page);
 window.slCatalogueSearch=async(q,signal,author=false,page=0,cursors=null,refresh=false)=>{
  if(!navigator.onLine){const cached=slPersistedSearch.get(q,author,page);return cached||{rows:[],ok:false,more:false};}
  const cached=refresh?null:slFreshCatalogue(q,author,page);if(cached?.rows?.length)return cached;
  const k=JSON.stringify([String(q).trim().toLowerCase(),author,page,cursors,refresh]);if(slQueryPending.has(k))return slQueryPending.get(k);
  const job=(async()=>{let result=null;try{const p=new URLSearchParams({q,mode:author?'author':'all',page:String(page),view:'list'});if(refresh)p.set('refresh','1');const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8500);try{const response=await fetch('/api/catalogue?'+p,{signal:ctl.signal,credentials:'omit',cache:refresh?'no-store':'default'});if(response.ok){const data=await response.json();if(Array.isArray(data.rows)&&data.shared)result=data;}}finally{clearTimeout(timer);}}catch{}if(!result||!result.rows?.length||author){let extra=null;try{extra=author?await window.sl47Online(q,signal,true,page,cursors):await window.sl47QuickOnline(q,b=>window.slInlineMatches?.(b,q)??true)}catch{}if(!result)result=extra||{rows:[],ok:false,more:false};else if(extra?.rows?.length){const rows=[...result.rows,...extra.rows],seen=new Set();result={...result,rows:rows.filter(b=>{const k=workNormTitle(b.title)+'|'+workNormAuthor(b.author);if(seen.has(k))return false;seen.add(k);return true}),more:!!(result.more||extra.more),cursors:extra.cursors||result.cursors};}if(author){if(extra?.cursors)result.cursors=extra.cursors;result.authorPageComplete=!!extra&&!!extra.cursors&&!/unavailable/i.test(extra.status||'')&&authorPageReady({...result,authorPageComplete:true},page);}}
    if(author)result.rows=(result.rows||[]).filter(b=>slCatalogueAuthorMatches(b,q));
    if(result.ok&&result.rows?.length)slPersistedSearch.put(q,author,page,result);
    return result;})();
  slQueryPending.set(k,job);try{return await job;}finally{slQueryPending.delete(k);}
 };
 const slExternalDetailMemo=new Map();
 window.slExternalDetails=async(b,force=false)=>{
  const key='storyloom.externalBookDetails.v1',identity=b.url||b.isbn13||[b.title,b.author].join('|'),profile=swProfile.id;
  let saved={};try{saved=JSON.parse(swStorage.getItem(key)||'{}')||{};}catch{}
  const prior=saved[identity];if(!force&&sl26Synopsis(prior?.info?.description)&&Date.now()-prior.at<7*86400000)return prior.info;
  if(!navigator.onLine)return prior?.info||null;
  if(slExternalDetailMemo.has(identity))return slExternalDetailMemo.get(identity);
  const task=(async()=>{let info=await sl26SharedSynopsis(b,force)||{},book={...b};const workPath=(()=>{try{const u=new URL(b.url);return u.origin==='https://openlibrary.org'&&/^\/works\/OL\d+W$/.test(u.pathname)?u.pathname:'';}catch{return '';}})();
    if(workPath){try{const w=await(await detailFetch('https://openlibrary.org'+workPath+'.json')).json();if(sw844DetailTitle(w.title)===sw844DetailTitle(b.title)){
      const desc=goodreadsText(typeof w.description==='string'?w.description:w.description?.value);
      if(desc)info.description=desc;
      if(Array.isArray(w.subjects))info.categories=w.subjects.filter(x=>typeof x==='string').slice(0,8);
      if(w.first_publish_date)info.publishedDate=w.first_publish_date;
      if(!slCatalogueText(book.author)){const refs=(w.authors||[]).map(x=>x.author?.key||x.key).filter(x=>/^\/authors\/OL\d+A$/.test(x||'')).slice(0,3);const authors=await Promise.all(refs.map(async x=>{try{const a=await(await detailFetch('https://openlibrary.org'+x+'.json')).json();return slCatalogueText(a.name);}catch{return '';}}));if(authors.filter(Boolean).length){book.author=authors.filter(Boolean).join(' & ');book.authors=authors.filter(Boolean);info.author=book.author;info.authors=book.authors;}}
      info.source='Open Library';
    }}catch{}}
    if(slCatalogueText(book.author)&&!sl26Synopsis(info.description)&&!sl26Synopsis(b.description)){try{const extra=await fetchGoogleBooksDetails(book);if(extra){info={...extra,...info,description:info.description||extra.description,source:info.source?'Open Library + Google Books':'Google Books'};}}catch{}}
    if(slCatalogueText(book.author)&&!info.description&&!b.description&&/^\d+$/.test(String(book.goodreadsId||''))){try{const gr=await fetchGoodreadsDetails(book);if(gr)info={...gr,...info,description:gr.description||info.description,source:'Goodreads'};}catch{}}
    if(!sl26Synopsis(info.description)&&!sl26Synopsis(b.description)){const extra=await sl26OpenLibrarySynopsis(book);if(extra)info={...info,...extra};}if(!sl26Synopsis(info.description)&&sl26Synopsis(prior?.info?.description))info={...info,description:prior.info.description};if(swProfile.id!==profile)return null;
    const enriched={...b,...Object.fromEntries(Object.entries(info).filter(([,v])=>v!==undefined&&v!==null&&v!=='')),author:info.author||book.author,title:b.title,pages:info.pageCount||b.pages};
    if(Object.keys(info).length){try{const live=JSON.parse(swStorage.getItem(key)||'{}')||{};live[identity]={at:Date.now(),info};const bounded=Object.fromEntries(Object.entries(live).filter(([,v])=>v&&Date.now()-v.at<30*86400000).sort((a,b)=>b[1].at-a[1].at).slice(0,100));swStorage.setItem(key,JSON.stringify(bounded));}catch{}slPersistedSearch.improve(enriched);slRelatedRemember([enriched]);}
    return Object.keys(info).length?info:prior?.info||null;
  })();slExternalDetailMemo.set(identity,task);try{return await task;}finally{slExternalDetailMemo.delete(identity);}
 };

 window.sl47Pick=function(b){const own=sl47Own(b);if(own){openBookDetails(safeEncode(bookKey(own)));return}openAddBook();pick({...b,inLibrary:false});};
 function renderRows(rows,q){const r=$('sw8results');r.replaceChildren();for(const b of merge(rows).slice(0,45)){const e=button('',()=>pick(b));e.classList.add('sl116-result');const t=document.createElement('strong');t.textContent=b.title;const meta=document.createElement('small');meta.textContent=[b.author||'Author not supplied',b.seriesName,b.upcoming?'Upcoming':'',b.sources.join(' + ')].filter(Boolean).join(' · ');if(https(b.coverUrl)){const im=document.createElement('img');im.src=https(b.coverUrl);im.loading='lazy';im.referrerPolicy='no-referrer';im.alt='';im.onerror=()=>im.remove();e.append(im)}const wrap=document.createElement('span');wrap.append(t,meta);e.append(wrap);r.append(e)}if(!r.children.length&&q){const p=document.createElement('p');p.className='muted';p.textContent='No matches yet. Try another source, paste a Goodreads link, or enter details manually.';r.append(p)}}
 function pick(b){cancel();if(b.inLibrary){status('Already in your library. Open its existing tracker rather than adding a duplicate.');$('sw8results').replaceChildren(button('Open existing book',()=>{closeAddBook();openTracker(safeEncode(bookKey(b)))}));return}state.picked=b;for(const [id,v] of Object.entries({newBookTitle:b.title,newBookAuthor:b.author,newBookPages:b.pages,sw8isbn:b.isbn13,sw8series:b.seriesName,sw8number:b.number,sl116GR:b.goodreadsId?'https://www.goodreads.com/book/show/'+b.goodreadsId:''}))$(id).value=v??'';$('sw8results').replaceChildren();$('sl116Meta').textContent='Selected from '+(b.sources||[b.source]).join(' + ')+(b.url?' · source link available after saving':'');status('Review or edit the details, choose your shelf, then add the book.');}
 function updateLinks(q){const r=$('sl116Links');r.replaceChildren();if(!q)return;const gr=idFrom(q);r.append(link('Goodreads ↗',gr?'https://www.goodreads.com/book/show/'+gr:'https://www.goodreads.com/search?q='+encodeURIComponent(q)),link('Hardcover ↗','https://hardcover.app/search?q='+encodeURIComponent(q)),link('Google Books ↗','https://books.google.com/books?q='+encodeURIComponent(q)),link('Open Library ↗','https://openlibrary.org/search?q='+encodeURIComponent(q)));}
 async function req(url,signal,opts={}){const r=await fetch(url,{...opts,signal,credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
 async function grLookup(q,signal){const proxy='https://proxy.cors.dev/',id=idFrom(q);if(!id){const a=await req(proxy+'https://www.goodreads.com/book/auto_complete?format=json&q='+encodeURIComponent(q),signal);if(!Array.isArray(a))throw Error('Unrecognized response');return providerRows(a,normalizeGR)}const r=await fetch(proxy+'https://www.goodreads.com/book/show/'+id,{signal,credentials:'omit'});if(!r.ok)throw Error('HTTP '+r.status);const doc=new DOMParser().parseFromString(await r.text(),'text/html');for(const el of doc.querySelectorAll('script[type="application/ld+json"]')){try{const j=JSON.parse(el.textContent);const vals=Array.isArray(j)?j:j['@graph']||[j];const b=vals.find(x=>[x['@type']].flat().includes('Book'));if(b?.name){const a=[b.author].flat()[0];return [{title:b.name,author:typeof a==='string'?a:a?.name,goodreadsId:id,pages:b.numberOfPages,description:goodreadsText(b.description),coverUrl:typeof b.image==='string'?b.image:b.image?.url,averageRating:Number(b.aggregateRating?.ratingValue)||0,ratingsCount:b.aggregateRating?.ratingCount,source:'Goodreads • unofficial lookup',url:'https://www.goodreads.com/book/show/'+id}]}}catch{}}throw Error('Book metadata not available')}
 async function search(q,remote){cancel();const seq=state.seq;const base=local(q);renderRows(base,q);updateLinks(q);if(!remote){status(base.length?'Local matches shown. Search online for more.':'Search online or use an external source.');return}const gr=idFrom(q),jobs=[];const add=(name,fn)=>jobs.push({name,fn});if(!gr){const p=new URLSearchParams({limit:'15',fields:'key,title,author_name,cover_i,isbn,number_of_pages_median,first_publish_year'});p.set(validISBN(q)?'isbn':'q',validISBN(q)?isbn(q):q);add('Open Library',s=>req('https://openlibrary.org/search.json?'+p,s).then(d=>providerRows(d.docs??[],normalizeOL)));const g=new URLSearchParams({q:validISBN(q)?'isbn:'+isbn(q):q,maxResults:'20',printType:'books'});if(state.googleKey)g.set('key',state.googleKey);add('Google Books',s=>req('https://www.googleapis.com/books/v1/volumes?'+g,s).then(d=>providerRows(d.items??[],normalizeGB)));if(state.hardcoverToken)add('Hardcover',s=>req('https://api.hardcover.app/v1/graphql',s,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+state.hardcoverToken},body:JSON.stringify({query:'query Search($q: String!) { search(query: $q, query_type: "book", per_page: 15, page: 1) { results } }',variables:{q}})}).then(d=>{if(d.errors?.length)throw Error('GraphQL error');let result=d.data?.search?.results;if(typeof result==='string')result=JSON.parse(result);return providerRows(Array.isArray(result)?result:result?.hits??[],normalizeHC)}));}if($('sl116Proxy').checked)add('Goodreads',s=>grLookup(q,s));if(!jobs.length){if(gr){$('sl116GR').value='https://www.goodreads.com/book/show/'+gr;status(base.length?'Verified local reference found. Select the result.':'Goodreads link saved. Open the source and enter title and author, or enable optional Goodreads lookup.')}return}
 const ctl=new AbortController();state.controller=ctl;const timeout=setTimeout(()=>ctl.abort(),11000);let rows=base.slice(), outcomes=[];status('Searching '+jobs.map(j=>j.name).join(', ')+'…');await Promise.all(jobs.map(async j=>{try{const ck=JSON.stringify([j.name,validISBN(q)?'isbn:'+isbn(q):q.normalize('NFC').toLowerCase(),j.name==='Goodreads'?gr:'']);let cached=state.cache.get(ck);let a=cached&&Date.now()-cached.at<300000?cached.rows:await j.fn(ctl.signal);if(!cached&&state.cache.size>120)state.cache.clear();if(!ctl.signal.aborted)state.cache.set(ck,{at:Date.now(),rows:a});if(seq!==state.seq)return;rows.push(...a);outcomes.push(j.name+': '+a.length+' found')}catch{if(seq!==state.seq)return;outcomes.push(j.name+': unavailable')}if(seq===state.seq){renderRows(rows,q);status(outcomes.join(' · ')+(outcomes.length<jobs.length?' · Still searching…':''))}}));clearTimeout(timeout);if(seq===state.seq){if(gr)$('sl116GR').value='https://www.goodreads.com/book/show/'+gr;state.controller=null;}}
 sw8Search=function(){const q=clean($('sw8query').value);if(q)search(q,true);else{cancel();$('sw8results').replaceChildren();updateLinks('');status('Enter a title, author, ISBN or Goodreads link.')}};
 sw830Typing=function(){const q=clean($('sw8query').value);cancel();if(q.length<2){$('sw8results').replaceChildren();updateLinks('');return}search(q,false);if(q.length>=3)state.timer=setTimeout(()=>{if(clean($('sw8query').value)===q)search(q,true)},900)};
 // Persist selected metadata on the new book itself and in its standard detail cache.
 for(const id of ['newBookTitle','newBookAuthor'])$(id).addEventListener('input',()=>{const b=state.picked;if(!b)return;if(n($('newBookTitle').value)===n(b.title)&&n($('newBookAuthor').value)===n(b.author))return;const gr=b.goodreadsId?'https://www.goodreads.com/book/show/'+b.goodreadsId:'';if(gr&&$('sl116GR').value===gr)$('sl116GR').value='';if(b.isbn13&&isbn($('sw8isbn').value)===isbn(b.isbn13))$('sw8isbn').value='';state.picked=null;$('sl116Meta').textContent='';status('Book identity edited. Review the ISBN and source link before saving.');});
 window.sl116Selected=function(title,author){const b=state.picked;if(!b||n(title)!==n(b.title)||n(author)!==n(b.author))return {};const out={};for(const k of ['description','publisher','publishedDate','coverUrl','categories','source','url','goodreadsId','averageRating','ratingsCount','ratingSource'])if(b[k]!=null&&b[k]!=='')out[k]=b[k];out.metadataSource=(b.sources||[b.source]).join(' + ');out.metadataUrl=https(b.url);out.metadataLinks=b.sourceLinks||[];return out};
 window.sl116GRId=function(){return idFrom($('sl116GR').value)};
 window.sl116CacheNew=function(b){if(!b)return;const selected=sl116Selected(b.title,b.author);if(!b||!selected.source||!(selected.description||selected.publisher||selected.coverUrl||selected.categories?.length||state.picked?.pages||state.picked?.averageRating))return;const key=detailLookupKey(b),prior=bookDetailCache[key]?.info||{};const info={...prior,...selected,title:b.title,verifiedWorkKey:key,pageCount:Number($('newBookPages').value)||prior.pageCount||0,averageRating:state.picked?.averageRating||0,ratingsCount:state.picked?.ratingsCount??null,source:state.picked?.ratingSource||selected.source};bookDetailCache[key]={at:Date.now(),info};try{swStorage.setItem(bookDetailCacheKey,JSON.stringify(bookDetailCache))}catch{}};
 const form=$('addBookBackdrop').querySelector('.tracker-modal'), searchBox=form.querySelector('.sw8search'), controls=document.createElement('div');controls.id='sl116Controls';controls.innerHTML=`<div id="sl116Status" role="status" aria-live="polite" class="muted"></div><div id="sl116Links"></div><details><summary>Optional online source settings</summary><label>Google Books API key (if quota requires it)</label><input id="sl116Google" type="password" autocomplete="off" placeholder="Optional API key"/><label>Hardcover personal API token</label><input id="sl116HC" type="password" autocomplete="off" placeholder="Optional token"/><p class="muted">Keys stay in memory for this session; never saved to library or backups. <a href="https://hardcover.app/account/api" target="_blank" rel="noopener noreferrer">Get a Hardcover token</a> · <a href="https://developers.google.com/books/docs/v1/using" target="_blank" rel="noopener noreferrer">Google Books setup</a></p><label class="sl116-check"><input id="sl116Proxy" type="checkbox"/> Enable experimental Goodreads lookup via proxy.cors.dev</label><p class="muted">Only the search text or public book link is sent to the third-party proxy. Goodreads has no supported new API and can block these requests. External search and manual entry always remain available.</p></details>`;searchBox.after(controls);$('sl116Google').oninput=e=>{state.googleKey=clean(e.target.value);state.cache.clear()};$('sl116HC').oninput=e=>{state.hardcoverToken=clean(e.target.value).replace(/^Bearer\s+/i,'');state.cache.clear()};$('sl116Proxy').onchange=()=>{cancel();if(clean($('sw8query').value))sw8Search()};
 const label=document.createElement('label');label.textContent='Goodreads book URL (optional)';const input=document.createElement('input');input.id='sl116GR';input.type='url';input.placeholder='https://www.goodreads.com/book/show/…';const meta=document.createElement('p');meta.id='sl116Meta';meta.className='muted';$('sw8results').after(meta,label,input);input.onchange=()=>{if(input.value&&!idFrom(input.value))status('Use a valid HTTPS Goodreads book/show link.');};$('sw8query').placeholder='Title, author, ISBN or Goodreads URL';form.querySelector('.sectionhead p').textContent='Search across your library and online book catalogues, or add any book manually.';
})();

