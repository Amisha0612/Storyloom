function installReadingRoom(select){
 'use strict';
 const D=document,home=D.getElementById('readingPage');
 if(!home||home.dataset.readingRoom==='v33')return;
 const head=home.querySelector(':scope > .sl-v2-greeting')||home.querySelector(':scope > .sectionhead');
 if(!head)return;
 const el=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
 const button=(txt,cls,fn)=>{const n=el('button',cls,txt);n.type='button';n.addEventListener('click',fn);return n};
 const nav=route=>{if(typeof window.sw878Navigate==='function')window.sw878Navigate(route);else D.querySelector('[data-tab="'+route+'"]')?.click()};
 const original=[...head.children],greeting=original.find(n=>n.querySelector('#sw898Greeting'))||original.find(n=>n.querySelector('h2'));
 const copy=el('div','sl-room-copy'),mast=el('div','sl-room-mast'),kind=el('span','sl-room-kicker'),title=el('h1','sl-room-title'),desc=el('p','sl-room-description'),actions=el('div','sl-room-actions'),art=el('div','sl-room-art'),tools=el('div','sl-room-tools'),eyebrow=el('span','sl-room-edition','THE READING ROOM');
 const main=button('Explore books','sl-room-primary',()=>{if(current&&typeof openBookDetails==='function')openBookDetails(safeEncode(bookKey(current.b)));else nav('discover')});
 const secondary=button('Explore next reads','sl-room-link',()=>nav(current?'nextReads':'collections'));
 const change=button('Another pick','sl-room-next',()=>{index++;paint(true)});
 change.setAttribute('aria-label','Show another eligible next read');
 actions.append(main,secondary,change);mast.append(eyebrow);
 if(greeting){greeting.classList.add('sl-room-original-greeting');mast.append(greeting)}
 for(const n of original)if(n!==greeting)tools.append(n);
 copy.append(mast,kind,title,desc,actions);head.append(copy,art,tools);
 head.classList.add('sl-room-opening');home.dataset.readingRoom='v33';
 let current=null,index=0,signature='',scheduled=false,observers=[];
 const cover=(r,cls)=>{const a=el('button','sl-room-book '+cls);a.type='button';a.title=r.b.title;a.setAttribute('aria-label','Open '+r.b.title);a.addEventListener('click',()=>{if(typeof openBookDetails==='function')openBookDetails(safeEncode(bookKey(r.b)))});if(typeof coverPlaceholder==='function')a.innerHTML=coverPlaceholder(r.b,'L');else a.append(el('span','sl-room-fallback',r.b.title));return a};
 function paint(force=false){
  if(home.hidden||D.hidden)return;
  let rows=[];try{rows=sw833VisibleRows()}catch{}
  const result=select(rows,r=>swEligible(r),b=>bookKey(b)),pool=result.active.length?result.active:result.next;
  if(index>=pool.length)index=0;current=pool[index]||null;
  let key='';try{key=pool.map(r=>bookKey(r.b)+'|'+String(r.t.page??'')+'|'+String(r.t.total??'')).join(';')}catch{}
  const stamp=(result.active.length?'active':'next')+'|'+key+'|'+index+'|'+rows.length;
  if(!force&&stamp===signature)return;signature=stamp;
  kind.textContent=result.active.length?'CONTINUE READING':current?'A PICK FROM YOUR LIBRARY':'MAKE IT A READING DAY';
  title.textContent=current?current.b.title:'Find your next obsession.';
  desc.textContent=current?String(current.b.author||'')+(result.active.length?' · Pick up where you left off.':' · Ready when you are.'):'Explore a new world, find a favourite, or begin your own reading collection.';
  main.textContent=current?'View book':'Explore books';
  secondary.textContent=current?'Explore next reads':'Browse collections';
  change.hidden=pool.length<2;change.textContent=result.active.length?'Another current read':'Another pick';
  art.replaceChildren();art.classList.toggle('sl-room-empty-art',!current);
  if(current){
   const rest=pool.filter(r=>r!==current).slice(0,2);
   const stage=el('div','sl-room-cover-stage');stage.append(cover(current,'sl-room-book-main'));
   rest.forEach((r,i)=>stage.append(cover(r,'sl-room-book-side sl-room-side-'+i)));
   art.append(stage);if(typeof hydrateCovers==='function')hydrateCovers(art);
  }else{
   const stage=el('div','sl-room-illustration');stage.setAttribute('aria-hidden','true');
   for(const [c,s] of [['sl-room-spine-a','STORIES'],['sl-room-spine-b','WORLDS'],['sl-room-spine-c','CHAPTERS']])stage.append(el('span',c,s));
   art.append(stage);
  }
 }
 function classify(){
  for(const node of home.children){
   if(node===head)continue;
   const role=node.matches('.goalbox')?'goal':node.id==='sw935Snapshot'||node.id==='hubStats'?'metrics':node.id==='slQuickActivity'?'session':node.querySelector('#currentlyReading')?'reading':node.querySelector('#recentFinished')?'finished':node.classList.contains('sl-v2-collections')?'collections':node.classList.contains('sl-signature-quote')||node.querySelector('.sl-signature-quote-credit')?'quote':node.querySelector('.sl-signature-shortcuts')?'shortcuts':node.matches('.sl-v2-widget,.panel,.sl989-widget')?'section':'';
   if(role&&node.dataset.roomRole!==role)node.dataset.roomRole=role;
  }
 }
 function schedule(){
  if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;if(!home.hidden){classify();paint()}});
 }
 const observer=new MutationObserver(schedule);observer.observe(home,{childList:true,attributes:true,attributeFilter:['hidden']});
 for(const id of ['currentlyReading','recentFinished','sw935Cards','goalTitle']){const n=D.getElementById(id);if(n){const o=new MutationObserver(schedule);o.observe(n,{childList:true,subtree:true,characterData:true});observers.push(o)}}
 D.addEventListener('visibilitychange',schedule);
 classify();paint(true);
}
