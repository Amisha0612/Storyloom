import {readFileSync,writeFileSync} from 'node:fs';
import {Script} from 'node:vm';
const runtime = function(){
 const home=document.getElementById('readingPage');if(!home)return;
 const E=(tag,cls,txt)=>{const n=document.createElement(tag);n.className=cls||'';if(txt)n.textContent=txt;return n};
 const hero=E('section','ll-hero'),copy=E('div','ll-copy'),art=E('div','ll-art'),date=E('small','ll-date'),heading=E('h1','ll-heading'),sub=E('p','','Your reading journey continues.'),action=E('button','ll-action','Find your next chapter ↗');
 action.type='button';action.onclick=()=>window.sw878Navigate('nextReads');copy.append(date,heading,sub,action);hero.append(copy,art);home.prepend(hero);
 let signature='';
 function paint(){if(!home.isConnected||home.hidden)return;let rows;try{rows=swRows()}catch{return}const now=new Date(),hour=now.getHours();heading.textContent=(hour<12?'Good morning':hour<18?'Good afternoon':'Good evening')+', reader.';date.textContent=now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric'}).toUpperCase()+' / THE LIVING LIBRARY';
 const active=rows.filter(r=>r.t.shelf==='currently-reading'),eligible=rows.filter(r=>swEligible(r)),finished=rows.filter(r=>r.t.shelf==='read').sort((a,b)=>String(b.t.finished||'').localeCompare(String(a.t.finished||'')));const picks=[...new Map([...active,...eligible,...finished].map(r=>[bookKey(r.b),r])).values()].slice(0,3);const key=JSON.stringify(picks.map(r=>bookKey(r.b)));if(key===signature)return;signature=key;art.replaceChildren();for(const r of picks){const b=E('button','ll-book');b.type='button';b.setAttribute('aria-label',r.b.title);b.innerHTML=coverPlaceholder(r.b,'M');b.onclick=()=>openBookDetails(encodeURIComponent(bookKey(r.b)));art.append(b)}if(!picks.length)art.append(E('div','ll-empty','Your story begins here.')); }
 let pending=false;const schedule=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;paint()})};new MutationObserver(schedule).observe(home,{childList:true,subtree:true,attributes:true,attributeFilter:['hidden']});paint();
};
const css=`
html body #readingPage{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,.8fr);gap:clamp(20px,4vw,48px)!important;align-items:start}
html body #readingPage[hidden]{display:none!important}
html body #readingPage>.ll-hero{grid-column:1/-1!important;order:-10000!important;position:relative;isolation:isolate;overflow:hidden;display:grid;grid-template-columns:1.1fr .9fr;align-items:center;min-height:330px;padding:clamp(24px,5vw,64px);background:#302b38;color:#fff5e7;border-radius:4px 70px 4px 4px;box-shadow:0 18px 42px #21192c24}
.ll-hero:before{content:'';position:absolute;inset:0;z-index:-1;background:radial-gradient(ellipse at 80% 20%,#ad716b66,transparent 55%),repeating-linear-gradient(120deg,transparent 0 4px,#ffffff03 4px 5px)}
.ll-date{letter-spacing:.18em;font-size:10px;color:#e4c7aa}.ll-heading{font:normal clamp(38px,5.5vw,78px)/.98 Georgia,serif!important;letter-spacing:-.06em;color:inherit!important;margin:20px 0!important}.ll-copy p{color:#e4c7aa!important}.ll-action{background:#e9d1ad!important;color:#302b38!important;border:0!important;border-radius:2px!important;padding:13px 20px!important}
.ll-art{display:flex;align-items:center;justify-content:center;min-height:230px;perspective:900px;padding:18px}.ll-book{width:38%;max-width:160px;flex-shrink:0;padding:0!important;border:0!important;background:none!important;box-shadow:12px 20px 30px #0006!important;border-radius:3px!important;transform:rotate(-12deg);transition:transform .35s ease;animation:ll-arrive .65s both}.ll-book:nth-child(2){transform:translateY(-20px) rotate(5deg);z-index:2;margin-inline:-8%;animation-delay:.09s}.ll-book:nth-child(3){transform:rotate(15deg);animation-delay:.18s}.ll-book:hover,.ll-book:focus-visible{transform:translateY(-24px) rotate(0);z-index:3}.ll-book img{width:100%!important;height:auto!important;display:block}.ll-empty{font:italic 30px Georgia;color:#e4c7aa}
html body #readingPage>#sl989-edition{display:none!important}
html body #readingPage>:is(.panel,.sl989-widget,.challenge-card){border:0!important;box-shadow:none!important;background:transparent!important;border-radius:0!important;padding:12px 0!important}
html body #readingPage .sw852-timer{background:#302b38!important;color:#fff5e7!important;border:0!important;border-radius:50% 50% 8px 8px!important;padding:32px 20px!important;text-align:center;display:flex;flex-direction:column;align-items:center;gap:16px}
html body #readingPage #sw852Clock{font:normal 44px Georgia!important;color:#fff5e7!important}
@keyframes ll-arrive{from{opacity:0;translate:0 24px}to{opacity:1;translate:0 0}}
@media(max-width:700px){html body #readingPage{grid-template-columns:minmax(0,1fr)}html body #readingPage>.ll-hero{grid-template-columns:1fr;padding:26px;min-height:0;border-radius:3px 40px 3px 3px}.ll-art{min-height:170px;padding:12px}.ll-book{max-width:105px}}
@media(prefers-reduced-motion:reduce){.ll-book{animation:none!important;transition:none!important}}
`;
const path='index.html',html=readFileSync(path,'utf8');if(!html.includes('id="living-library-cloud"')){const js='('+runtime.toString()+')();';new Script(js);writeFileSync(path,html.replace('</body>','<style id="living-library-cloud">'+css+'</style><script>'+js+'</script></body>'))}
