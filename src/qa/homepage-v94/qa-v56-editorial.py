#!/usr/bin/env python3
"""Targeted final-source regression, with no external requests or real library data."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os,hashlib
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0]
width=int(os.getenv('SL_EDITORIAL_WIDTH','1280'));mode=os.getenv('SL_EDITORIAL_MODE','dark');empty=os.getenv('SL_EDITORIAL_EMPTY','0')=='1'
result={'width':width,'mode':mode,'empty':empty,'sourceSha256':hashlib.sha256(raw.encode()).hexdigest(),'checks':{},'errors':[]};c=result['checks']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'],timeout=10000)
 pg=b.new_page(viewport={'width':width,'height':850},color_scheme=mode,reduced_motion='reduce');pg.route('**/*',lambda r:r.abort());pg.set_default_timeout(8000);pg.on('pageerror',lambda e:result['errors'].append(str(e)))
 try:
  ins=inject.replace('${seed}',seed).replace('${empty}',str(empty).lower()).replace('${theme}',mode).replace("${theme==='dark'?'1':'0'}",'1' if mode=='dark' else '0')
  if empty:ins=ins.replace('demo:true','demo:false').replace('sw8.qa.demoSandbox.shelfwise.tracker.v1','sw8.qa.shelfwise.tracker.v1').replace('data.books={}', 'data.books={};data.sessions=[];delete data.atlasReferenceDemo')
  print("loading",file=sys.stderr,flush=True);pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");print("mounted",file=sys.stderr,flush=True);R=pg.locator('#ll-new')
  c['noOverflow']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  if empty:
   c['onboarding']=R.locator('.ll-first-impression').is_visible();c['noFalseCalendar']=not R.locator('.ll-calendar').is_visible();c['noShelfBooks']=R.locator('.ll-mini-book:visible').count()==0;c['firstAction']=R.get_by_role('button',name='Find your first book',exact=True).is_visible()
  else:
   pg.evaluate("window.__tabNodes=[...document.querySelectorAll('.ll-journal-tabs button')]")
   for chapter in ['Reading','Up next','Finished']:
    print("chapter",chapter,file=sys.stderr,flush=True);R.get_by_role('button',name=chapter,exact=True).click();c['tabRetained'+chapter]=pg.evaluate("window.__tabNodes.every((e,i)=>e===document.querySelectorAll('.ll-journal-tabs button')[i])");c['tabFocused'+chapter]=pg.evaluate("document.activeElement===document.querySelector('.ll-journal-tabs [aria-pressed=true]')")
   pg.evaluate("document.querySelector('.ll-journal-tabs [data-chapter=shelf]').click()");n=R.locator('.ll-v43-next');c['nextAvailable']=n.count()==1
   if n.count():
    title=R.locator('.ll-journal-right h2').inner_text();pg.evaluate("document.querySelector('.ll-v43-next').focus()");pg.keyboard.press('Enter');c['nextChangesTitle']=title!=R.locator('.ll-journal-right h2').inner_text();c['nextFocusRetained']=pg.evaluate("document.activeElement.matches('.ll-v43-next')")
   c['disabledNotSelected']=R.locator('.ll-v40-lane:disabled[aria-pressed=true]').count()==0
   c['oneSelectedTab']=R.locator('.ll-journal-tabs button[aria-pressed=true]').count()==1
   print("customize",file=sys.stderr,flush=True);pg.evaluate("window.slLivingCustomize()");D=pg.locator('.ll-custom-dialog');D.get_by_role('button',name='Show all',exact=True).click();D.get_by_role('button',name='Done',exact=True).click();c['curatedSingleCTA']=R.locator('.ll-collection-link:visible').count()>0 and R.locator('.ll-collection-link:visible').evaluate_all("a=>a.every(x=>x.querySelectorAll('.ll-collection-prompt').length===1)")
   c['fullWidthSections']=R.locator('.ll-dashboard-grid>section:visible').evaluate_all('a=>a.every(x=>Math.abs(x.getBoundingClientRect().width-a[0].getBoundingClientRect().width)<1)')
 except Exception as e:result['error']=str(e)[:1000]
 result['passed']=bool(c) and all(c.values()) and not result['errors'] and not result.get('error');print(json.dumps(result),flush=True);b.close()
sys.exit(not result['passed'])
