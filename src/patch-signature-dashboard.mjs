import {readFileSync,writeFileSync,readdirSync} from 'node:fs';import assert from 'node:assert/strict';
const js='source/scripts/091-inline.js',css='source/styles/057-sl63i-onboarding-style.css';
for(const f of ['source/template.html',...readdirSync('source/scripts').filter(x=>x.endsWith('.js')).map(x=>'source/scripts/'+x)]){
 const s=readFileSync(f,'utf8');const re=/(?:customi[sz]e (?:your |the )?(?:home|dashboard)|dashboard (?:sections|widgets|layout)|home(?:Sections|Widgets|Cards|Layout|Prefs)|dashboard(?:Sections|Widgets|Cards|Layout|Prefs))/gi;let m,n=0;while((m=re.exec(s))&&n++<5)console.log('HOME_CUSTOM_SOURCE',f,s.slice(Math.max(0,m.index-160),m.index+300).replace(/\s+/g,' '));
}
const code=String.raw`
;(()=>{if(typeof window==='undefined'||typeof document==='undefined'||window.slSignatureHome)return;window.slSignatureHome=true;
const D=document,quotes=[
['Romance','Somewhere between the last word and the first kiss, the world learned to be quiet.'],
['Fantasy','The moon kept her secrets, but the forest knew every name she had forgotten.'],
['Longing','He was the chapter she kept returning to, even after she knew every line.'],
['Adventure','Beyond the map, the stars were still waiting to be named.'],
['Love','She did not need a grand gesture. She needed someone who stayed when the story grew complicated.'],
['Mystery','Every locked door had a story; the dangerous ones had an audience.'],
['Magic','The spell was not in the words, but in the courage it took to speak them.'],
['Romance','Their silences were the only conversations neither wanted to end.'],
['Wonder','An ordinary afternoon can hold an entire kingdom, if you open the right book.'],
['Bittersweet','Some endings are little lanterns we carry into the next beginning.'],
['Fantasy','The crown was made of gold; the kingdom was held together by promises.'],
['Yearning','If love were a language, she had learned his in the spaces between sentences.'],
['Adventure','She took the road that the old stories had warned her about, and found a new story of her own.'],
['Found family','Home was not a place on the map anymore. It was the people who knew her favorite stories.'],
['Slow burn','They spent a hundred pages pretending not to notice what the reader knew by page one.'],
['Mystery','The truth had been sitting at the table all evening, dressed as an ordinary guest.'],
['Romance','He remembered the small things; she began to understand that they were the large ones.'],
['Fantasy','Somewhere a dragon slept, and a girl with a borrowed sword decided not to be afraid.'],
['Dreams','Night left its dreams folded between the pages.'],
['Love','To be understood without explaining every chapter is a rare kind of tenderness.'],
['Adventure','The door opened. The world, which had been waiting patiently, began.'],
['Bittersweet','She saved the letter, not because she wanted the past back, but because it had once been beautiful.'],
['Romance','A thousand little moments made a love story neither had meant to write.'],
['Magic','The stars were not answers. They were invitations.'],
['Mystery','The smallest clue had the longest shadow.'],
['Comfort','Rain on the windows, tea on the table, and a story that asked nothing but a little time.'],
['Romance','He smiled as though she had just rewritten the ending.'],
['Fantasy','The library held more worlds than the sky held stars.'],
['Longing','There are names the heart reads differently from the rest of the page.'],
['Adventure','The first step was a question. The journey was its answer.'],
['Love','Even in another universe, she thought, they would have found the same bookshop.']];
const el=(tag,txt,cls)=>{const n=D.createElement(tag);if(txt!=null)n.textContent=txt;if(cls)n.className=cls;return n};
function nav(route){if(typeof window.sw878Navigate==='function')window.sw878Navigate(route);}
function search(){const input=D.querySelector('#slHomeGlobalSearch input[type="search"],#slHomeGlobalSearch input');if(input&&input.getClientRects().length){input.scrollIntoView({block:'center',behavior:'smooth'});input.focus();return;}if(typeof openAddBook==='function')openAddBook();else nav('books');}
function mount(){const home=D.getElementById('readingPage');if(!home||D.getElementById('slSignatureDashboard'))return;
const profile=typeof swProfile!=='undefined'?String(swProfile.id||'local')+(swProfile.demo?'.demo':''):'local';const key='storyloom.signature.home.v1.'+profile;const defaults={hero:true,shortcuts:true,quote:true,series:true};let prefs={...defaults};try{const saved=JSON.parse(localStorage.getItem(key)||'{}');for(const k of Object.keys(defaults))if(typeof saved[k]==='boolean')prefs[k]=saved[k];}catch{}
const root=el('section',null,'sl-signature-home');root.id='slSignatureDashboard';root.setAttribute('aria-label','Discover your next story');
const hero=el('section',null,'sl-signature-hero');hero.append(el('div','A READING LIFE, WELL WOVEN','sl-signature-kicker'),el('h2','Find your next obsession.'),el('p','Discover stories that suit your mood, check whether a series is ready to binge, and build a reading life that feels like yours.'));
const actions=el('div',null,'sl-signature-actions');function btn(label,fn,cls){const b=el('button',label,cls);b.type='button';b.addEventListener('click',fn);return b;}actions.append(btn('Find my next read',()=>nav('discover'),'sl-signature-primary'),btn('Find a book',search,'secondary'));hero.append(actions);
const chips=el('div',null,'sl-signature-chips');for(const label of ['Series-aware discovery','Tropes & moods','Read at your pace'])chips.append(el('span',label));hero.append(chips);
const shortcuts=el('section',null,'sl-signature-section');shortcuts.append(el('h3','Your shortcuts'));const grid=el('div',null,'sl-signature-shortcuts');
for(const [icon,label,detail,fn] of [['✦','Discover','Find your next read',()=>nav('discover')],['⌕','Find a book','Search the catalogue',search],['▤','My library','Your books and shelves',()=>nav('books')],['↳','Series','Check reading order',()=>nav('series')],['☷','Reading queue','Plan what comes next',()=>nav('personalQueue')],['▱','PDF reader','Return to your pages',()=>nav('pdfReader')],['◈','Reading DNA','Understand your taste',()=>nav('dna')],['◷','Reading journey','See your progress',()=>nav('insights')]]){const b=btn('',fn,'secondary sl-signature-shortcut');const ico=el('span',icon,'sl-signature-icon');ico.setAttribute('aria-hidden','true');const copy=el('span',null,'sl-signature-shortcut-copy');copy.append(el('strong',label),el('small',detail));b.append(ico,copy);grid.append(b);}shortcuts.append(grid);
const series=el('section',null,'sl-signature-section sl-signature-series');series.append(el('div','YOUR NEXT-READ ADVANTAGE','sl-signature-kicker'),el('h3','Read the story. Not the waiting list.'),el('p','Explore standalone and completed-series options in Discover. Check series status and reading order before committing to a new world.'));const row=el('div',null,'sl-signature-actions');row.append(btn('Explore next reads',()=>nav('discover'),'secondary'),btn('Check my series',()=>nav('series'),'secondary'));series.append(row);
const quote=el('section',null,'sl-signature-section sl-signature-quote');quote.append(el('div','A LINE FOR TODAY','sl-signature-kicker'));const q=el('blockquote'),genre=el('small',null,'sl-signature-quote-credit');quote.append(q,genre);function setQuote(){const now=new Date(),day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000);const item=quotes[((day%quotes.length)+quotes.length)%quotes.length];q.textContent='“'+item[1]+'”';genre.textContent=item[0]+' · Original Storyloom lines';}setQuote();D.addEventListener('visibilitychange',()=>{if(!D.hidden)setQuote();});
const modules={hero,shortcuts,series,quote};for(const x of Object.values(modules))root.append(x);
const custom=el('details',null,'sl-signature-custom');custom.append(el('summary','Customize new dashboard sections'));const opts=el('div',null,'sl-signature-options');for(const [k,label] of [['hero','Discovery spotlight'],['shortcuts','Visible shortcuts'],['series','Next-read advantage'],['quote','Quote of the day']]){const lab=el('label'),box=el('input');box.type='checkbox';box.checked=prefs[k];modules[k].hidden=!prefs[k];box.addEventListener('change',()=>{prefs[k]=box.checked;modules[k].hidden=!box.checked;try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}});lab.append(box,D.createTextNode(label));opts.append(lab);}custom.append(opts);root.append(custom);home.prepend(root);
}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
`;
const style=String.raw`
#readingPage.sl63i-empty>#slSignatureDashboard{display:block!important}
.sl-signature-home{display:grid;gap:14px;margin:0 0 20px;min-width:0;color:var(--ink)}
.sl-signature-home>[hidden]{display:none!important}
.sl-signature-hero,.sl-signature-section,.sl-signature-custom{border:1px solid var(--line);border-radius:18px;background:var(--paper);padding:clamp(16px,3vw,27px);box-sizing:border-box;min-width:0}
.sl-signature-hero{background:linear-gradient(125deg,color-mix(in srgb,var(--paper) 84%,#ab7fcf),var(--paper) 67%,color-mix(in srgb,var(--paper) 87%,#d7a46a));position:relative;overflow:hidden}
.sl-signature-kicker{color:var(--muted);font-size:11px;font-weight:750;letter-spacing:.13em;margin-bottom:9px}
.sl-signature-hero h2{font:clamp(30px,5vw,49px)/1.08 Georgia,serif;color:var(--ink);margin:0 0 12px;letter-spacing:-.025em}
.sl-signature-home h3{font-size:19px;margin:0 0 10px;color:var(--ink)}
.sl-signature-home p{font-size:14px;line-height:1.55;color:var(--muted);max-width:68ch;margin:0 0 16px}
.sl-signature-actions{display:flex;flex-wrap:wrap;gap:9px;margin:8px 0}.sl-signature-actions button{min-height:42px;white-space:normal;padding:10px 15px}
.sl-signature-chips{display:flex;flex-wrap:wrap;gap:7px;margin-top:16px}.sl-signature-chips span{font-size:11px;font-weight:650;border:1px solid var(--line);border-radius:99px;padding:6px 10px;color:var(--ink);background:var(--paper)}
.sl-signature-shortcuts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
.sl-signature-shortcut{display:flex!important;align-items:center;justify-content:flex-start!important;gap:9px;min-height:68px;text-align:left!important;padding:10px!important;min-width:0;width:100%;white-space:normal!important;border:1px solid var(--line)!important;border-radius:12px}
.sl-signature-icon{font-size:21px;min-width:24px;text-align:center;color:var(--ink)}.sl-signature-shortcut-copy{display:grid;gap:3px;min-width:0}.sl-signature-shortcut-copy strong{font-size:13px;color:var(--ink)}.sl-signature-shortcut-copy small{font-size:11px;line-height:1.3;color:var(--muted)}
.sl-signature-quote{background:linear-gradient(110deg,color-mix(in srgb,var(--paper) 91%,#d7a46a),var(--paper));}.sl-signature-quote blockquote{font:clamp(19px,3vw,25px)/1.5 Georgia,serif;font-style:italic;color:var(--ink);margin:8px 0 12px;padding:0;border:0;max-width:65ch}.sl-signature-quote-credit{font-size:12px;color:var(--muted)}
.sl-signature-custom{padding:13px 16px}.sl-signature-custom summary{cursor:pointer;font-weight:600;font-size:13px}.sl-signature-options{display:flex;flex-wrap:wrap;gap:12px;padding-top:12px}.sl-signature-options label{display:flex;align-items:center;gap:6px;font-size:12px}.sl-signature-options input{width:auto;min-width:16px}
@media(max-width:760px){.sl-signature-shortcuts{grid-template-columns:repeat(2,minmax(0,1fr))}.sl-signature-hero,.sl-signature-section{padding:15px;border-radius:15px}.sl-signature-home{gap:10px}.sl-signature-actions button{flex:1 1 130px}.sl-signature-shortcut{min-height:63px}.sl-signature-home h3{font-size:17px}}
`;
let s=readFileSync(js,'utf8'),c=readFileSync(css,'utf8');assert(!s.includes('slSignatureHome'),'Duplicate signature dashboard');writeFileSync(js,s+'\n'+code+'\n');writeFileSync(css,c+'\n'+style+'\n');console.log('SIGNATURE_DASHBOARD_PATCHED');
