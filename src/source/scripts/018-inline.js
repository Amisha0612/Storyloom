
window.addEventListener('online',()=>{for(const el of document.querySelectorAll('.cover-placeholder[data-cover]')){if(!el.getClientRects().length)continue;const key=coverKey(el);if(typeof coverCache[key]==='string'&&coverCache[key].startsWith('!'))delete coverCache[key];delete el.dataset.loaded;coverSeen.delete(el)}hydrateCovers(document)});
