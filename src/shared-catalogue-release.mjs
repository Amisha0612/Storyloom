import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const provider='source/scripts/057-sl116-sources.js',home='source/scripts/089-sl63i-onboarding-script.js',quick='source/scripts/015-sw836-ui.js';let s=readFileSync(provider,'utf8');
function swap(a,b){assert(s.includes(a),'Catalogue anchor '+a.slice(0,80));s=s.replace(a,b);}
swap("const job=(async()=>{const result=author?await window.sl47Online(q,signal,true,page,cursors):await window.sl47QuickOnline(q,b=>window.slInlineMatches?.(b,q)??true);",`const job=(async()=>{let result=null;try{const p=new URLSearchParams({q,mode:author?'author':'all',page:String(page)});const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),8500);try{const response=await fetch('/api/catalogue?'+p,{signal:ctl.signal,credentials:'same-origin',cache:'no-store'});if(response.ok){const data=await response.json();if(Array.isArray(data.rows)&&data.shared)result=data;}}finally{clearTimeout(timer);}}catch{}if(!result){result=author?await window.sl47Online(q,signal,true,page,cursors):await window.sl47QuickOnline(q,b=>window.slInlineMatches?.(b,q)??true);}`);
swap("'title','author','isbn13','isbn','goodreadsId','seriesName','catalogueKey'","'title','author','workId','isbn13','isbn','goodreadsId','seriesName','catalogueKey'");
swap("['authors','categories','sources']","['authors','authorIds','editionIdentifiers','categories','sources']");
swap("function resultKey(x){const title=n(x.title),author=n(x.author);","function resultKey(x){const sourceUrl=String(x.url||'');const ol=sourceUrl.startsWith('https://openlibrary.org/works/')?sourceUrl.split('/')[4]:'';if(ol&&/^OL[0-9]+W$/.test(ol))return 'ol:'+ol;if(x.workId)return x.workId;const title=n(x.title),author=n(x.author);");
writeFileSync(provider,s);
let h=readFileSync(home,'utf8');h=h.replace("raw.isbn10].flat(Infinity)","raw.isbn10,...(Array.isArray(b.editionIdentifiers)?b.editionIdentifiers:[]),...(Array.isArray(raw.editionIdentifiers)?raw.editionIdentifiers:[])].flat(Infinity)");
const authorGroup="if(lastLocal!==rows.local){group('In your library',rows.local,localGroup);lastLocal=rows.local;}group('Books outside your library',rows.outside,externalGroup);feedback.replaceChildren();";assert(h.includes(authorGroup));
h=h.replace(authorGroup,authorGroup+"const author=[...rows.local,...rows.outside].flatMap(b=>Array.isArray(b.authors)&&b.authors.length?b.authors:[b.author]).find(a=>typeof a==='string'&&slSearchFold(a).replace(/ /g,'')===slSearchFold(q.replace(/^author:\\s*/i,'')).replace(/ /g,''));if(author){const link=el('button','secondary','Explore author · '+author);link.type='button';link.style.margin='7px 12px';link.onclick=()=>{hide();window.sl59OpenBibliography(author);};feedback.append(link);}");
writeFileSync(home,h);
let q=readFileSync(quick,'utf8');const marker="sl58More=Boolean(result.more)";assert(q.includes(marker));
q=q.replace("if(sl58More&&!sl47Busy)list.append(btn('Load more online author results'","if(sl58More&&!sl47Busy)list.append(btn('Load more author results'");
writeFileSync(quick,q);
for(const f of [provider,home,quick])execFileSync(process.execPath,['--check',f],{stdio:'inherit'});execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});console.log('SHARED_CATALOGUE_RELEASE_APPLIED');
