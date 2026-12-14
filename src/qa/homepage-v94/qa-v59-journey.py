from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os,datetime,hashlib
root=Path(sys.argv[1]);here=Path(__file__).parent;raw=Path(os.getenv('SL_INDEX',str(root/'index.html'))).read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0]
w=int(os.getenv('SL_FLOW_WIDTH','390'));mode=os.getenv('SL_FLOW_MODE','dark');size=int(os.getenv('SL_FLOW_SIZE','25'));motion=os.getenv('SL_FLOW_MOTION','reduce');baseline=os.getenv('SL_BASELINE','0')=='1';shot=os.getenv('SL_FLOW_SHOT','0')=='1';r={'width':w,'mode':mode,'size':size,'motion':motion,'sourceSha256':hashlib.sha256(raw.encode()).hexdigest(),'checks':{},'errors':[]};c=r['checks']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'],timeout=15000)
 pg=b.new_page(viewport={'width':w,'height':850},color_scheme=mode,reduced_motion=motion,timezone_id='Asia/Kolkata',has_touch=w<500,is_mobile=w<500);pg.set_default_timeout(8000);pg.on('pageerror',lambda e:r['errors'].append(str(e)))
 try:
  ins=inject.replace('${seed}',seed).replace('${empty}',str(size==0).lower()).replace('${theme}',mode).replace("${theme==='dark'?'1':'0'}",'1' if mode=='dark' else '0')
  if size==0:ins=ins.replace('demo:true','demo:false').replace('sw8.qa.demoSandbox.shelfwise.tracker.v1','sw8.qa.shelfwise.tracker.v1').replace('data.books={}', 'data.books={};data.sessions=[];delete data.atlasReferenceDemo')
  elif size!=25:ins=ins.replace("local.setItem('sw8.qa.demoSandbox.shelfwise.tracker.v1',JSON.stringify(data));",f"data.libraryBase.books=data.libraryBase.books.slice(0,{size});local.setItem('sw8.qa.demoSandbox.shelfwise.tracker.v1',JSON.stringify(data));")
  if size:ins=ins.replace("local.setItem('sw8.qa.demoSandbox.shelfwise.tracker.v1',JSON.stringify(data));","data.sessions=[{id:'qa-midnight-1',date:'2026-12-12',minutes:10,pages:4},{id:'qa-midnight-2',date:'2026-12-13',minutes:20,pages:8}];local.setItem('sw8.qa.demoSandbox.shelfwise.tracker.v1',JSON.stringify(data));")
  html=raw.replace('<head>','<head><script>'+ins+'</script>',1);pg.route('**/*',lambda route:route.fulfill(status=200,content_type='text/html',body=html) if route.request.url=='http://storyloom.test/' else route.abort());pg.clock.set_fixed_time(datetime.datetime(2026,12,12,18,29,tzinfo=datetime.timezone.utc));pg.set_content(html,wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");R=pg.locator('#ll-new');pg.evaluate("document.documentElement.dataset.slMotion='high'")
  pg.wait_for_function('(size)=>swRows().length===size',arg=size);pg.wait_for_function('(size)=>document.querySelector("#ll-new").classList.contains("ll-first-time")===(size===0)',arg=size);c['noPageOverflow']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2');r['onboardingGeometry']=R.locator('.ll-first-impression').evaluate('e=>({hidden:e.hidden,display:getComputedStyle(e).display,rect:e.getBoundingClientRect().height})');c['firstReader']=R.locator('.ll-first-impression').is_visible()==(size==0)
  if shot:
   pg.evaluate('window.scrollTo(0,0)');pg.screenshot(path=str(here/'previews'/f'{"before" if baseline else "after"}-{w}-{mode}.png'),timeout=8000,animations='disabled');print('captured top',file=sys.stderr,flush=True)
  if size and w<=760:
   c['calendarHidden']=not R.locator('.ll-calendar').is_visible()
   c['actualDate']=pg.evaluate('localDateString()')=='2026-12-12';c['noTomorrow']=R.locator('.ll-calendar-day[data-date="2026-12-13"]').count()==0
   pg.wait_for_function("document.getElementById('slQuickActivityToday')?.textContent.includes('10 min · 4 pages today')");c['readingTodayBefore']=True
   def ledger():
    pg.evaluate("window.sw878Navigate('insights')");pg.wait_for_function("document.body.dataset.sw844Page==='insights'&&document.querySelectorAll('#sessionList .journal-entry').length>=2");pg.locator('#sessionList').evaluate("e=>{for(let n=e;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true}");entries=pg.locator('#sessionList .journal-entry').all_inner_texts();pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.body.dataset.sw844Page==='reading'");return entries
   entries=ledger();r['readingJourneyLedger']=entries;c['actualSession']=any('2026-12-12' in x and '4 pages' in x and '10 min' in x for x in entries);c['ledgerSecondDay']=any('2026-12-13' in x and '8 pages' in x and '20 min' in x for x in entries)
   pg.clock.set_fixed_time(datetime.datetime(2026,12,12,18,31,tzinfo=datetime.timezone.utc));pg.evaluate("window.dispatchEvent(new Event('focus'))");pg.wait_for_function("localDateString()==='2026-12-13'&&document.getElementById('slQuickActivityToday')?.textContent.includes('20 min · 8 pages today')");c['nextDay']=True;c['readingTodayAfter']=True
   c['todayActivity']=R.locator('.ll-calendar-day[data-date="2026-12-13"]').get_attribute('data-level') not in ('0',None)
   c['yesterdayActivity']=R.locator('.ll-calendar-day[data-date="2026-12-12"]').get_attribute('data-level') not in ('0',None)
   c['toastAboveDock']=pg.evaluate("()=>{const t=document.querySelector('#ll-home-action-toast'),d=document.querySelector('#sl40Dock');return t.hidden||t.getBoundingClientRect().bottom<=d.getBoundingClientRect().top+1}")
   shelf=R.locator('.ll-shelf-section');shelf.scroll_into_view_if_needed();pg.wait_for_timeout(200);y=pg.evaluate('scrollY');pg.locator('#sl40Dock [data-sl40-page="more"]').click();pg.locator('#sl40More [data-sl40-page="series"]').click();pg.wait_for_function("document.body.dataset.sw844Page==='series'");c['seriesOpened']=True;pg.evaluate('history.back()');pg.wait_for_function("document.body.dataset.sw844Page==='reading'");pg.wait_for_timeout(250);c['returned']=True;r['scroll']=[y,pg.evaluate('scrollY')];c['verticalScrollRetained']=abs(r['scroll'][0]-r['scroll'][1])<=3;c['navNotBusy']=pg.locator('.sw7-nav[data-nav-busy]').count()==0;c['noStaleToast']=not pg.locator('#ll-home-action-toast').is_visible();c['stillSameDay']=pg.evaluate('localDateString()')=='2026-12-13';c['noPageOverflowAfterReturn']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2');c['oneTimer']=R.locator('#slQuickActivity:visible').count()==1
  elif size:
   if not baseline:
    c['actualDate']=pg.evaluate('localDateString()')=='2026-12-12';c['noTomorrow']=R.locator('.ll-calendar-day[data-date="2026-12-13"]').count()==0
   day=R.locator('.ll-calendar-day[data-date="2026-12-12"]');day.scroll_into_view_if_needed();(day.tap() if w<500 else day.click());c['selected']=day.get_attribute('aria-pressed')=='true';r['dayBefore']=R.locator('.ll-calendar-detail').inner_text()
   if not baseline:
    c['actualSession']='10 min' in r['dayBefore'] and '4 pages' in r['dayBefore'];pg.wait_for_function("document.getElementById('slQuickActivityToday')?.textContent.includes('10 min · 4 pages today')");c['readingTodayBefore']=True
   if shot:pg.locator('.ll-rhythm-section').scroll_into_view_if_needed();pg.screenshot(path=str(here/'previews'/f'{"before" if baseline else "after"}-{w}-{mode}-ink.png'),timeout=8000,animations='disabled')
   pg.clock.set_fixed_time(datetime.datetime(2026,12,12,18,31,tzinfo=datetime.timezone.utc));pg.evaluate("window.dispatchEvent(new Event('focus'))");pg.wait_for_function("localDateString()==='2026-12-13'&&document.querySelector('.ll-calendar-day[data-date=\"2026-12-13\"]')");c['nextDay']=True
   nextDay=R.locator('.ll-calendar-day[data-date="2026-12-13"]');(nextDay.tap() if w<500 else nextDay.click());r['dayAfter']=R.locator('.ll-calendar-detail').inner_text()
   if not baseline:
    c['midnightSession']='20 min' in r['dayAfter'] and '8 pages' in r['dayAfter'];c['touchTarget']=nextDay.evaluate('e=>e.getBoundingClientRect().width>=24') if w<500 else True;pg.wait_for_function("document.getElementById('slQuickActivityToday')?.textContent.includes('20 min · 8 pages today')");c['readingTodayAfter']=True
    if w<500:c['toastAboveDock']=pg.evaluate("()=>{const t=document.querySelector('#ll-home-action-toast'),d=document.querySelector('#sl40Dock');return t.hidden||t.getBoundingClientRect().bottom<=d.getBoundingClientRect().top+1}")
   # Compare actual Reading Journey activity ledger, not just Home's timer summary.
   pg.evaluate("window.sw878Navigate('insights')");pg.wait_for_function("document.body.dataset.sw844Page==='insights'");pg.wait_for_function("document.querySelectorAll('#sessionList .journal-entry').length>=2");pg.locator('#sessionList').evaluate("e=>{for(let n=e;n;n=n.parentElement)if(n.tagName==='DETAILS')n.open=true}")
   ledger=pg.locator('#sessionList .journal-entry').all_inner_texts();r['readingJourneyLedger']=ledger
   c['journeyDay12']=any('2026-12-12' in text and '4 pages' in text and '10 min' in text for text in ledger)
   c['journeyDay13']=any('2026-12-13' in text and '8 pages' in text and '20 min' in text for text in ledger)
   pg.evaluate('history.back()');pg.wait_for_function("document.body.dataset.sw844Page==='reading'");c['returnFromJourney']=True

  else:
   first=R.get_by_role('button',name='Find your first book',exact=True);c['firstAction']=first.is_visible();first.click();c['firstBookForm']=pg.locator('#addBookBackdrop').is_visible()
 except Exception as e:r['error']=str(e)[:1500]
 r['passed']=bool(c) and all(c.values()) and not r['errors'] and 'error' not in r;print(json.dumps(r),flush=True);b.close()
sys.exit(not r['passed'])
