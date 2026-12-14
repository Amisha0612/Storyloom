"""Supplementary live-switch matrix; not a replacement for fresh-load testing."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os,hashlib
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')];inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0];audit=(Path(__file__).parent/'qa-component-contrast.mjs').read_text().split('export const contrastAudit=')[1].split(';\n\n// Non-text')[0]
ids=['mauve','rose','neutral']; names=['Muted Mauve','Rose Quartz','Soft Graphite'];fail=0
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'])
 pg=b.new_page(viewport={'width':1280,'height':850},color_scheme='light',reduced_motion='reduce');pg.route('**/*',lambda r:r.abort());pg.set_default_timeout(20000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));ins=inject.replace('${seed}',seed).replace('${empty}','false').replace('${theme}','light').replace("${theme==='dark'?'1':'0'}",'0');pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");pg.evaluate('window.slLivingCustomize()');d=pg.locator('.ll-custom-dialog');d.get_by_role('button',name='Show all',exact=True).click();d.get_by_role('button',name='Done',exact=True).click();pg.evaluate('()=>{window.__qaThemePanel=document.createElement("div");window.sl105Studio(window.__qaThemePanel);window.__qaAudit='+audit+';}')
 resume=int(os.getenv('SL_LIVE_SKIP','0'));case=0
 for mode in ['light','dark']:
  pg.evaluate('m=>{if(document.body.classList.contains("sw54-dark")!==(m==="dark"))window.sl105ToggleMode()}',mode)
  for palette,name in zip(ids,names):
   pg.evaluate('name=>{window.sl105Studio(window.__qaThemePanel);const e=[...window.__qaThemePanel.querySelectorAll(".sl-v87-palette")].find(x=>x.textContent.includes(name));if(!e)throw Error("Missing theme: "+name);e.click()}',name)
   for width in [320,390,430,650,768,900,1024,1280,1440]:
    case+=1
    if case<=resume:continue
    pg.set_viewport_size({'width':width,'height':850});r=pg.evaluate('''([mode,palette])=>{const a=window.__qaAudit('#readingPage');return {checks:{palette:document.body.dataset.sl105Palette===palette,mode:document.body.classList.contains('sw54-dark')===(mode==='dark'),fit:document.documentElement.scrollWidth<=innerWidth+2,sections:[...document.querySelectorAll('#ll-new .ll-dashboard-grid>section')].filter(e=>!e.hidden&&e.getClientRects().length).length===6,contrast:a.samples.length>0&&!a.failures.length},samples:a.samples.length,failures:a.failures,manual:a.manual.length}}''',[mode,palette]);r.update(mode=mode,palette=palette,width=width,sourceSha256=hashlib.sha256(raw.encode()).hexdigest(),errors=errors.copy());r['passed']=all(r['checks'].values()) and not errors;fail+=not r['passed'];print(json.dumps(r),flush=True)
 b.close()
sys.exit(bool(fail))
