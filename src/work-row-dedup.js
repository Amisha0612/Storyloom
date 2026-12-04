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
