#!/usr/bin/env python3
"""Exercise real Home handlers and the accessible, bounded feedback surface."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0]
w=int(os.getenv('SL_TOAST_WIDTH','1280'));mode=os.getenv('SL_TOAST_MODE','dark');empty=os.getenv('SL_TOAST_EMPTY','0')=='1';r={'width':w,'mode':mode,'empty':empty,'checks':{},'errors':[]};c=r['checks']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'],timeout=10000)
 pg=b.new_page(viewport={'width':w,'height':850},color_scheme=mode,reduced_motion='reduce');pg.route('**/*',lambda route:route.abort());pg.set_default_timeout(10000);pg.on('pageerror',lambda e:r['errors'].append(str(e)))
 try:
  ins=inject.replace('${seed}',seed).replace('${empty}',str(empty).lower()).replace('${theme}',mode).replace("${theme==='dark'?'1':'0'}",'1' if mode=='dark' else '0')
  if empty:ins=ins.replace('demo:true','demo:false').replace('sw8.qa.demoSandbox.shelfwise.tracker.v1','sw8.qa.shelfwise.tracker.v1').replace('data.books={}', 'data.books={};data.sessions=[];delete data.atlasReferenceDemo')
  pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");R=pg.locator('#ll-new');T=pg.locator('#ll-home-action-toast');
  def text():return T.inner_text().strip()
  def expect_message(message):
   pg.wait_for_function("m=>document.querySelector('#ll-home-action-toast')?.textContent.includes(m)",arg=message);return message in text() and T.is_visible()
  def geometry():return T.evaluate('e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&r.left>=0&&r.right<=innerWidth+1&&r.top>=0&&r.bottom<=innerHeight+1&&s.pointerEvents==="none"&&s.animationName==="none"}')
  c['singleStatus']=T.count()==1 and T.get_attribute('role')=='status' and T.get_attribute('aria-live')=='polite';c['initiallyHidden']=not T.is_visible()
  def quiet():
   pg.wait_for_timeout(150);return not T.is_visible()
  if empty:
   R.get_by_role('button',name='Find your first book',exact=True).click();c['firstBookForm']=pg.locator('#addBookBackdrop').is_visible();c['firstBookQuiet']=quiet();c['noFalseSave']='saved' not in text().lower();c['oneToast']=T.count()==1;c['accessibleStatus']=T.get_attribute('aria-live')=='polite'
  else:
   for chapter in ('Reading','Up next','Finished'):
    button=R.get_by_role('button',name=chapter,exact=True);button.click();c['chapter'+chapter]=button.get_attribute('aria-pressed')=='true';c['quietChapter'+chapter]=quiet();c['chapterFocus'+chapter]=pg.evaluate("document.activeElement===document.querySelector('.ll-journal-tabs [aria-pressed=true]')") or chapter=='Reading'
   R.get_by_role('button',name='Up next',exact=True).click();n=R.locator('.ll-v43-next');prior=R.locator('.ll-journal-right h2').inner_text();n.click();c['nextBookChanged']=R.locator('.ll-journal-right h2').inner_text()!=prior;c['nextQuiet']=quiet();c['nextFocus']=pg.evaluate("document.activeElement.matches('.ll-v43-next')")
   lane=R.locator('.ll-v40-lane:not(:disabled)').first;lane.click();c['recommendationSelected']=R.get_by_role('button',name='Up next',exact=True).get_attribute('aria-pressed')=='true';c['recommendationQuiet']=quiet()
   if w<=760:
    R.locator('.ll-rhythm-section .ll-v51-section-link').wait_for(state='visible');c['calendarHidden']=not R.locator('.ll-calendar').is_visible();R.locator('.ll-rhythm-section .ll-v51-section-link').click();pg.wait_for_function("document.body.dataset.sw844Page==='insights'");c['insightsOpened']=True;c['calendarQuiet']=quiet();pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.body.dataset.sw844Page==='reading'")
   else:
    cal=R.locator('.ll-calendar-day').first;cal.click();c['dateSelected']=cal.get_attribute('aria-pressed')=='true';c['calendarQuiet']=quiet()
   pg.evaluate('window.slLivingCustomize()');D=pg.locator('.ll-custom-dialog');c['customizationQuiet']=quiet();check=D.locator('[data-ll-custom=journal] input');before=check.is_checked();check.click();c['prefsFeedback']=expect_message('Dashboard preferences saved') and T.get_attribute('data-kind')=='success' and check.is_checked()!=before;c['modalVisible']=T.evaluate("e=>e.closest('dialog')?.open===true") and geometry();check.click();c['prefsRestored']=check.is_checked()==before;pg.wait_for_timeout(4400);c['autoDismiss']=not T.is_visible();D.get_by_role('button',name='Show all',exact=True).click();pg.wait_for_timeout(4400);D.get_by_role('button',name='Show all',exact=True).click();c['noOpQuiet']=quiet();D.get_by_role('button',name='Done',exact=True).click();c['closeQuiet']=quiet()
   R.get_by_role('button',name='Reading',exact=True).click();fav=R.locator('.ll-fav-button');before=fav.get_attribute('aria-pressed');fav.click();after=fav.get_attribute('aria-pressed');c['favouriteVerified']=before!=after and expect_message('Added to favourites' if after=='true' else 'Removed from favourites') and T.get_attribute('data-kind')=='success';c['fitAndReducedMotion']=geometry();fav.click();c['favouriteRestored']=fav.get_attribute('aria-pressed')==before;c['oneToast']=T.count()==1
   pg.wait_for_timeout(4400);R.get_by_role('button',name='Log progress',exact=True).click();c['openEditorQuiet']=quiet();c['noFalseSave']='saved' not in text().lower()

 except Exception as e:r['error']=str(e)[:1500]
 r['passed']=bool(c) and all(c.values()) and not r['errors'] and 'error' not in r;print(json.dumps(r),flush=True);b.close()
sys.exit(not r['passed'])
