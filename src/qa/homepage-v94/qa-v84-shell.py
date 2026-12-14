import sys,json,os,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]);raw=(root/'index.html').read_text();w=int(sys.argv[2]);mode=sys.argv[3];empty='empty' in sys.argv[4:];errors=[];c={};result=dict(width=w,mode=mode,empty=empty,sourceSha256=hashlib.sha256(raw.encode()).hexdigest())
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage']);page=b.new_page(viewport={'width':w,'height':900},has_touch=w<500,is_mobile=w<500,reduced_motion='no-preference' if 'motion' in sys.argv else 'reduce',color_scheme=mode,device_scale_factor=1);page.set_default_timeout(5000);page.on('pageerror',lambda e:errors.append(str(e)))
 page.route('**/*',lambda r:r.abort())
 try:
  seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')]; inject=seed+""";(()=>{function store(){const m=new Map();return {getItem:k=>m.has(String(k))?m.get(String(k)):null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size}}}const local=store(),session=store();Object.defineProperty(window,'localStorage',{get:()=>local});Object.defineProperty(window,'sessionStorage',{get:()=>session});const empty="""+str(empty).lower()+""";local.setItem('sw8.profiles',JSON.stringify([{id:'qa',name:'QA',demo:!empty}]));local.setItem('sw8.active','qa');local.setItem('storyloom.guestProfile','qa');const prefix='sw8.qa.'+(empty?'':'demoSandbox.');local.setItem(prefix+'shelfwise.ui.theme','"""+('1' if mode=='dark' else '0')+"""');const data=slAtlasSampleSeed();if(empty){data.libraryBase={books:[],series:[],version:8};data.books={};data.sessions=[];delete data.atlasReferenceDemo;}local.setItem(prefix+'shelfwise.tracker.v1',JSON.stringify(data));})();""";page.set_content(raw.replace('<head>','<head><script>'+inject+'</script>',1),wait_until='domcontentloaded',timeout=18000);page.wait_for_function('typeof window.sw878Navigate==="function"');page.evaluate("window.sw878Navigate('reading')");page.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'");R=page.locator('#ll-new');c['state']=page.evaluate('BASE.books.length===0')==empty;c['viewportFit']=page.evaluate('document.documentElement.scrollWidth<=innerWidth+2');page.evaluate("mode=>{if(document.body.classList.contains('sw54-dark')!==(mode==='dark'))window.sl105ToggleMode?.()}",mode);page.wait_for_timeout(150);c['theme']=page.evaluate("document.body.classList.contains('sw54-dark')")== (mode=='dark')
  routes=['reading','authors','collections','discover','books','planner','pdfReader','insights','series','settings']
  states={};out=Path(__file__).parent/'previews'/'v84';out.mkdir(parents=True,exist_ok=True)
  for state in (['expanded','collapsed'] if w>=1050 else ['single']):
   page.evaluate("window.sw878Navigate('reading')");page.wait_for_timeout(200)
   if state!='single':
    toggle=page.locator('.sw87-nav-toggle').first;target='true' if state=='expanded' else 'false'
    if toggle.get_attribute('aria-expanded')!=target:toggle.click();page.wait_for_timeout(450)
   data=[]
   for route in routes:
    page.evaluate('(route)=>window.sw878Navigate(route)',route);page.wait_for_timeout(300)
    g=page.evaluate("""()=>{let h=document.querySelector('body>header .wrap.head'),main=document.querySelector('main#sl49-main'),logo=h.querySelector('.sw974-mark'),route=document.body.dataset.sw844Page,vis=[...main.children].filter(e=>!e.hidden&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0).map(e=>({id:e.id,tag:e.tagName,cls:e.className?.toString().slice(0,100),left:e.getBoundingClientRect().left,right:e.getBoundingClientRect().right,width:e.getBoundingClientRect().width})),r=h.getBoundingClientRect();return {route,header:[r.left,r.right],logo:logo?.getBoundingClientRect().left,main:[main.getBoundingClientRect().left,main.getBoundingClientRect().right],vis,overflow:document.documentElement.scrollWidth-innerWidth,watch:document.querySelector('#sw859Waiting')?.dataset.watchLayout}}""")
    data.append(dict(request=route,**g));
    if route=='series':page.screenshot(path=str(out/f'{w}-{mode}-series-{state}.png'),timeout=6000,animations='disabled')
   states[state]=data;c['headerStable_'+state]=max(x['header'][0] for x in data)-min(x['header'][0] for x in data)<=2;c['logoStable_'+state]=max(x['logo'] for x in data)-min(x['logo'] for x in data)<=2;c['noOverflow_'+state]=all(x['overflow']<=2 for x in data);c['contentRail_'+state]=all(abs(q['left']-r['header'][0])<=2 and abs(q['right']-r['header'][1])<=2 for r in data for q in r['vis'] if w>760 and (q['tag']=='SECTION' and q['id']!='readingPage' or q['cls']=='sw7-sub'));c['watchDefault_'+state]=next(x for x in data if x['request']=='series')['watch']==('cards' if w>760 else 'list')
  result['routes']=states
 except Exception as e:result['error']=str(e)[:700]
 result.update(checks=c,errors=errors,passed=bool(c) and all(c.values()) and not errors and 'error' not in result);print(json.dumps(result),flush=True);b.close()
sys.exit(0 if result['passed'] else 1)
