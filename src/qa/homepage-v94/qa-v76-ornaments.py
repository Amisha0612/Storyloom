"""Full-app regression: scroll, idle, hover and leave each heading with normal motion."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import sys,json,hashlib,os
root=Path(sys.argv[1]); raw=(root/'index.html').read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0]
w=int(sys.argv[2]);mode=sys.argv[3];checks={};errors=[];r={'width':w,'mode':mode,'motion':'no-preference','sourceSha256':hashlib.sha256(raw.encode()).hexdigest()}
script="""e=>{const title=e.querySelector('.ll-v64-section-title'),h=e.querySelector('.ll-v65-heading');if(!title||!h)return null;const s=getComputedStyle(title,'::after'),t=getComputedStyle(h,'::before');const fields=x=>[x.animationName,x.transitionDuration,x.transform,x.translate,x.scale,x.rotate,x.opacity,x.width,x.height,x.marginTop,x.marginLeft];const q=title.getBoundingClientRect();return {a:fields(s),b:fields(t),rect:[q.x,q.y+scrollY,q.width,q.height]}}"""
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage']);pg=b.new_page(viewport={'width':w,'height':900},has_touch=w<500,is_mobile=w<500,reduced_motion='no-preference',color_scheme=mode,device_scale_factor=1);pg.route('**/*',lambda route:route.abort());pg.set_default_timeout(8000);pg.on('pageerror',lambda e:errors.append(str(e)))
 try:
  ins=inject.replace('${seed}',seed).replace('${empty}','false').replace('${theme}',mode).replace("${theme==='dark'?'1':'0'}",'1' if mode=='dark' else '0')
  pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded',timeout=25000);pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");R=pg.locator('#ll-new');R.locator('.ll-header-tools .sw36-homebar>button').click();d=pg.locator('.ll-custom-dialog');d.get_by_role('button',name='Show all',exact=True).click();d.get_by_role('button',name='Done',exact=True).click()
  data=[]
  for cls in ['shelf','rhythm','series','library','collections']:
   sect=R.locator('.ll-'+cls+'-section');sect.locator('.ll-v64-section-title').scroll_into_view_if_needed();pg.mouse.move(1,1);first=sect.evaluate(script);pg.wait_for_timeout(100);mid=sect.evaluate(script);pg.wait_for_timeout(750);idle=sect.evaluate(script)
   if w>=500:sect.locator('.ll-v64-section-title').hover();pg.wait_for_timeout(380)
   hovered=sect.evaluate(script);pg.mouse.move(1,1);pg.wait_for_timeout(320);leave=sect.evaluate(script)
   samples=[first,mid,idle,hovered,leave];checks[cls+'Static']=bool(first) and all(x is not None and x['a']==first['a'] and x['b']==first['b'] for x in samples);checks[cls+'NoMotion']=bool(first) and all(x['a'][:6]==['none','0s','none','none','none','none'] and x['b'][:6]==['none','0s','none','none','none','none'] for x in samples);checks[cls+'Bounds']=bool(first) and all(max(abs(a-b) for a,b in zip(x['rect'],first['rect']))<=1 for x in samples);data.append({'section':cls,'samples':samples})
  r['samples']=data;checks['allSections']=len(data)==5;checks['viewportFit']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
 except Exception as e:r['error']=str(e)[:1200]
 r.update(checks=checks,errors=errors,passed=bool(checks) and all(checks.values()) and not errors and 'error' not in r);print(json.dumps(r),flush=True);pg.close();b.close()
sys.exit(not r['passed'])
