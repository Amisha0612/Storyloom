"""Ensure the click target and unrelated sections survive chapter/book changes."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os,hashlib
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0]
w=int(os.getenv('SL_FOLIO_WIDTH','1280'));mode=os.getenv('SL_FOLIO_MODE','dark');motion=os.getenv('SL_FOLIO_MOTION','no-preference');r={'width':w,'mode':mode,'motion':motion,'sourceSha256':hashlib.sha256(raw.encode()).hexdigest(),'checks':{},'errors':[]};c=r['checks']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'],timeout=15000)
 pg=b.new_page(viewport={'width':w,'height':900},color_scheme=mode,reduced_motion=motion,timezone_id='Asia/Kolkata',has_touch=w<500,is_mobile=w<500);pg.route('**/*',lambda route:route.abort());pg.set_default_timeout(10000);pg.on('pageerror',lambda e:r['errors'].append(str(e)));pg.on('dialog',lambda d:d.accept())
 try:
  ins=inject.replace('${seed}',seed).replace('${empty}','false').replace('${theme}',mode).replace("${theme==='dark'?'1':'0'}",'1' if mode=='dark' else '0');pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading');document.documentElement.dataset.slMotion='high'");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'&&document.querySelector('.ll-v65-heading')");R=pg.locator('#ll-new');pg.evaluate('window.slLivingCustomize()');dialog=pg.locator('.ll-custom-dialog');dialog.get_by_role('button',name='Show all',exact=True).click();dialog.get_by_role('button',name='Done',exact=True).click();pg.wait_for_timeout(400)
  pg.evaluate('''()=>{window.stableNodes=['.ll-mini-books','.ll-series-line','.ll-collection-link','.ll-v40-lane','.ll-rhythm-section .ll-section-body > *','.ll-journal-tabs button'].map(s=>document.querySelector('#ll-new '+s));window.stableCount=0;window.stableObserver=new MutationObserver(ms=>{window.stableCount+=ms.filter(m=>[...m.removedNodes].some(n=>window.stableNodes.some(x=>x&&(n===x||n.contains?.(x))))).length});window.stableObserver.observe(document.querySelector('#ll-new'),{childList:true,subtree:true});}''')
  R.get_by_role('button',name='Up next',exact=True).click();pg.wait_for_timeout(950 if motion!='reduce' else 100);c['singleChapterClick']=R.locator('.ll-journal').get_attribute('data-chapter')=='shelf';c['unrelatedSectionsRetained']=pg.evaluate('stableNodes.every(n=>n&&n.isConnected)');c['noSectionReplacement']=pg.evaluate('stableCount===0')
  stage=R.locator('.ll-book-stage');selected=stage.locator('[aria-pressed=true]');prev=selected.get_attribute('data-key');nextbook=stage.locator('[aria-pressed=false]').first
  if nextbook.count():
   key=nextbook.get_attribute('data-key');nextbook.click();c['singleBookClick']=stage.locator('[aria-pressed=true]').get_attribute('data-key')==key and key!=prev;pg.wait_for_timeout(240);pg.evaluate("window.sameBook=document.querySelector('#ll-new .ll-journal-right h2')");stage.locator('[aria-pressed=true]').click();c['repeatSelectionNoRepaint']=pg.evaluate('sameBook.isConnected');c['noRepeatedAnimation']=pg.evaluate("!document.querySelector('#ll-new .ll-journal-right').getAnimations().some(a=>a.id==='ll-book-selection')")
  else:c['singleBookClick']=False
  c['unrelatedStillRetained']=pg.evaluate('stableNodes.every(n=>n&&n.isConnected)&&stableCount===0');R.get_by_role('button',name='Finished',exact=True).click();R.get_by_role('button',name='Reading',exact=True).click();pg.wait_for_timeout(1000);c['rapidNavigationFinal']=R.locator('.ll-journal').get_attribute('data-chapter')=='journal' and R.locator('.ll-turn-viewport').count()==0;c['noRedundantClick']=R.locator('.ll-journal-tabs [aria-pressed=true]').count()==1;c['allSectionsStable']=pg.evaluate('stableNodes.every(n=>n&&n.isConnected)&&stableCount===0')
  shelf=R.locator('.ll-mini-books');shelf.scroll_into_view_if_needed();first=shelf.locator('button.ll-mini-book').first;first.scroll_into_view_if_needed();a=first.bounding_box();modal=pg.locator('#bookDetailsBackdrop')
  if w<500:
   first.tap();c['touchTitleFirst']=first.get_attribute('data-touch-selected')=='true' and not modal.is_visible();pg.wait_for_timeout(260);z=first.bounding_box();c['touchHitTargetStable']=abs(a['x']-z['x'])<1 and abs(a['y']-z['y'])<1;first.tap();modal.wait_for(state='visible');c['touchDetailsSecond']=True
  else:
   pg.mouse.move(a['x']+a['width']/2,a['y']+2);pg.wait_for_timeout(300);z=first.bounding_box();c['hoverHitTargetStable']=abs(a['x']-z['x'])<1 and abs(a['y']-z['y'])<1;first.click();modal.wait_for(state='visible');c['desktopDetailsFirst']=True
  c['noPageOverflow']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 except Exception as e:r['error']=str(e)[:1000]
 r['passed']=bool(c) and all(c.values()) and not r['errors'] and 'error' not in r;print(json.dumps(r),flush=True);b.close()
sys.exit(not r['passed'])
