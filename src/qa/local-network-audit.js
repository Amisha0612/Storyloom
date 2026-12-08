// Paste into browser DevTools on localhost only. No outbound calls, body reads,
// authentication changes, or production requests. Reports counts, not query values.
(() => {
 if (!['localhost','127.0.0.1','[::1]'].includes(location.hostname)) throw Error('Localhost only');
 if (window.storyloomNetworkAudit) throw Error('Audit already running; call storyloomNetworkAudit.stop() first');
 const started=performance.now(), records=[], keys=new Map();
 const original=window.fetch;
 const safe=(u)=>{try{const x=new URL(u,location.href);if(x.origin!==location.origin||!x.pathname.startsWith('/api/'))return null;return x;}catch{return null;}};
 const label=x=>x.pathname.replace(/[a-f0-9]{32,}/gi,':id').replace(/\/history\/\d+/g,'/history/:revision');
 const collect=e=>{const x=safe(e.name);if(!x)return;const k=x.pathname+x.search;keys.set(k,(keys.get(k)||0)+1);records.push({route:label(x),bytes:e.transferSize||0,decoded:e.decodedBodySize||0,duration:e.duration});};
 const observer=new PerformanceObserver(list=>list.getEntries().filter(e=>e.startTime>=started).forEach(collect));observer.observe({type:'resource',buffered:true});
 const methods=new Map();
 function wrapped(input,init){const x=safe(typeof input==='string'||input instanceof URL?input:input?.url);if(x){const method=String(init?.method||input?.method||'GET').toUpperCase();const k=method+' '+label(x);methods.set(k,(methods.get(k)||0)+1);}return original.apply(this,arguments);}
 window.fetch=wrapped;
 const report=()=>{const groups={};for(const r of records){const g=groups[r.route]||={requests:0,transferBytes:0,decodedBytes:0,ms:0};g.requests++;g.transferBytes+=r.bytes;g.decodedBytes+=r.decoded;g.ms+=r.duration;}console.table(Object.entries(groups).map(([route,g])=>({route,...g,ms:Math.round(g.ms)})));console.table([...methods].map(([request,count])=>({request,count})));const duplicateRequests=[...keys.values()].reduce((sum,n)=>sum+Math.max(0,n-1),0);return {resourceRequests:records.length,duplicateRequests,transferBytes:records.reduce((n,r)=>n+r.bytes,0),note:'Repeated URLs include intentional reloads. Zero transfer can indicate cached responses. No request bodies collected.'};};
 window.storyloomNetworkAudit={report,stop(){observer.takeRecords().filter(e=>e.startTime>=started).forEach(collect);observer.disconnect();if(window.fetch===wrapped)window.fetch=original;const r=report();delete window.storyloomNetworkAudit;return r;}};
 console.log('Storyloom local network audit started. Run storyloomNetworkAudit.report() or .stop()');
})();
