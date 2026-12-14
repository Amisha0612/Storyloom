(function installAuthorContext(w=window,d=document){
 if(w.storyloomWorldAuthorParent)return;
 const $=id=>d.getElementById(id),world=()=>$('backdrop'),book=()=>$('bookDetailsBackdrop'),dialog=()=>$('sw878Dialog');
 const trace=[];let session=null;
 const note=(type,extra={})=>{trace.push({type,...extra});if(trace.length>60)trace.shift()};
 const profile=()=>{try{return w.localStorage.getItem('sw8.active')}catch{return null}};
 const identity=()=>{try{return String(activeSeriesDetail?.id||$('slUniverseSequence')?.dataset.seriesId||'')}catch{return $('slUniverseSequence')?.dataset.seriesId||''}};
 const route=()=>d.body.dataset.sw844Page;
 const same=s=>!!s&&world()===s.world&&identity()===s.id&&route()===s.route&&profile()===s.profile;
 const visible=n=>!!n&&n.isConnected&&n.style.display==='flex';
 function release(s,reason){if(session!==s)return;session=null;s.observer?.disconnect();s.dialog.removeEventListener('sl-child-handoff',s.handoff);note(reason,{id:s.id,source:s.source})}
 function repair(s){if(!same(s))return false;if(!visible(s.world)||!d.body.classList.contains('sl-world-open')){note('parent-visibility-interference',{display:s.world.style.display});s.world.style.display='flex';d.body.classList.add('sl-world-open')}
 // If author browsing began inside a book detail, that book is the immediate parent.
 if(s.book&&s.book===book()&&s.bookTitle===$('bookDetailsTitle')?.textContent&&!visible(s.book)){note('book-parent-visibility-interference');s.book.style.display='flex'}return true}
 function finish(s){if(session!==s||s.dialog.open)return;if(!same(s)){release(s,'different-context-no-restore');return}repair(s);const target=s.opener.isConnected?s.opener:null;target?.focus({preventScroll:true});for(const [node,y] of s.scrolls)if(node?.isConnected&&Math.abs(node.scrollTop-y)>1)node.scrollTop=y;if(Math.abs(w.scrollY-s.scrollY)>1)w.scrollTo({top:s.scrollY,behavior:'instant'});release(s,'returned')}
 w.storyloomWorldAuthorParent={version:2,openFrom,releaseClosed:()=>{if(session&&!session.opening&&!session.dialog.open)release(session,'explicit-parent-back')},blocksClose:()=>{const blocked=!!(session&&same(session)&&(session.opening||session.dialog.open||session.closing));if(blocked)note('legacy-world-close-suppressed');return blocked},diagnostics:()=>trace.slice(),status:()=>({version:2,world:identity(),worldVisible:visible(world()),authorOpen:!!dialog()?.open,bookVisible:visible(book()),route:route(),source:session?.source||null,trace:trace.slice()})};
 function openFrom(button,explicitName){
  const parent=world(),child=dialog(),detail=book();
  if(!button||!visible(parent)||!parent.classList.contains('sl-world-page')||!identity()||!child||typeof w.sl59OpenBibliography!=='function')return false;
  const inBook=visible(detail)&&detail.contains(button),inWorld=parent.contains(button);if(!inBook&&!inWorld)return false;
  const name=String(explicitName||button.dataset.sl59Author||(inBook?$('bookDetailsAuthor')?.textContent:$('mAuthor')?.textContent)||'').trim();if(!name||name==='Author not listed')return false;
  if(session||child.open)return true;
  const s={world:parent,book:inBook?detail:null,bookTitle:inBook?$('bookDetailsTitle')?.textContent:null,dialog:child,opener:button,id:identity(),route:route(),profile:profile(),source:inBook?'book-details':'world',scrollY:w.scrollY,scrolls:[parent.querySelector('.modal'),inBook?detail.querySelector('.book-details-modal'):null].filter(Boolean).map(n=>[n,n.scrollTop]),opening:true};
  session=s;s.handoff=()=>release(s,'child-handoff');child.addEventListener('sl-child-handoff',s.handoff);note('open',{id:s.id,source:s.source});s.observer=new MutationObserver(()=>{if(session!==s)return;if(!same(s)){release(s,'different-context-no-restore');return}if(s.opening||child.open)repair(s)});for(const n of [parent,d.body,s.book].filter(Boolean))s.observer.observe(n,{attributes:true,attributeFilter:['style','class','data-sw844-page']});
  try{w.sl59OpenBibliography(name);if(!child.open){release(s,'author-dialog-did-not-open');return false}repair(s);child.addEventListener('close',()=>{s.closing=true;queueMicrotask(()=>finish(s))},{once:true})}catch(error){release(s,'author-open-error');throw error}finally{s.opening=false}return true;
 }
 w.addEventListener('click',e=>{const button=e.target?.closest?.('#sl59SeriesAuthor,#sl59BookAuthor,[data-sl59-author]');if(button&&openFrom(button)){e.preventDefault();e.stopImmediatePropagation()}},true);
})();