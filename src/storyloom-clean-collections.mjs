import {readFileSync,writeFileSync} from 'node:fs';import assert from 'node:assert/strict';import vm from 'node:vm';
const f='source/scripts/089-sl63i-onboarding-script.js';let s=readFileSync(f,'utf8');
const start=s.indexOf('function showCollection(c){'),end=s.indexOf('\nconst discover=D.getElementById',start);assert(start>=0&&end>start);
let d=s.slice(start,end);function rep(a,b){assert.equal(d.split(a).length,2,'Collection cleanup anchor '+a.slice(0,100));d=d.replace(a,()=>b);}
rep("const entries=blendedList(c),read=entries.filter(([t,a])=>finished(localMatch(t,a))).length;","const entries=blendedList(c);");
rep("c[1]+' Curated picks and relevant books from your reading library, not a popularity ranking.'","c[1]");
rep("read+' of '+entries.length+' finished · '+entries.length+' books'","entries.length+' books'");
rep("filter=el('select')","sortBooks=el('select')");
rep("filter.setAttribute('aria-label','Filter books in this collection');for(const [v,l] of [['all','All books'],['unread','Unread'],['finished','Finished'],['owned','In my library'],['outside','Not in my library']]){const o=el('option',l);o.value=v;filter.append(o);}controls.append(search,filter);","sortBooks.setAttribute('aria-label','Sort books in this collection');for(const [v,l] of [['editorial','Collection order'],['title','Title A–Z'],['author','Author A–Z']]){const o=el('option',l);o.value=v;sortBooks.append(o);}controls.append(search,sortBooks);");
rep("const q=norm(search.value),mode=filter.value,rows=entries.map(([title,author])=>({title,author,r:localMatch(title,author)})).filter(({title,author,r})=>(!q||norm(title+' '+author).includes(q))&&(mode==='all'||mode==='unread'&&!finished(r)||mode==='finished'&&finished(r)||mode==='owned'&&r||mode==='outside'&&!r));","const q=norm(search.value),rows=entries.map(([title,author])=>({title,author,r:localMatch(title,author)})).filter(({title,author})=>!q||norm(title+' '+author).includes(q));if(sortBooks.value==='title')rows.sort((a,b)=>a.title.localeCompare(b.title)||a.author.localeCompare(b.author));if(sortBooks.value==='author')rows.sort((a,b)=>a.author.localeCompare(b.author)||a.title.localeCompare(b.title));");
rep("if(finished(r))copy.append(el('small','Finished'));else if(r&&r.t.shelf==='currently-reading')copy.append(el('small','Currently reading'));","");
rep("No matching books. Try another filter or clear the search.","No matching books. Try another title or author.");
rep("filter.addEventListener('change',()=>{page=1;paint();});","sortBooks.addEventListener('change',()=>{page=1;paint();});");
assert(!/In my library|Not in my library|Only unread|\bFinished\b|\bUnread\b/.test(d));
s=s.slice(0,start)+d+s.slice(end);
const old="copy.append(el('strong',title),el('small',author),el('small',finished(r)?'Finished':r?'In your library':'Find in catalogue'));";assert.equal(s.split(old).length,2);s=s.replace(old,"copy.append(el('strong',title),el('small',author));");
new vm.Script(s);writeFileSync(f,s);console.log('STORYLOOM_CLEAN_COLLECTIONS_APPLIED');