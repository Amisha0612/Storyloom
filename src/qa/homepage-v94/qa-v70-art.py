from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os,hashlib
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0]
w=int(os.getenv('SL_FOLIO_WIDTH','1280'));mode=os.getenv('SL_FOLIO_MODE','dark');empty=os.getenv('SL_EMPTY','0')=='1';r={'width':w,'mode':mode,'empty':empty,'sourceSha256':hashlib.sha256(raw.encode()).hexdigest(),'checks':{},'errors':[]};c=r['checks'];out=Path(__file__).parent/'previews'/'v70';out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage']);pg=b.new_page(viewport={'width':w,'height':900},has_touch=w<500,is_mobile=w<500,reduced_motion='reduce',color_scheme=mode,device_scale_factor=1);pg.route('**/*',lambda route:route.abort());pg.set_default_timeout(15000);pg.on('pageerror',lambda e:r['errors'].append(str(e)))
 try:
  ins=inject.replace('${seed}',seed).replace('${empty}',str(empty).lower()).replace('${theme}',mode).replace("${theme==='dark'?'1':'0'}",'1' if mode=='dark' else '0');
  if empty:ins=ins.replace('demo:true','demo:false').replace('sw8.qa.demoSandbox.shelfwise.tracker.v1','sw8.qa.shelfwise.tracker.v1').replace('data.books={}', 'data.books={};data.sessions=[];delete data.atlasReferenceDemo')
  pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");R=pg.locator('#ll-new');c['pageFit']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2');c['correctState']=pg.evaluate('BASE.books.length===0')==empty
  if empty:
   c['onboarding']=R.locator('.ll-first-impression').is_visible() and R.get_by_role('button',name='Find your first book',exact=True).count()==1
  else:
   pg.evaluate('window.slLivingCustomize()');d=pg.locator('.ll-custom-dialog');d.get_by_role('button',name='Show all',exact=True).click();d.get_by_role('button',name='Done',exact=True).click();book=R.locator('.ll-journal');pages=book.locator(':scope > .ll-journal-left,:scope > .ll-journal-right');c['curvedPages']=pages.evaluate_all("a=>a.length===2&&a.every(e=>getComputedStyle(e).clipPath.startsWith('shape('))");c['paperStack']=book.locator('.ll-v70-paper-layer').count()==6;c['artInert']=book.locator('.ll-v70-edge-stack').evaluate_all("a=>a.every(e=>e.inert&&e.getAttribute('aria-hidden')==='true'&&getComputedStyle(e).pointerEvents==='none')");c['ornaments']=R.locator('.ll-section>.ll-shelf-head .ll-v64-section-title').evaluate_all("a=>a.length===5&&new Set(a.map(e=>getComputedStyle(e,'::after').maskImage)).size===5&&a.every(e=>getComputedStyle(e,'::after').maskImage!=='none')");c['roomOriginal']=R.locator('.ll-v65-room-art').evaluate("e=>getComputedStyle(e).backgroundImage.includes('data:image/webp')");c['noHeroWash']=R.locator('.ll-desk').evaluate("e=>getComputedStyle(e,'::after').display==='none'&&getComputedStyle(e).backgroundImage==='none'");heights=[];geo=[]
   for name in ['Reading','Up next','Finished']:
    R.get_by_role('button',name=name,exact=True).click();heights.append(book.evaluate('e=>e.getBoundingClientRect().height'));geo.append(pages.evaluate_all("a=>a.map(e=>({h:e.clientHeight,s:e.scrollHeight,w:e.clientWidth,sw:e.scrollWidth,top:e.getBoundingClientRect().top,bottom:e.getBoundingClientRect().bottom}))"))
   c['stableChapterHeight']=max(heights)-min(heights)<1;c['noPageOverflow']=all(x['s']<=x['h']+2 and x['sw']<=x['w']+2 for g in geo for x in g);r['geometry']=geo;R.get_by_role('button',name='Up next',exact=True).click();c['pageTurnReduced']=book.locator('.ll-turn-viewport').count()==0
  pg.evaluate('scrollTo(0,0)');pg.screenshot(path=str(out/f'{w}-{mode}-{"empty" if empty else "populated"}.png'),full_page=True,animations='disabled',timeout=15000)
  if not empty:book.scroll_into_view_if_needed();pg.screenshot(path=str(out/f'{w}-{mode}-book.png'),animations='disabled',timeout=15000)
 except Exception as e:r['error']=str(e)[:1500]
 r['passed']=bool(c) and all(c.values()) and not r['errors'] and 'error' not in r;print(json.dumps(r),flush=True);b.close()
sys.exit(not r['passed'])
