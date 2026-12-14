"""Inspect an actual mid-turn, curved paper geometry, direction and cleanup."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os,hashlib
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0]
w=int(os.getenv('SL_FOLIO_WIDTH','1280'));mode=os.getenv('SL_FOLIO_MODE','dark');r={'width':w,'mode':mode,'sourceSha256':hashlib.sha256(raw.encode()).hexdigest(),'checks':{},'errors':[]};c=r['checks'];out=Path(__file__).parent/'previews'/'v75';out.mkdir(parents=True,exist_ok=True)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage']);pg=b.new_page(viewport={'width':w,'height':900},has_touch=w<500,is_mobile=w<500,reduced_motion='no-preference',color_scheme=mode);pg.route('**/*',lambda route:route.abort());pg.set_default_timeout(30000);pg.on('pageerror',lambda e:r['errors'].append(str(e)))
 try:
  ins=inject.replace('${seed}',seed).replace('${empty}','false').replace('${theme}',mode).replace("${theme==='dark'?'1':'0'}",'1' if mode=='dark' else '0');pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading');document.documentElement.dataset.slMotion='high'");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");R=pg.locator('#ll-new');tabs=R.locator('.ll-journal-tabs button');book=R.locator('.ll-journal');tabs.first.evaluate("e=>e.scrollIntoView({block:'center',behavior:'instant'})");axis='X' if w<500 else 'Y';count=5 if w<500 else 7
  for tab,direction in [(1,'forward'),(0,'backward')]:
   # Freeze the sheet in the click task itself. Slow mobile automation cannot race past its 840ms lifetime.
   result=tabs.nth(tab).evaluate("""(tab,{axis,direction})=>{
    tab.click();const wrap=document.querySelector('#ll-new .ll-turn-viewport'),book=document.querySelector('#ll-new .ll-journal');
    if(!wrap)return {Axis:false,Continuous:false,Inert:false,CurvedEdge:false,Actual3D:false,Synchronized:false,InvisibleAtLanding:false,DestinationReady:false};
    const animations=wrap.getAnimations({subtree:true});for(const a of animations){a.pause();a.currentTime=390}
    const leaf=wrap.querySelector('.ll-turn-leaf'),front=wrap.querySelector('.ll-turn-front');
    const out={Axis:wrap.dataset.axis===axis&&wrap.dataset.direction===direction,Continuous:leaf?.dataset.paperCurl==='continuous'&&wrap.querySelectorAll('.ll-turn-face').length===2&&!wrap.querySelector('.ll-v68-paper-band'),Inert:wrap.inert&&wrap.getAttribute('aria-hidden')==='true'&&getComputedStyle(wrap).pointerEvents==='none',CurvedEdge:getComputedStyle(front).clipPath.startsWith('path('),Actual3D:getComputedStyle(leaf).transform.startsWith('matrix3d'),Synchronized:[...wrap.querySelectorAll('.ll-turn-leaf,.ll-turn-still,.ll-v64-turn-shadow')].every(x=>x.getAnimations().some(a=>a.effect.getTiming().duration===840))};
    for(const a of animations)a.currentTime=839;
    out.InvisibleAtLanding=Number(getComputedStyle(leaf).opacity)<.08;out.DestinationReady=book.dataset.chapter===(direction==='forward'?'shelf':'journal');
    for(const a of animations)a.play();return out;
   }""",{'axis':axis,'direction':direction})
   c.update({direction+k:v for k,v in result.items()});pg.wait_for_function("!document.querySelector('#ll-new .ll-turn-viewport')",timeout=5000);c[direction+'Cleanup']=True
  c['stableChapter']=book.get_attribute('data-chapter')=='journal';c['pageFit']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2');pg.emulate_media(reduced_motion='reduce');tabs.nth(1).evaluate('e=>e.click()');c['reducedMotion']=R.locator('.ll-turn-viewport').count()==0
 except Exception as e:r['error']=str(e)[:1500]
 r['passed']=bool(c) and all(c.values()) and not r['errors'] and 'error' not in r;print(json.dumps(r),flush=True);b.close()
sys.exit(not r['passed'])
