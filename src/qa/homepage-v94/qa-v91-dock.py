import sys,json,os,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();w=int(sys.argv[2]);mode=sys.argv[3];height=int(sys.argv[4]);empty='empty' in sys.argv[4:];errors=[];c={};result=dict(width=w,mode=mode,empty=empty,height=height,sourceSha256=hashlib.sha256(raw.encode()).hexdigest())
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':w,'height':height},has_touch=w<500,is_mobile=w<500,reduced_motion='no-preference' if 'motion' in sys.argv else 'reduce',color_scheme=mode,device_scale_factor=1);page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('**/*',lambda r:r.abort())
 try:
  seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')]; inject=seed+""";(()=>{function store(){const m=new Map();return {getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}}const local=store(),session=store();Object.defineProperty(window,'localStorage',{get:()=>local});Object.defineProperty(window,'sessionStorage',{get:()=>session});const empty="""+str(empty).lower()+""";local.setItem('sw8.profiles',JSON.stringify([{id:'qa',name:'QA',demo:!empty}]));local.setItem('sw8.active','qa');local.setItem('storyloom.guestProfile','qa');const prefix='sw8.qa.'+(empty?'':'demoSandbox.');local.setItem(prefix+'shelfwise.ui.theme','"""+('1' if mode=='dark' else '0')+"""');const data=slAtlasSampleSeed();if(empty){data.libraryBase={books:[],series:[],version:8};data.books={};data.sessions=[];delete data.atlasReferenceDemo;}local.setItem(prefix+'shelfwise.tracker.v1',JSON.stringify(data));})();""";page.set_content(raw.replace('<head>','<head><script>'+inject+'</script>',1),wait_until='domcontentloaded',timeout=18000);page.wait_for_function('typeof window.sw878Navigate==="function"');page.evaluate("window.sw878Navigate('reading')");page.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");R=page.locator('#ll-new');c['state']=page.evaluate('BASE.books.length===0')==empty;c['viewportFit']=page.evaluate('document.documentElement.scrollWidth<=innerWidth+2');page.evaluate("mode=>{if(document.body.classList.contains('sw54-dark')!==(mode==='dark'))window.sl105ToggleMode?.()}",mode);page.wait_for_timeout(150);c['theme']=page.evaluate("document.body.classList.contains('sw54-dark')")== (mode=='dark')
  dock=page.locator('#sl40Dock');log=R.get_by_role('button',name='Log progress',exact=True);fav=R.locator('.ll-fav-button');timer=R.locator('.ll-v40-session')
  page.evaluate('scrollTo(0,0)')
  initial=page.evaluate("""()=>{const a=document.querySelector('#ll-new .ll-reading-actions'),d=document.querySelector('#sl40Dock'),r=a.getBoundingClientRect();return {actions:r.toJSON(),dock:d.getBoundingClientRect().toJSON()}}""")
  result['initial']=initial
  c['sessionAfterBook']=timer.evaluate("e=>e.previousElementSibling?.classList.contains('ll-desk')&&e.parentElement.classList.contains('ll-dashboard-grid')")
  c['oneNativeTimer']=page.locator('#slQuickActivity').count()==1 and page.locator('#slQuickActivityToggle:visible').count()==1
  if height>=844 and w>=390:c['initialClearance']=initial['actions']['bottom']<=initial['dock']['top']-4
  else:c['dockSpace']=dock.evaluate("e=>e.getBoundingClientRect().height>0&&getComputedStyle(document.documentElement).scrollPaddingBottom!=='auto'")
  def reachable(target):
   target.focus();page.wait_for_timeout(130)
   return target.evaluate("""e=>{const r=e.getBoundingClientRect(),d=document.querySelector('#sl40Dock').getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return r.top>=0&&r.bottom<=d.top-3&&!!h&&(h===e||e.contains(h))}""")
  c['logHitTarget']=reachable(log);c['favHitTarget']=reachable(fav)
  before=fav.get_attribute('aria-pressed');fav.click();c['favToggles']=fav.get_attribute('aria-pressed')!=before;fav.click();c['favRestores']=fav.get_attribute('aria-pressed')==before
  c['logReachableAfterFavorite']=reachable(log);log.click()
  c['progressEditorOpened']=page.evaluate("()=>!!document.querySelector('#trackerBackdrop:not([hidden]),#trackerBackdrop[open],#trackerModal[open]')||!![...document.querySelectorAll('#trackerShelf')].find(e=>e.getClientRects().length)")
  c['noOverflowAfterAction']=page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  out=Path(__file__).parent/'previews'/'v91';out.mkdir(parents=True,exist_ok=True)
  page.screenshot(path=str(out/f'{w}-{height}-{mode}-progress.png'),animations='disabled',timeout=6000)
 except Exception as e:result['error']=str(e)[:1200]
 result.update(checks=c,errors=errors,passed=bool(c) and all(c.values()) and not errors and 'error' not in result);print(json.dumps(result),flush=True);b.close()
sys.exit(0 if result['passed'] else 1)
