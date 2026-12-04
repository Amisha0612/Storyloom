function mountHomeV35(makeModel,editions,chooseEditorial){
 'use strict';
 const D=document,home=D.getElementById('readingPage');if(!home||D.getElementById('slHomeV34'))return;
 const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
 const btn=(txt,cls,fn)=>{const n=el('button',cls,txt);n.type='button';n.addEventListener('click',fn);return n};
 const nav=k=>{if(typeof window.sw878Navigate==='function')window.sw878Navigate(k);else D.querySelector('[data-tab="'+k+'"]')?.click()};
 const add=()=>{if(typeof openAddBook==='function')openAddBook();else nav('books')};
 const details=r=>{if(typeof openBookDetails==='function')openBookDetails(safeEncode(bookKey(r.b)))};
 const root=el('div','sl34-home');root.id='slHomeV34';root.setAttribute('aria-label','Home');
 const back=btn('Return to Home','sl34-back',()=>view('feed'));back.id='slHomeV34Switch';back.hidden=true;
 const top=el('header','sl34-head'),intro=el('div','sl34-intro'),greeting=el('p','sl34-kicker'),h=el('h1',null,'Discover your next obsession'),sub=el('p','sl34-sub','Explore stories that take you somewhere new.');
 intro.append(greeting,h,sub);
 const topActions=el('div','sl34-head-actions');topActions.append(btn('Add a book','sl34-primary',add),btn('My dashboard','sl34-link',()=>view('dashboard')));top.append(intro,topActions);root.append(top);
 const makeSection=(label,action,fn)=>{const s=el('section','sl34-section'),head=el('div','sl34-section-head');head.append(el('h2',null,label));if(action)head.append(btn(action,'sl34-link',fn));const body=el('div','sl34-section-body');s.append(head,body);return {s,body,head}};
 const next=makeSection('Find your next read','Discover more',()=>nav('nextReads'));const active=makeSection('On your shelf','My library',()=>nav('books'));const recent=makeSection('Recently finished','Reading journey',()=>nav('insights'));
 const side=el('aside','sl34-side');const progress=makeSection('Reading this year','View insights',()=>nav('insights'));const session=makeSection('Make time to read',null);const quote=makeSection('Between the Lines',null);side.append(progress.s,session.s,quote.s);
 const editorial=el('section','sl35-editorial');editorial.setAttribute('aria-label','Storyloom editorial book selections');
 const editorialNav=el('div','sl35-topics');editorialNav.setAttribute('role','group');editorialNav.setAttribute('aria-label','Explore by genre');
 const featured=el('div','sl35-feature');const shelves=el('div','sl35-shelves');editorial.append(editorialNav,featured,shelves);root.append(editorial);
 const columns=el('div','sl34-columns'),main=el('div','sl34-main');main.append(next.s,active.s,recent.s);columns.append(main,side);root.append(columns);
 let topic='All',publicRows=[],editorialStamp='';
 const normal=x=>String(x||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
 const identity=(t,a)=>normal(t)+'|'+normal(a);
 function findPublic(book){return publicRows.find(r=>identity(r.b.title,r.b.author)===identity(book[0],book[1]))}
 function findInCatalogue(book){
  const match=findPublic(book);if(match){details(match);return}
  const input=D.getElementById('slHomeBookQuery');
  if(input&&input.getClientRects().length){input.value=book[0]+' '+book[1];input.focus();input.scrollIntoView({block:'center'});input.dispatchEvent(new Event('input',{bubbles:true}));return}
  if(typeof openAddBook==='function'){openAddBook();const t=D.getElementById('newBookTitle'),a=D.getElementById('newBookAuthor'),q=D.getElementById('sw8query');if(t)t.value=book[0];if(a)a.value=book[1];if(q){q.value=book[0]+' '+book[1];if(typeof sw830Typing==='function')sw830Typing()}t?.focus()}else nav('discover');
 }
 const swatches=['#335a64','#715345','#4c526c','#805451','#5e644c','#67506c'];
 function publicArt(book,i){const art=el('span','sl35-cover');art.style.setProperty('--sl35-cover-tone',swatches[i%swatches.length]);const local=findPublic(book);if(typeof coverPlaceholder==='function'){art.innerHTML=coverPlaceholder(local?.b||{title:book[0],author:book[1],isbn13:book[2]},'M')}else art.append(el('span','sl35-title-cover',book[0]),el('small',null,book[1]));return art}
 function publicBook(book,i){const b=btn('','sl35-book',()=>findInCatalogue(book));b.setAttribute('aria-label','Find '+book[0]+' by '+book[1]);const label=el('span','sl35-book-copy');label.append(el('strong',null,book[0]),el('small',null,book[1]));b.append(publicArt(book,i),label);return b}
 function paintEditorial(force=false){
  const sig=topic+'|'+publicRows.map(r=>identity(r.b.title,r.b.author)).join(';');if(!force&&sig===editorialStamp)return;editorialStamp=sig;
  editorialNav.replaceChildren();for(const label of ['All',...editions.map(g=>g.topic)]){const b=btn(label,'sl35-topic',()=>{topic=label;paintEditorial(true)});b.setAttribute('aria-pressed',String(label===topic));editorialNav.append(b)}
  const selected=chooseEditorial(editions,topic);
  const group=selected[0]||editions[0],book=group.books[0];featured.replaceChildren();
  const copy=el('div','sl35-feature-copy');copy.append(el('small','sl35-eyebrow','THE STORYLOOM EDIT · '+group.topic.toUpperCase()),el('h2',null,book[0]),el('p','sl35-byline',book[1]),el('p','sl35-blurb',book[3]),btn('Find this book','sl34-primary',()=>findInCatalogue(book)));
  const fan=el('div','sl35-feature-art');for(const [i,b] of group.books.slice(0,3).entries()){const tile=btn('','sl35-feature-cover sl35-feature-'+i,()=>findInCatalogue(b));tile.setAttribute('aria-label','Find '+b[0]);tile.append(publicArt(b,i));fan.append(tile)}featured.append(copy,fan);
  shelves.replaceChildren();for(const g of selected){const section=el('section','sl35-shelf'),head=el('div','sl35-shelf-head'),heading=el('div');heading.append(el('h2',null,g.name),el('p',null,g.description));head.append(heading,btn('Explore more','sl34-link',()=>nav('collections')));const rail=el('div','sl35-rail');for(const [i,b] of g.books.entries())rail.append(publicBook(b,i));section.append(head,rail);shelves.append(section)}
  if(typeof hydrateCovers==='function'){hydrateCovers(featured);hydrateCovers(shelves)}
 }
 const discover=makeSection('Explore beyond your shelf','All collections',()=>nav('collections'));
 const links=el('div','sl34-explore');for(const [a,b,k] of [['Explore books','Browse the catalogue','discover'],['Collections','Curated worlds and stories','collections'],['Authors','Meet the writers','authors'],['Series','Find the full reading order','series']]){const n=btn('','sl34-explore-link',()=>nav(k));n.append(el('strong',null,a),el('span',null,b),el('span','sl34-arrow','↗'));links.append(n)}discover.body.append(links);root.append(discover.s);
 const setup=el('details','sl34-setup');setup.append(el('summary',null,'Library and account options'));const setupActions=el('div','sl34-setup-actions');setupActions.append(btn('Import Goodreads CSV','sl34-link',()=>D.getElementById('goodreadsCsvFile')?.click()),btn('Restore backup','sl34-link',()=>D.getElementById('backupFile')?.click()),btn('Account settings','sl34-link',()=>nav('settings')),btn('Open PDF reader','sl34-link',()=>nav('pdfReader')),btn('Appearance','sl34-link',()=>nav('themeStudio')));setup.append(setupActions);root.append(setup);
 home.prepend(root,back);
 let signature='',pending=false,viewMode='feed';
 function view(mode){viewMode=mode;home.dataset.slHomeV34=mode;back.hidden=mode!=='dashboard';if(mode==='feed')paint(true)}
 function rail(items,finished=false){const list=el('div','sl34-rail');for(const item of items){const r=finished?item.row:item;const b=btn('','sl34-book',()=>details(r));b.setAttribute('aria-label','Open '+r.b.title);const art=el('span','sl34-cover');if(typeof coverPlaceholder==='function')art.innerHTML=coverPlaceholder(r.b,'M');else art.textContent=r.b.title;const label=el('span','sl34-book-label');label.append(el('strong',null,r.b.title),el('small',null,r.b.author||''));if(r.t.shelf==='currently-reading'){const total=Number(r.t.total||r.b.pages)||0,page=Math.max(0,Number(r.t.page)||0);if(total>0){const p=el('progress','sl34-book-progress');p.max=total;p.value=Math.min(total,page);p.setAttribute('aria-label','Reading progress');label.append(p,el('small',null,page+' / '+total+' pages'))}}if(finished)label.append(el('small',null,item.date));b.append(art,label);list.append(b)}return list}
 const empty=(message,label,fn)=>{const n=el('div','sl34-empty');n.append(el('p',null,message),btn(label,'sl34-link',fn));return n};
 function paint(force=false){
  if(home.hidden||viewMode!=='feed')return;
  let rows=[];try{rows=sw833VisibleRows()}catch{}
  const data=makeModel(rows,r=>swEligible(r),b=>bookKey(b),r=>readEventsFor(r));publicRows=rows;paintEditorial();
  let year=new Date().getFullYear(),read=0,goal=0,minutes=0;
  try{read=Math.max(readEventsInYear(rows,year).length,annualReportedCount(year));goal=Number(trackerData.goal)||12;minutes=(trackerData.sessions||[]).filter(s=>String(s.date||'').startsWith(String(year))).reduce((n,s)=>n+(Number(s.minutes)||0),0)}catch{}
  const quoteNode=home.querySelector('.sl-signature-quote blockquote'),quoteText=quoteNode?.textContent?.trim()||'',credit=home.querySelector('.sl-signature-quote-credit')?.textContent?.trim()||'';
  const clock=D.getElementById('sw852Clock')?.textContent||'00:00:00',status=D.getElementById('sw852Status')?.textContent||'Ready to read';
  const stamp=JSON.stringify([data.count,data.eligible,data.active.map(r=>[bookKey(r.b),r.t.page,r.t.total]),data.next.map(r=>bookKey(r.b)),data.recent.map(r=>[bookKey(r.row.b),r.date]),read,goal,minutes,quoteText,credit]);
  const hour=new Date().getHours();greeting.textContent=(hour<12?'Good morning':hour<18?'Good afternoon':'Good evening')+', reader';
  if(!force&&stamp===signature){updateClock();return}signature=stamp;
  next.s.hidden=!data.next.length;next.body.replaceChildren(...(data.next.length?[rail(data.next)]:[]));
  active.s.hidden=!data.active.length;active.body.replaceChildren(...(data.active.length?[rail(data.active)]:[]));
  recent.s.hidden=!data.recent.length;recent.body.replaceChildren(...(data.recent.length?[rail(data.recent,true)]:[]));columns.classList.toggle('sl35-no-personal-shelves',!data.next.length&&!data.active.length&&!data.recent.length);
  progress.body.replaceChildren();const stats=el('div','sl34-statline');stats.append(el('strong',null,String(read)),el('span',null,' / '+goal+' books'));const meter=el('progress','sl34-meter');meter.max=Math.max(1,goal);meter.value=Math.min(Math.max(0,read),Math.max(1,goal));meter.setAttribute('aria-label','Annual reading challenge');progress.body.append(stats,meter,el('p','sl34-muted',minutes.toLocaleString()+' minutes logged this year'));
  session.body.replaceChildren();const timer=el('strong','sl34-clock',clock);timer.id='sl34Clock';const timerStatus=el('p','sl34-muted',status);timerStatus.id='sl34TimerStatus';const timerActions=el('div','sl34-timer-actions');const start=btn('Start','sl34-primary',()=>{D.getElementById('sw852Toggle')?.click();updateClock()});start.id='sl34TimerStart';timerActions.append(start,btn('Log session','sl34-link',()=>{if(typeof openSession==='function')openSession()}),btn('PDF reader','sl34-link',()=>nav('pdfReader')));session.body.append(timer,timerStatus,timerActions);
  quote.s.hidden=!quoteText;quote.body.replaceChildren();if(quoteText)quote.body.append(el('blockquote','sl34-quote',quoteText),el('p','sl34-muted',credit));
  if(typeof hydrateCovers==='function'){hydrateCovers(next.body);hydrateCovers(active.body);hydrateCovers(recent.body)}
  updateClock();
 }
 function updateClock(){const n=D.getElementById('sl34Clock'),s=D.getElementById('sl34TimerStatus'),b=D.getElementById('sl34TimerStart'),native=D.getElementById('sw852Toggle');if(n)n.textContent=D.getElementById('sw852Clock')?.textContent||'00:00:00';if(s)s.textContent=D.getElementById('sw852Status')?.textContent||'Ready to read';if(b&&native){b.textContent=native.textContent.trim()||'Start';b.disabled=native.disabled}}
 function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;paint()})}
 const observer=new MutationObserver(schedule);observer.observe(home,{childList:true,attributes:true,attributeFilter:['hidden']});
 for(const id of ['currentlyReading','recentFinished','goalTitle','sw935Cards','bookGrid']){const n=D.getElementById(id);if(n)new MutationObserver(schedule).observe(n,{childList:true,subtree:true,characterData:true})}
 const ticker=D.getElementById('sw852Clock');if(ticker)new MutationObserver(updateClock).observe(ticker,{childList:true,subtree:true,characterData:true});
 D.addEventListener('visibilitychange',schedule);D.addEventListener('change',schedule);window.addEventListener('storage',schedule);
 paintEditorial(true);view('feed');
}
