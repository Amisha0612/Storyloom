from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os,hashlib
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];audit=(Path(__file__).parent/'qa-component-contrast.mjs').read_text().split('export const contrastAudit=')[1].split(';\n\n// Non-text')[0]
ids=['mauve','rose','neutral']; modes=[sys.argv[2]] if len(sys.argv)>2 else ['light','dark']
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'])
 for mode in modes:
  for palette in os.environ.get('SL_PALETTES',','.join(ids)).split(','):
   pg=b.new_page(viewport={'width':int(os.environ.get('SL_THEME_WIDTH','1280')),'height':850},color_scheme=mode,reduced_motion='reduce');pg.route('**/*',lambda r:r.abort());pg.set_default_timeout(4000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));r={'sourceSha256':hashlib.sha256(raw.encode()).hexdigest(),'mode':mode,'palette':palette,'width':int(os.environ.get('SL_THEME_WIDTH','1280'))};c={}
   try:
    ins=seed+""";(()=>{function store(){const m=new Map();return {getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}}const local=store(),session=store();Object.defineProperty(window,'localStorage',{get:()=>local});Object.defineProperty(window,'sessionStorage',{get:()=>session});local.setItem('sw8.profiles',JSON.stringify([{id:'qa',name:'QA',demo:true}]));local.setItem('sw8.active','qa');local.setItem('storyloom.guestProfile','qa');const prefix='sw8.qa.demoSandbox.';local.setItem(prefix+'shelfwise.tracker.v1',JSON.stringify(slAtlasSampleSeed()));local.setItem(prefix+'storyloom.ui.themeStudio.105',JSON.stringify({theme:'academia',mode:"""+json.dumps(mode)+""",paletteChoice:"""+json.dumps(palette)+""",texture:'paper',background:'pattern',animations:false,navTint:100}));})();"""

    pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");c['palette']=pg.evaluate('document.body.dataset.sl105Palette')==palette;c['mode']=pg.evaluate("document.body.classList.contains('sw54-dark')")== (mode=='dark');c['fit']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2');parts={};
    for route,selector in [('reading','#readingPage'),('settings','.sl40-settings-menu'),('themeStudio','#sl105StudioRoot')]:
     pg.evaluate("route=>window.sw878Navigate(route)",route);pg.wait_for_selector(selector+':visible');pg.wait_for_timeout(50);parts[route]=pg.evaluate(audit,selector)
    parts['header']=pg.evaluate(audit,'body > header');parts['nav']=pg.evaluate(audit,'.sw7-nav');r['contrast']={'samples':sum(len(a['samples']) for a in parts.values()),'failures':[dict(x,section=k) for k,a in parts.items() for x in a['failures']],'manual':sum(len(a['manual']) for a in parts.values())};c['contrast']=not r['contrast']['failures'] and r['contrast']['samples']>0;c['navMatchesHeader']=pg.evaluate("getComputedStyle(document.querySelector('header')).backgroundColor===getComputedStyle(document.querySelector('.sw7-nav')).backgroundColor");c['settingsFit']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
   except Exception as e:r['error']=str(e)[:500]
   r.update(checks=c,errors=errors,passed=bool(c) and all(c.values()) and not errors and 'error' not in r);print(json.dumps(r),flush=True);pg.close()
 b.close()
