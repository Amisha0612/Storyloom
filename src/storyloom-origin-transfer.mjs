import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
import assert from 'node:assert/strict';
export const AUTHOR_FRESH_MS=24*60*60*1000;
// Old saved pages can be reused only if both existing provider cursors prove the page was reached.
export function authorPageReady(value,page){
 if(!value?.ok||!value.rows?.length||value.authorPageComplete===false)return false;
 return ['Open Library','Google Books'].every(name=>{const cursor=value.cursors?.[name];return cursor&&(cursor.done===true||Number.isSafeInteger(cursor.next)&&cursor.next>=page+1)});
}
export function patchClient(html){
 let h=html;
 function replace(a,b){assert.equal(h.split(a).length,2,'Origin-transfer anchor: '+a.slice(0,150));h=h.replace(a,()=>b);}
 replace('function get(q,author=false,page=0){prune();const e=entries[key(q,author,page)];return e?{...e.value,cached:true}:null;}', 'function get(q,author=false,page=0,maxAge=ttl){prune();const e=entries[key(q,author,page)];return e&&now()-e.at<maxAge?{...e.value,cached:true}:null;}');
 replace("cursors:result.cursors||null,status:''", "cursors:result.cursors||null,authorPageComplete:result.authorPageComplete,status:''");
 replace('window.slCatalogueCached=(q,author=false,page=0)=>slPersistedSearch.get(q,author,page);', authorPageReady.toString()+"\nfunction slFreshCatalogue(q,author,page){const cached=slPersistedSearch.get(q,author,page,author?86400000:undefined);return author&&navigator.onLine&&!authorPageReady(cached,page)?null:cached;}\nwindow.slCatalogueCached=(q,author=false,page=0)=>navigator.onLine?slFreshCatalogue(q,author,page):slPersistedSearch.get(q,author,page);");
 replace('window.slCatalogueSearch=async(q,signal,author=false,page=0,cursors=null)=>{','window.slCatalogueSearch=async(q,signal,author=false,page=0,cursors=null,refresh=false)=>{');
 replace('const cached=slPersistedSearch.get(q,author,page);if(cached?.rows?.length&&!author)return cached;', 'const cached=refresh?null:slFreshCatalogue(q,author,page);if(cached?.rows?.length)return cached;');
 replace('JSON.stringify([String(q).trim().toLowerCase(),author,page,cursors])','JSON.stringify([String(q).trim().toLowerCase(),author,page,cursors,refresh])');
 replace("const p=new URLSearchParams({q,mode:author?'author':'all',page:String(page)});", "const p=new URLSearchParams({q,mode:author?'author':'all',page:String(page),view:'list'});if(refresh)p.set('refresh','1');");
 replace("fetch('/api/catalogue?'+p,{signal:ctl.signal,credentials:'same-origin',cache:'no-store'})", "fetch('/api/catalogue?'+p,{signal:ctl.signal,credentials:'omit',cache:refresh?'no-store':'default'})");
 // Mark failures in either author provider as incomplete, so the next normal search retries them.
 replace('cursors:extra.cursors||result.cursors};}}', 'cursors:extra.cursors||result.cursors};}if(author){if(extra?.cursors)result.cursors=extra.cursors;result.authorPageComplete=!!extra&&!!extra.cursors&&!/unavailable/i.test(extra.status||\'\')&&authorPageReady({...result,authorPageComplete:true},page);}}');
 replace('async function sl47SearchOnline(q,append=false){','async function sl47SearchOnline(q,append=false,refresh=false){');
 replace('window.slCatalogueSearch(query,ctl.signal,authorMode,page,append?sl58Cursors:null)','window.slCatalogueSearch(query,ctl.signal,authorMode,page,append?sl58Cursors:null,refresh)');
 replace("'secondary',()=>sl47SearchOnline(q));search.disabled=pending;", "'secondary',()=>sl47SearchOnline(q,false,sl63gAutoAttempted));search.disabled=pending;");
 // The cached author page is a completed search, not a failed retry.
 replace("(sl47Remote.length?'Refresh online books':'Retry online search')", "((sl47Remote.length||cached?.rows?.length)?'Refresh online books':'Retry online search')");
 // Collection fallback search is also a list consumer; the indexed collection endpoint is already projected.
 replace("{q:query,mode:'subject',expand:'0',page:String(state.page)}", "{q:query,mode:'subject',expand:'0',page:String(state.page),view:'list'}");
 // Fetch exact work details on open before falling back to the existing Goodreads/title match.
 const start=h.indexOf('async function sl26SharedSynopsis('),end=h.indexOf('async function sl26OpenLibrarySynopsis(',start);assert(start>=0&&end>start);
 let detail=h.slice(start,end);assert.equal(detail.split('let hit=null;if(').length,2);
 detail=detail.replace('let hit=null;if(', "let hit=null,exactWork=null;if(b.workId){const d=await fetchJSON('/api/catalogue?workId='+encodeURIComponent(b.workId));if(d?.book?.workId===b.workId&&slAboutIdentityMatches(b,d.book)){exactWork=d.book;hit=select([exactWork]);}}if(!hit&&");
 assert.equal(detail.split('if(!hit)return null;return {description:').length,2,'Full source detail anchor');
 detail=detail.replace('if(!hit)return null;return {description:', 'if(!hit&&!exactWork)return null;hit=hit||exactWork;return {...hit,description:');
 h=h.slice(0,start)+detail+h.slice(end);
 // Restore the existing collapsed credits disclosure only inside opened public book details.
 replace("sl991RenderSynopsis(about,synopsis||'',book);}", "sl991RenderSynopsis(about,synopsis||'',book);if(!b.owned){const extra=(Array.isArray(info?.metadataLinks)?info.metadataLinks:[]).map(x=>[x.source,x.url]);const evidence=[info?.descriptionEvidence,info?.coverEvidence].filter(Boolean).map(x=>[x.kind||'Catalogue source',x.url||x.source]);slBookSourceCredits(actions,[...links,...extra,...evidence]);}}");
 for(const m of h.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi))if((m[2].includes('slFreshCatalogue')||m[2].includes('async function sl47SearchOnline(')||m[2].includes('async function sl26SharedSynopsis(')||m[2].includes('async function slCollectionCatalogueLoad('))&&!/type=["']module/.test(m[1]))new Script(m[2]);
 return h;
}
if(process.argv[1]&&new URL(import.meta.url).pathname===process.argv[1]){
 const file='index.html';writeFileSync(file,patchClient(readFileSync(file,'utf8')));console.log('Origin-transfer client policy applied');
}
