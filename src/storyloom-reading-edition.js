function createReadingEdition(select){
 const D=document,home=D.getElementById('readingPage');
 const E=(tag,cls,txt)=>{const n=D.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n};
 const B=(txt,cls,fn)=>{const b=E('button',cls,txt);b.type='button';b.addEventListener('click',fn);return b};
 const nav=k=>window.sw878Navigate?.(k);
 const publicBooks=[['Piranesi','Susanna Clarke','9781635575637'],['The Night Circus','Erin Morgenstern','9780307744432'],['Gone Girl','Gillian Flynn','9780307588371'],['The Silent Patient','Alex Michaelides','9781250301697'],['Pride and Prejudice','Jane Austen','9780141439518'],['A Psalm for the Wild-Built','Becky Chambers','9781250236210']].map(([title,author,isbn13])=>({b:{title,author,isbn13},public:true}));
 const root=E('section','sl-edition-home');root.id='slReadingEditionHome';root.setAttribute('aria-label','Reading Edition');
 const top=E('div','sl-edition-feature'),copy=E('div','sl-edition-copy'),kicker=E('small','sl-edition-kicker'),title=E('h3','sl-edition-title'),author=E('p','sl-edition-author'),desc=E('p','sl-edition-desc'),actions=E('div','sl-edition-actions'),visual=E('div','sl-edition-art');
 const heading=E('div','sl-edition-shelf-head'),shelfTitle=E('h3',null,'Ready for your next chapter'),controls=E('div','sl-edition-shelf-controls'),rail=E('div','sl-edition-shelf');
 rail.setAttribute('aria-label','Book selections');rail.tabIndex=0;
 const more=B('Explore books','secondary sl-edition-text',()=>nav(items.some(r=>!r.public&&r.t?.shelf==='to-read')?'nextReads':'discover')),prev=B('‹','secondary sl-edition-arrow',()=>scroll(-1)),next=B('›','secondary sl-edition-arrow',()=>scroll(1));prev.setAttribute('aria-label','Previous books');next.setAttribute('aria-label','Next books');
 controls.append(more,prev,next);heading.append(shelfTitle,controls);copy.append(kicker,title,author,desc,actions);top.append(copy,visual);root.append(top,heading,rail);
 let current=null,items=[],index=0,stamp='',pending=false;
 const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&D.documentElement.dataset.slMotion!=='minimal';
 const open=r=>{if(!r)return;if(!r.public){openBookDetails(safeEncode(bookKey(r.b)));return}const q=D.getElementById('slHomeBookQuery');if(q&&q.getClientRects().length){q.value=r.b.title+' '+r.b.author;q.focus();q.scrollIntoView({block:'center',behavior:'auto'});q.dispatchEvent(new Event('input',{bubbles:true}));return}if(typeof openAddBook==='function'){openAddBook();const t=D.getElementById('newBookTitle'),a=D.getElementById('newBookAuthor');if(t)t.value=r.b.title;if(a)a.value=r.b.author;t?.focus()}else nav('discover')};
 const art=(r,size='M')=>{const a=E('span','sl-edition-cover');if(typeof coverPlaceholder==='function')a.innerHTML=coverPlaceholder(r.b,size);else a.textContent=r.b.title;return a};
 const coverButton=(r,size='M')=>{const b=B('','sl-edition-book',()=>open(r));b.setAttribute('aria-label','Open '+r.b.title);b.append(art(r,size));return b};
 function scroll(dir){rail.scrollBy({left:dir*Math.max(150,rail.clientWidth*.8),behavior:motion()?'smooth':'auto'})}
 function updateScroll(){prev.disabled=rail.scrollLeft<=2;next.disabled=rail.scrollLeft+rail.clientWidth>=rail.scrollWidth-2}
 rail.addEventListener('scroll',updateScroll,{passive:true});
 const read=B('View book','sl-edition-main-action',()=>open(current)),another=B('Another pick','secondary sl-edition-text',()=>{index=(index+1)%Math.max(1,items.length);showFeature(true)});
 actions.append(read,another);
 function showFeature(animate=false){current=items[index]||items[0];if(!current)return;const r=current;
 kicker.textContent=r.public?'THE STORYLOOM EDIT':r.t?.shelf==='currently-reading'?'CONTINUE READING':'FROM YOUR NEXT READS';
 title.textContent=r.b.title;author.textContent=r.b.author||'';
 const pages=Number(r.t?.total||r.b.pages)||0,page=Number(r.t?.page)||0;
 desc.textContent=r.public?'A story to explore from our editorial selection.':r.t?.shelf==='currently-reading'?(pages?Math.min(page,pages)+' of '+pages+' pages read.':'Pick up where you left off.'):(pages?pages+' pages · Eligible next read':'Eligible next read from your library');
 read.textContent=r.public?'Find book':'View book';another.hidden=items.length<2;
 visual.replaceChildren(coverButton(r,'L'));if(typeof hydrateCovers==='function')hydrateCovers(visual);
 if(animate&&motion()&&copy.animate){copy.getAnimations?.().forEach(a=>a.cancel());visual.getAnimations?.().forEach(a=>a.cancel());const ms=D.documentElement.dataset.slMotion==='high'?330:210;for(const n of [copy,visual])n.animate([{opacity:.65,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:ms,easing:'cubic-bezier(.2,.7,.2,1)'})}
 }
 function paint(){
 if(home?.hidden||root.classList.contains('sw37-hidden'))return;
 let rows=[];try{rows=sw833VisibleRows()}catch{}
 const data=select(rows,r=>swEligible(r),b=>bookKey(b)),pool=[...data.active,...data.next].slice(0,10);
 const featured=pool.length?pool:publicBooks,books=data.next.length?data.next.slice(0,12):publicBooks;
 const key=r=>r.public?r.b.title:bookKey(r.b);
 const sig=JSON.stringify([featured.map(r=>[key(r),r.t?.page,r.t?.total]),books.map(key)]);
 if(sig===stamp)return;stamp=sig;items=featured;index=0;showFeature();
 shelfTitle.textContent=data.next.length?'Ready for your next chapter':'Explore the Storyloom edit';
 more.textContent=data.next.length?'See next reads':'Explore books';
 rail.replaceChildren();for(const r of books){const b=coverButton(r),label=E('span','sl-edition-book-label');label.append(E('strong',null,r.b.title),E('small',null,r.b.author||''));b.append(label);rail.append(b)}
 if(typeof hydrateCovers==='function')hydrateCovers(rail);requestAnimationFrame(updateScroll);
 }
 function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;paint()})}
 if(home){new MutationObserver(schedule).observe(home,{childList:true,attributes:true,attributeFilter:['hidden']});}
 new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:['class']});
 for(const id of ['currentlyReading','recentFinished','sw935Cards','bookGrid']){const n=D.getElementById(id);if(n)new MutationObserver(schedule).observe(n,{childList:true,subtree:true,characterData:true})}
 D.addEventListener('visibilitychange',schedule);D.addEventListener('change',schedule);window.addEventListener('resize',updateScroll,{passive:true});schedule();
 return {id:'sl-v2-reading-edition',node:root,label:'Reading Edition & next reads',enabled:true};
}
