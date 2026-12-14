"""Actual rendered folio, art, navigation, decorative motion and overflow checks."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os,hashlib
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0]
w=int(os.getenv('SL_FOLIO_WIDTH','1280'));mode=os.getenv('SL_FOLIO_MODE','dark');motion=os.getenv('SL_FOLIO_MOTION','reduce');shot=os.getenv('SL_FOLIO_SHOT')=='1';r={'width':w,'mode':mode,'motion':motion,'sourceSha256':hashlib.sha256(raw.encode()).hexdigest(),'checks':{},'errors':[]};c=r['checks']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'],timeout=15000)
 pg=b.new_page(viewport={'width':w,'height':900},color_scheme=mode,reduced_motion=motion,timezone_id='Asia/Kolkata',has_touch=w<500,is_mobile=w<500);pg.route('**/*',lambda route:route.abort());pg.set_default_timeout(10000);pg.on('pageerror',lambda e:r['errors'].append(str(e)));pg.on('dialog',lambda d:d.accept())
 try:
  ins=inject.replace('${seed}',seed).replace('${empty}','false').replace('${theme}',mode).replace("${theme==='dark'?'1':'0'}",'1' if mode=='dark' else '0');pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading');document.documentElement.dataset.slMotion='high'");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'&&document.querySelector('.ll-v65-heading')");R=pg.locator('#ll-new');pg.evaluate('window.slLivingCustomize()');dialog=pg.locator('.ll-custom-dialog');dialog.get_by_role('button',name='Show all',exact=True).click();dialog.get_by_role('button',name='Done',exact=True).click()
  shelf=R.locator('.ll-mini-books');shelf.scroll_into_view_if_needed();books=shelf.locator('button.ll-mini-book');label=R.locator('.ll-v47-shelf-label');modal=pg.locator('#bookDetailsBackdrop');c['booksPresent']=books.count()>1;c['oneTabStop']=books.evaluate_all('a=>a.filter(b=>b.tabIndex===0).length===1');first=books.first;second=books.nth(1);name=first.get_attribute('data-shelf-title');other=second.get_attribute('data-shelf-title');c['painted']=first.evaluate("e=>getComputedStyle(e).backgroundImage.includes('data:image/webp')")
  if w<500:
   c['touchMedia']=pg.evaluate("matchMedia('(hover:none) and (pointer:coarse)').matches");first.tap();c['firstTapReveals']=name in label.inner_text() and not modal.is_visible() and first.get_attribute('data-touch-selected')=='true';second.tap();c['switchTapReveals']=other in label.inner_text() and not modal.is_visible() and first.get_attribute('data-touch-selected') is None;c['selectionUnique']=books.locator('[data-touch-selected=true]').count()==0 and shelf.locator('[data-touch-selected=true]').count()==1
   if shot:pg.screenshot(path=str(Path(__file__).parent/'previews'/f'v66-{w}-{mode}-shelf-selected.png'),animations='disabled',timeout=5000)
   second.tap();modal.wait_for(state='visible');c['secondTapOpens']=pg.locator('#bookDetailsTitle').inner_text() in other;c['touchSelectionCleared']=shelf.locator('[data-touch-selected=true]').count()==0
  else:
   first.click();modal.wait_for(state='visible');c['desktopSingleClick']=pg.locator('#bookDetailsTitle').inner_text() in name
  pg.evaluate('closeBookDetails()');modal.wait_for(state='hidden');first.focus();first.press('Enter');modal.wait_for(state='visible');c['keyboardSingleAction']=pg.locator('#bookDetailsTitle').inner_text() in name
  pg.evaluate('closeBookDetails()');modal.wait_for(state='hidden');R.get_by_role('button',name='Up next',exact=True).click();pg.wait_for_timeout(150);stage=R.locator('.ll-book-stage');c['allFeaturedVisible']=stage.locator('.ll-stage-book:visible').count()==stage.locator('.ll-stage-book').count();c['pageFit']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  if shot:
   R.locator('.ll-journal').scroll_into_view_if_needed();pg.screenshot(path=str(Path(__file__).parent/'previews'/f'v66-{w}-{mode}-mobile-book.png'),animations='disabled',timeout=5000)
 except Exception as e:r['error']=str(e)[:1000]
 r['passed']=bool(c) and all(c.values()) and not r['errors'] and 'error' not in r;print(json.dumps(r),flush=True);b.close()
sys.exit(not r['passed'])
