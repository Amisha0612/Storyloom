#!/usr/bin/env python3
"""Real inherited Home controls, feedback correctness and contrast."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0];w=int(os.getenv('SL_TOAST_WIDTH','1280'));mode=os.getenv('SL_TOAST_MODE','dark');r={'width':w,'mode':mode,'checks':{},'errors':[]};c=r['checks']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'],timeout=10000)
 pg=b.new_page(viewport={'width':w,'height':850},color_scheme=mode,reduced_motion='reduce');pg.route('**/*',lambda route:route.abort());pg.set_default_timeout(10000);pg.on('pageerror',lambda e:r['errors'].append(str(e)));pg.on('dialog',lambda d:d.accept())
 try:
  ins=inject.replace('${seed}',seed).replace('${empty}','false').replace('${theme}',mode).replace("${theme==='dark'?'1':'0'}",'1' if mode=='dark' else '0');pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");R=pg.locator('#ll-new');T=pg.locator('#ll-home-action-toast')
  def expect(m):
   pg.wait_for_function("m=>document.querySelector('#ll-home-action-toast')?.textContent.includes(m)",arg=m);return T.is_visible() and m in T.inner_text()
  c['actionButtonsCovered']=R.locator('button:visible').evaluate_all("a=>a.every(e=>e.dataset.llFeedback==='true'||!!e.closest('#slQuickActivity,.ll-header-tools'))")
  initial=pg.evaluate("document.body.classList.contains('sw54-dark')");pg.locator('header .sl-v92-lamp:visible').click();c['themeChanged']=pg.evaluate("document.body.classList.contains('sw54-dark')")!=initial;c['themeQuiet']=not T.is_visible()
  pg.locator('header .sl-v92-lamp:visible').click();c['themeRestored']=pg.evaluate("document.body.classList.contains('sw54-dark')")==initial
  pg.evaluate("document.getElementById('slQuickActivity').open=true");toggle=R.locator('#slQuickActivityToggle');status=R.locator('#slQuickActivityStatus');toggle.click();c['timerStart']='Reading in progress' in status.inner_text();toggle.click();c['timerPause']='Paused' in status.inner_text();R.locator('#slQuickActivityReset').click();c['timerReset']='00:00:00' in R.locator('#slQuickActivityClock').inner_text();c['timerQuiet']=not T.is_visible()
  # Reject a favourite write without mutating data: feedback must be an error, not a success.
  pg.evaluate("window.__originalFavourite=window.slLivingToggleFavourite;window.slLivingToggleFavourite=()=>false");fav=R.locator('.ll-fav-button');old=fav.get_attribute('aria-pressed');fav.click();c['saveFailure']=expect('Favourite could not be saved') and T.get_attribute('data-kind')=='error' and fav.get_attribute('aria-pressed')==old;pg.evaluate("window.slLivingToggleFavourite=window.__originalFavourite;delete window.__originalFavourite")
  contrast=T.evaluate("e=>{const rgb=v=>v.match(/[\\d.]+/g).slice(0,3).map(Number),L=v=>v.map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((s,x,i)=>s+x*[.2126,.7152,.0722][i],0),s=getComputedStyle(e),a=L(rgb(s.color)),b=L(rgb(s.backgroundColor));return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)}");r['toastContrast']=contrast;c['contrastAA']=contrast>=4.5
  c['singleToast']=T.count()==1;c['noDocumentOverflow']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 except Exception as e:r['error']=str(e)[:1500]
 r['passed']=bool(c) and all(c.values()) and not r['errors'] and 'error' not in r;print(json.dumps(r),flush=True);b.close()
sys.exit(not r['passed'])
