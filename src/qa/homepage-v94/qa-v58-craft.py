#!/usr/bin/env python3
"""Check pointer motion, geometry and both reduced-motion preferences."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0]
r={'width':1280,'mode':'dark','checks':{},'errors':[]};c=r['checks']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'],timeout=10000)
 pg=b.new_page(viewport={'width':1280,'height':850},color_scheme='dark',reduced_motion='no-preference');pg.route('**/*',lambda route:route.abort());pg.set_default_timeout(10000);pg.on('pageerror',lambda e:r['errors'].append(str(e)))
 try:
  ins=inject.replace('${seed}',seed).replace('${empty}','false').replace('${theme}','dark').replace("${theme==='dark'?'1':'0'}",'1');pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");R=pg.locator('#ll-new');pg.evaluate("document.documentElement.dataset.slMotion='high'");R.get_by_role('button',name='Up next',exact=True).click();pg.wait_for_timeout(900);pg.evaluate('window.slLivingCustomize()');D=pg.locator('.ll-custom-dialog');D.get_by_role('button',name='Show all',exact=True).click();D.get_by_role('button',name='Done',exact=True).click()
  def test_motion(control,art,key):
   a=R.locator(control+':visible').first;t=a.locator(art).first;a.scroll_into_view_if_needed();pg.mouse.move(1,1);pg.wait_for_timeout(450);base=t.evaluate('e=>getComputedStyle(e).transform');size=a.evaluate('e=>[e.offsetWidth,e.offsetHeight]');a.hover();pg.wait_for_timeout(450);end=t.evaluate('e=>getComputedStyle(e).transform');c[key+'Depth']=end!=base and end.startswith('matrix3d');c[key+'Stable']=size==a.evaluate('e=>[e.offsetWidth,e.offsetHeight]');c[key+'NoLoop']=t.evaluate('e=>getComputedStyle(e).animationName==="none"');return a,t
  test_motion('.ll-stage-book[aria-pressed=false]','.ll-cover','cover');a,t=test_motion('.ll-collection-link','.ll-v46-postcards','postcard');test_motion('.ll-series-line','.ll-v48-world-art','series');pg.emulate_media(reduced_motion='reduce');a.hover();pg.wait_for_timeout(100);c['systemReduced']=t.evaluate('e=>getComputedStyle(e).transform==="none" && getComputedStyle(e).transitionDuration==="0s"');pg.emulate_media(reduced_motion='no-preference');pg.evaluate("document.documentElement.dataset.slMotion='minimal'");pg.wait_for_timeout(100);c['appReduced']=t.evaluate('e=>getComputedStyle(e).transform==="none" && getComputedStyle(e).transitionDuration==="0s"');c['noDocumentOverflow']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 except Exception as e:r['error']=str(e)[:1500]
 r['passed']=bool(c) and all(c.values()) and not r['errors'] and 'error' not in r;print(json.dumps(r),flush=True);b.close()
sys.exit(not r['passed'])
