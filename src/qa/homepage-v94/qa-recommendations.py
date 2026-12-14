from pathlib import Path
from playwright.sync_api import sync_playwright
import json,sys,os
root=Path(sys.argv[1]); raw=(root/'index.html').read_text(); seed=raw[raw.index('function slAtlasSampleSeed'):raw.index('function sw8DemoData')]; inject=(root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs').read_text().split('`<script>')[1].split('</script>`')[0]; audit=(Path(__file__).parent/'qa-component-contrast.mjs').read_text().split('export const contrastAudit=')[1].split(';\n\n// Non-text')[0]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.environ.get('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else None),args=['--no-sandbox','--disable-dev-shm-usage'])
 for size,w in [(25,1280)]:
  pg=b.new_page(viewport={'width':w,'height':850},color_scheme='dark',reduced_motion='reduce');pg.route('**/*',lambda r:r.abort());pg.set_default_timeout(4000);errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));c={};result={'librarySize':size,'width':w}
  try:
   ins=inject.replace('${seed}',seed).replace('${empty}','false').replace('${theme}','dark').replace("${theme==='dark'?'1':'0'}",'1').replace("local.setItem('sw8.qa.demoSandbox.shelfwise.tracker.v1',JSON.stringify(data));",f"data.libraryBase.books=data.libraryBase.books.slice(0,{size});for(const b of data.libraryBase.books){{if(b.bookId==='custom-demo-atlas-lotr-1')b.pages=180;if(b.bookId==='custom-demo-atlas-hdm-0')b.pages=460;}}local.setItem('sw8.qa.demoSandbox.shelfwise.tracker.v1',JSON.stringify(data));")
   pg.set_content(raw.replace('<head>','<head><script>'+ins+'</script>',1),wait_until='domcontentloaded');pg.wait_for_function('typeof window.sw878Navigate==="function"');pg.evaluate("window.sw878Navigate('reading')");pg.wait_for_function("document.querySelector('#ll-new')?.dataset.llMounted==='true'"); R=pg.locator('#ll-new');c['fit']=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2'); c['realShelf']=R.locator('.ll-mini-book').count()==pg.evaluate('Math.min(swRows().length,96)');c['actualSize']=pg.evaluate('swRows().length')==size
   if size==25:
    pg.get_by_role('button',name='Customize dashboard',exact=True).click(); D=pg.locator('.ll-custom-dialog');D.get_by_role('button',name='Show all',exact=True).click();D.get_by_role('button',name='Done',exact=True).click();
    lanes=R.locator('.ll-v40-lane'); match=lanes.nth(0); quick=lanes.nth(1); counts=pg.evaluate('''()=>{let a=[...new Map(swRows().filter(swEligible).map(r=>[(r.b.title||'').trim().toLowerCase().replace(/\\s+/g,' ')+'|'+(r.b.author||'').trim().toLowerCase().replace(/\\s+/g,' '),r])).values()];return [a.length,a.filter(r=>swPages(r)>0&&swPages(r)<=300).length]}'''); c['candidateAvailability']=match.is_enabled()==(counts[0]>0) and quick.is_enabled()==(counts[1]>0);c['countsNotDisplayed']=lanes.locator('strong').count()==0;
    if match.is_enabled():
     match.click(); title=R.locator('.ll-journal-right h2').inner_text(); count=counts[0]; match.click(); c['matchCycles']=count<=1 or title!=R.locator('.ll-journal-right h2').inner_text();
     pg.evaluate("window.__stage=document.querySelector('.ll-book-stage')"); nextBtn=R.locator('.ll-v43-next');
     if nextBtn.count():nextBtn.click();c['stableStage']=pg.evaluate("window.__stage===document.querySelector('.ll-book-stage')")
    if quick.is_enabled():
     num=counts[1];quick.click();c['quickFiltered']=num>0 and (num==1 and R.locator('.ll-current-picker').count()==0 or R.locator('.ll-current-picker option').count()==num);c['quickOnly']=pg.evaluate('''()=>{let t=document.querySelector('.ll-journal-right h2').textContent;return swRows().some(r=>r.b.title===t&&swEligible(r)&&swPages(r)>0&&swPages(r)<=300)}'''); R.get_by_role('button',name='Finished',exact=True).click(); picker=R.locator('.ll-current-picker'); opts=picker.locator('option').evaluate_all('a=>a.map(e=>({title:e.textContent,value:e.value}))'); short=next((x for x in opts if x['title']=='God of Malice'),None); picker.select_option(short['value']) if short else None;R.get_by_role('button',name='Up next',exact=True).click(); lanes.nth(2).click(); title=R.locator('.ll-journal-right h2').inner_text();lanes.nth(2).click();c['surpriseNoRepeat']=count<=1 or title!=R.locator('.ll-journal-right h2').inner_text()
    else:result['quickNote']='No eligible quick reads in fixture; disabled state verified';c['quickDisabled']=True
    if R.locator('.ll-series-line').count():
     R.locator('.ll-series-line').first.click();pg.wait_for_timeout(350);c['seriesRoute']=pg.evaluate("document.body.dataset.sw844Page==='series'");result['seriesRouteValue']=pg.evaluate('document.body.dataset.sw844Page');c['detailOpen']=pg.evaluate("document.getElementById('backdrop').style.display==='flex'"); pg.evaluate('slAtlasCloseSeries(true)');pg.wait_for_timeout(200);c['seriesReturn']=pg.evaluate("document.body.dataset.sw844Page==='series'&&document.getElementById('backdrop').style.display!=='flex'")
   if size in (1,2,5):
    for tab in ['Reading','Up next','Finished']:
     R.get_by_role('button',name=tab,exact=True).click();c['fit'+tab]=pg.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
  except Exception as e:result['error']=str(e)[:500]
  result.update(checks=c,errors=errors,passed=bool(c) and all(c.values()) and not errors and 'error' not in result);print(json.dumps(result),flush=True);pg.close()
 b.close()
