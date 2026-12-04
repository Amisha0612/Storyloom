// Exact edition synopsis fallback; never writes to private library or replaces a manual description.
function slAboutIdentityMatches(book,remote){
 const fold=v=>String(v??'').normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'');
 const title=v=>fold(String(v??'').replace(/\s*\([^()]*#\s*[\d.]+[^()]*\)\s*$/,''));
 return !!title(book?.title)&&!!fold(book?.author)&&title(book.title)===title(remote?.title)&&fold(book.author)===fold(remote?.author);
}
function slAboutHasDescription(v){return typeof v==='string'&&v.trim().length>0&&!/^(?:no (?:additional |book )?(?:description|synopsis)|description unavailable|synopsis unavailable|not available|n\/a)(?:\b|$)/i.test(v.trim());}
function slRefreshSavedAbout(desc,b,info){
 if(!desc)return;
 const state=slRefreshSavedAbout.state||(slRefreshSavedAbout.state={tokens:new WeakMap(),requests:new Map()});
 const token={};state.tokens.set(desc,token);
 if(!b||b.sl115Catalogue||slAboutHasDescription(b.description)||(slAboutHasDescription(info?.description)&&info.description.trim().length>=120))return;
 const id=String(b.goodreadsId||b.bookId||'').trim();
 if(!/^\d{1,16}$/.test(id)||!/^https?:$/.test(location.protocol))return;
 let pending=state.requests.get(id);
 if(!pending){pending=fetch('/api/catalogue?goodreadsId='+encodeURIComponent(id),{cache:'no-store',credentials:'same-origin'}).then(r=>r.ok?r.json():null).then(v=>v?.ok?v.book:null).catch(()=>null);if(state.requests.size>=100)state.requests.delete(state.requests.keys().next().value);state.requests.set(id,pending);pending.then(v=>{if(!v&&state.requests.get(id)===pending)state.requests.delete(id);});}
 pending.then(remote=>{if(!desc.isConnected||state.tokens.get(desc)!==token||!remote||String(remote.goodreadsId)!==id||!slAboutIdentityMatches(b,remote)||!slAboutHasDescription(remote.description)||remote.description.trim().length<120)return;
 if(slAboutHasDescription(b.description))return;
 sl991RenderSynopsis(desc,remote.description,b);
 });
}
