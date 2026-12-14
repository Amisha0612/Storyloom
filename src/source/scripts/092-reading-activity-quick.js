/* Storyloom quick reading activity: one manual timer, one PDF session ledger. */
(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const update=(el,value)=>{if(el&&el.textContent!==value)el.textContent=value;};
  const fmt=ms=>{const s=Math.max(0,Math.floor((Number(ms)||0)/1000));return [Math.floor(s/3600),Math.floor(s/60)%60,s%60].map(n=>String(n).padStart(2,'0')).join(':');};
  function btn(label,id,handler){const b=document.createElement('button');b.type='button';b.className='secondary smallbtn';b.id=id;b.textContent=label;b.addEventListener('click',handler);return b;}
  function el(tag,id,label){const e=document.createElement(tag);if(id)e.id=id;if(label)e.textContent=label;return e;}
  function pdfState(){try{const s=typeof pdfSession!=='undefined'?pdfSession:null;const doc=typeof pdfDoc!=='undefined'?pdfDoc:null;const book=s&&typeof sw833VisibleBooks==='function'&&sw833VisibleBooks().find(b=>bookKey(b)===s.id);return {doc,s,book,active:!!(doc&&s&&book&&typeof sw890Active==='function'&&sw890Active()),idle:typeof sw890Input==='number'&&performance.now()-sw890Input>=120000};}catch{return {doc:null,s:null,book:null,active:false,idle:false};}}
  function clickOriginal(id){const b=$(id);if(b&&!b.disabled)b.click();}
  function mirror(id,original,blocked=false){const b=$(id),a=$(original);if(!b)return;b.disabled=!a||a.disabled||blocked;if(a)update(b,a.textContent);}
  function activeManual(){return $('sw852Toggle')?.textContent.trim()==='Pause';}
  function today(){try{const day=localDateString(),sessions=trackerData.sessions||[];return sessions.reduce((a,s)=>{if(s.date===day){a.min+=Math.max(0,Number(s.minutes)||0);a.pages+=Math.max(0,Number(s.pages)||0);}return a;},{min:0,pages:0});}catch{return {min:0,pages:0};}}
  function render(){
    const p=pdfState();
    if(p.active&&activeManual())clickOriginal('sw852Toggle');
    const t=today();update($('slQuickActivityToday'),t.min+' min · '+t.pages+' pages today');
    update($('slQuickActivityClock'),$('sw852Clock')?.textContent||'00:00:00');
    update($('slQuickActivityStatus'),$('sw852Status')?.textContent||'Ready to read');
    mirror('slQuickActivityToggle','sw852Toggle',p.active);mirror('slQuickActivityLog','sw852Log',p.active);mirror('slQuickActivityReset','sw852Reset');
    const add=$('slQuickActivityAdd');if(add)add.disabled=p.active;
    const panel=$('slPdfActivity');if(panel)panel.hidden=!p.doc;
    if(p.doc){
      update($('slPdfActivityClock'),fmt(p.s?.activeMs));
      update($('slPdfActivityPages'),Math.max(0,Number(p.s?.pages)||0)+' pages');
      update($('slPdfActivityStatus'),!p.book?'Select a library book to track activity.':p.s?.ended?'Session ended':p.s?.paused?'Session paused':!p.active?'Tracking paused while away':p.idle?'Idle · resumes on interaction':'Automatically logging reading activity');
      const b=$('slPdfActivitySave'),toggle=$('slPdfActivityToggle'),end=$('slPdfActivityEnd');if(b)b.disabled=!p.book||!p.s;if(toggle){toggle.disabled=!p.book||!p.s;update(toggle,p.s?.ended?'Start session':p.s?.paused?'Resume':'Pause');}if(end)end.disabled=!p.book||!p.s||!!p.s.ended;
    }
  }

  let observedNav=null,navObserver=null;
  function openReadingActivity(event){
    event?.preventDefault();
    if(typeof window.sw878Navigate==='function')window.sw878Navigate('insights');
    else document.querySelector('.tab[data-tab="insights"]')?.click();
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      const journey=$('insightsPage');
      const clock=$('sw852Clock');
      const section=clock&&journey?.contains(clock)?(clock.closest('details.sw931-group')||clock.closest('details')||clock.closest('.sw930-activity')||clock.closest('.sw852-timer')):null;
      if(!section)return;
      for(let n=section;n&&n!==journey;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
      for(let n=clock;n&&n!==section;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true;
      const heading=section.querySelector(':scope > summary')||section;
      heading.scrollIntoView({block:'start',behavior:'instant'});
      if(heading.tagName==='SUMMARY')heading.focus({preventScroll:true});
    }));
  }
  function mountDashboardActivity(home){
    const p=el('details','slQuickActivity');p.className='sl-dashboard-activity';const summary=el('summary');summary.append(el('strong',null,'Reading session'),el('span','slQuickActivityClock','00:00:00'),el('small','slQuickActivityToday','0 min · 0 pages today'));const body=el('div');body.className='sl-quick-activity-body';const status=el('small','slQuickActivityStatus','Ready to read');const actions=el('div');actions.className='sl-quick-activity-actions';actions.append(btn('Start','slQuickActivityToggle',()=>{if(!pdfState().active)clickOriginal('sw852Toggle');render();}),btn('Log','slQuickActivityLog',()=>{if(!pdfState().active)clickOriginal('sw852Log');render();}),btn('Reset','slQuickActivityReset',()=>{clickOriginal('sw852Reset');render();}),btn('Add session','slQuickActivityAdd',()=>{if(!pdfState().active&&typeof openSession==='function')openSession();render();}));body.append(status,actions);p.append(summary,body);const bar=home.querySelector('.sw36-homebar');if(bar)bar.after(p);else home.prepend(p);
  }
  function installHomeShortcut(){
    const home=$('readingPage');if(!home)return;
    if(!$('slQuickActivity'))mountDashboardActivity(home);
    const nav=home.querySelector('.sw871-chapters');if(!nav)return;
    const button=nav.querySelector('#slHomeReadingActivityJump')||Array.from(nav.querySelectorAll('button')).find(b=>/notes(?:\s*&\s*highlights)?\s*$/i.test(b.textContent.trim()))||nav.querySelector('button:last-child');
    if(!button)return;
    button.id='slHomeReadingActivityJump';
    const prefix=button.textContent.trim().match(/^\d+\s*\/\s*/)?.[0]||'';
    const label=prefix+'Reading activity';
    if(button.textContent!==label)button.textContent=label;
    button.setAttribute('aria-label','Open Reading Activity in Reading Journey');
    button.removeAttribute('title');
    button.onclick=openReadingActivity;
    if(observedNav!==nav){
      navObserver?.disconnect();
      observedNav=nav;
      navObserver=new MutationObserver(()=>installHomeShortcut());
      navObserver.observe(nav,{childList:true,characterData:true,subtree:true});
    }
    // The Home page has a single shortcut rather than duplicate timer or log controls.
    const header=home.querySelector('.sectionhead');
    const log=header&&Array.from(header.querySelectorAll('button')).find(b=>/^\s*[+＋]?\s*Log reading session\s*$/i.test(b.textContent));
    if(log)log.hidden=true;
  }

  function mount(){
    installHomeShortcut();
    const pdf=$('pdfReaderPage');const bar=pdf?.querySelector('.pdf-controls');if(bar&&!$('slPdfActivity')){
      const p=el('div','slPdfActivity');p.className='sl-quick-pdf-activity';p.hidden=true;
      const info=el('div');info.className='sl-quick-pdf-info';info.append(el('strong','slPdfActivityClock','00:00:00'),el('span','slPdfActivityPages','0 pages'),el('small','slPdfActivityStatus','Automatically logging reading activity'));
      const action=kind=>{const result=slPdfActivityAction(kind);const note=$('slPdfActivityFeedback');if(note){note.textContent=result.message;note.dataset.result=result.ok?'ok':'error';}if(result.ok){try{renderReadingHub();renderInsights();renderBookActivity();}catch(e){console.warn('Reading activity saved; view refresh unavailable.');}}render();};
      const controls=el('div');controls.className='sl-pdf-session-controls';
      const toggle=btn('Pause','slPdfActivityToggle',()=>action(pdfState().s?.paused||pdfState().s?.ended?'resume':'pause'));
      const save=btn('Save activity','slPdfActivitySave',()=>action('save'));
      const end=btn('End session','slPdfActivityEnd',()=>action('end'));const feedback=el('small','slPdfActivityFeedback');feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
      controls.append(toggle,save,end);p.append(info,controls,feedback);bar.after(p);
    }
    render();
  }
  const css='#slQuickActivity{padding:12px 15px;margin:0 0 14px;border:1px solid var(--line);border-radius:14px}#slQuickActivity>summary{cursor:pointer;display:flex;flex-wrap:wrap;align-items:center;gap:8px 13px;list-style:none}#slQuickActivity>summary::-webkit-details-marker{display:none}#slQuickActivity>summary:after{content:"⌄";margin-left:auto}#slQuickActivity[open]>summary:after{content:"⌃"}#slQuickActivityToday,#slQuickActivityStatus,#slPdfActivityStatus{color:var(--muted);font-size:.79rem}#slQuickActivityClock,#slPdfActivityClock{font-variant-numeric:tabular-nums;font-weight:600}.sl-quick-activity-body{display:grid;gap:8px;margin-top:12px}.sl-quick-activity-actions,.sl-quick-pdf-info{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px}#slPdfActivity{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:6px 12px;padding:7px 10px;margin:5px 0 8px;border:1px solid var(--line);border-radius:10px;font-size:.82rem}#slPdfActivity[hidden]{display:none!important}#slPdfActivitySave{min-height:34px}.sl-pdf-session-controls{display:flex;gap:7px;flex-wrap:wrap;align-items:center}.sl-pdf-session-controls button{min-height:38px}#slPdfActivityFeedback{flex-basis:100%;color:var(--muted);font-size:.79rem;min-height:0}#slPdfActivityFeedback:empty{display:none}#slPdfActivityFeedback[data-result=error]{color:var(--ink)}#sl63vPdfText{display:none!important}@media(max-width:600px){.sl-pdf-session-controls{width:100%}.sl-pdf-session-controls button{flex:1 1 auto;min-height:44px}}@media(max-width:600px){#slQuickActivity{padding:10px 12px}#slQuickActivity>summary{gap:4px 8px;font-size:.86rem}#slQuickActivityToday{flex-basis:auto}#slPdfActivity{padding:5px 8px}#slPdfActivityStatus{max-width:100%;flex-basis:100%}.sl-quick-activity-actions>button{min-height:40px}}';
  function init(){if(!$('slQuickActivityStyle')){const style=el('style','slQuickActivityStyle');style.textContent=css;document.head.append(style);}mount();setInterval(render,500);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();