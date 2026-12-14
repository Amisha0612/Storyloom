#!/usr/bin/env python3
"""Per-scenario isolated QA. Resume only exact matching source, QA code and browser runtime."""
import argparse, hashlib, json, os, signal, subprocess, sys, time
from pathlib import Path
from importlib.metadata import version

WIDTHS=(320,390,430,650,768,900,1024,1280,1440)
PALETTES=('mauve','rose','neutral')
HERE=Path(__file__).resolve().parent

def rows_of(path):
    rows=[]
    for line in path.read_text(errors='replace').splitlines():
        try: r=json.loads(line)
        except ValueError: continue
        if isinstance(r,dict) and 'checks' in r:rows.append(r)
    return rows

def row_ok(r,minimum,identity):
    checks=r.get('checks',{})
    return (isinstance(checks,dict) and len(checks)>=minimum and all(v is True for v in checks.values()) and not r.get('error') and not r.get('errors') and r.get('passed',True) is True and all(r.get(k)==v for k,v in identity.items()))

def main():
    p=argparse.ArgumentParser();p.add_argument('root',type=Path);p.add_argument('--suite',choices=['all','theme','dashboard','layout','motion','interactions','toast','flow','detail','toolbar','craft','rhythm','folio','composition','spread','handoff','ornaments','editorial','daily-folio','atlas-orbits','shared-shell','quote-rotation','series-coherence','appearance','ui-v88','atlas-stress','mobile-dock','v93-coherence','v93-contrast'],default='all');p.add_argument('--timeout',type=int,default=90);p.add_argument('--limit',type=int);p.add_argument('--case',action='append',default=[],help='Exact scenario ID; repeat to rerun selected failures without replacing full-suite summary');a=p.parse_args();root=a.root.resolve()
    if a.timeout<1 or a.limit is not None and a.limit<1:p.error('Positive timeout and limit required')
    try:from playwright.sync_api import sync_playwright
    except ImportError:sys.exit('Missing Playwright. Activate your v54 .venv or install playwright and Chromium first.')
    env={k:v for k,v in os.environ.items() if not k.startswith('SL_') and k not in {'TURSO_DATABASE_URL','TURSO_AUTH_TOKEN','STORYLOOM_TURSO_DATABASE_URL','STORYLOOM_TURSO_AUTH_TOKEN','STORYLOOM_QA_CATALOGUE_DB','STORYLOOM_QA_PUBLIC_SAMPLE','VERCEL','NODE_ENV'}}
    files=[root/'index.html',root/'qa/atlas-local/release/qa/qa-app-contrast-audit.mjs',*[HERE/x for x in ['qa.py','qa-themes.py','qa-layout-diagnostic.py','motion-qa.py','qa-recommendations.py','qa-shelf.py','qa-small-library.py','qa-v56-editorial.py','qa-component-contrast.mjs','qa-v58-toast.py','qa-v58-native.py','qa-v58-craft.py','qa-v59-flow.py','qa-v59-journey.py','qa-v61-detail.py','qa-v62-toolbar.py','qa-v63-craft.py','qa-v64-rhythm.py','qa-v65-folio.py','qa-v66-composition.py','qa-v66-stability.py','qa-v66-touch.py','qa-v67-details.py','qa-v72-spread.py','qa-v75-folio.py','qa-v76-ornaments.py','qa-v89-ornaments.py','qa-v75-handoff.py','qa-v78-editorial.py','qa-v78-motion.py','qa-v81-finish.py','qa-v81-greeting.py','qa-v82-finish.py','qa-v85-home.py','qa-v85-map.py','qa-v85-personal.py','run-resumable-qa.py']]]
    files.extend([HERE/'qa-v84-shell.py',HERE/'qa-v85-rotation.py',HERE/'v85/quotes.json',HERE/'qa-v86-coherence.py',HERE/'qa-v87-appearance.py',HERE/'v87/apply.py',HERE/'v87/craft.css',HERE/'qa-v89-appearance.py',HERE/'v88/apply.py',HERE/'v88/craft.css',HERE/'v89/apply.py',HERE/'qa-v88-ui.py',HERE/'qa-v89-ui.py',HERE/'qa-v89-map.py'])
    files.extend([root/'source/scripts/055-sl105-studio.js',root/'source/styles/441-storyloom-atlas-author-parent-v1-css.css'])
    files=list(dict.fromkeys(files+sorted(HERE.glob('*.py'))))
    for f in files:
        if not f.is_file():sys.exit('Missing required file: '+str(f))
    def fingerprint():
        h=hashlib.sha256()
        for f in files:h.update(hashlib.sha256(f.read_bytes()).digest())
        return h.hexdigest()
    initial=fingerprint(); source=hashlib.sha256(files[0].read_bytes()).hexdigest()
    # Browser executable/version must match for resumable results. No browser launched here.
    with sync_playwright() as pw:
        executable=env.get('STORYLOOM_QA_CHROMIUM') or ('/usr/bin/chromium' if Path('/usr/bin/chromium').exists() else pw.chromium.executable_path)
    if not Path(executable).is_file():sys.exit('Chromium missing. Run python -m playwright install chromium')
    runtime={'playwright':version('playwright'),'browser':str(Path(executable).resolve()),'browserVersion':subprocess.check_output([executable,'--version'],text=True,timeout=15).strip(),'python':sys.version,'platform':sys.platform}
    key=hashlib.sha256((initial+json.dumps(runtime,sort_keys=True)).encode()).hexdigest()
    out=root/'qa-artifacts'/'homepage-v79-resumable'/key[:24];out.mkdir(parents=True,exist_ok=True)
    (HERE/'previews').mkdir(parents=True,exist_ok=True)
    cases=[]
    def add(suite,name,script,minimum,identity,variables=None,args=None):cases.append((suite,name,script,minimum,identity,variables or {},args or []))
    for w in WIDTHS:
        for mode in ('light','dark'):
            for palette in PALETTES:add('theme',f'theme-{w}-{mode}-{palette}','qa-themes.py',4,{'width':w,'mode':mode,'palette':palette},{'SL_THEME_WIDTH':str(w),'SL_PALETTES':palette},[mode])
    config=[(320,'dark',False),(390,'light',False),(430,'dark',False),(650,'light',False),(768,'dark',False),(900,'light',False),(1024,'dark',False),(1280,'light',False),(1440,'dark',False),(390,'dark',True),(1280,'light',True)]
    for i,(w,m,e) in enumerate(config):add('dashboard',f'dashboard-{i}','qa.py',11 if e else 38,{'width':w,'theme':m,'empty':e},{'SL_CASES':str(i)})
    for w,m in [(1280,'dark'),(390,'light'),(320,'dark'),(900,'light'),(430,'dark'),(650,'light'),(768,'dark'),(1024,'dark'),(1440,'light')]:add('layout',f'layout-{w}-{m}','qa-layout-diagnostic.py',9,{'width':w,'theme':m},{'SL_LAYOUT_CASES':f'{w}:{m}'})
    for i,(m,w,r) in enumerate([('dark',1280,'no-preference'),('light',390,'no-preference'),('dark',320,'reduce'),('light',768,'reduce')]):add('motion',f'motion-{i}','motion-qa.py',10,{'width':w,'theme':m,'motion':r},{'SL_MOTION_CASE':str(i)})
    add('interactions','recommendations','qa-recommendations.py',12,{'librarySize':25,'width':1280});add('interactions','bookshelf','qa-shelf.py',10,{'librarySize':25,'width':1280})
    for size,w in [(1,390),(2,390),(5,1280)]:add('interactions',f'library-{size}','qa-small-library.py',6,{'librarySize':size,'width':w},{'SL_SMALL_SIZE':str(size)})
    for w,m,e,n in [(1280,'dark',False,14),(390,'light',True,5)]:add('interactions',f'editorial-{w}','qa-v56-editorial.py',n,{'width':w,'mode':m,'empty':e},{'SL_EDITORIAL_WIDTH':str(w),'SL_EDITORIAL_MODE':m,'SL_EDITORIAL_EMPTY':str(int(e))})
    for w,m,e,n in [(1280,'dark',False,31),(320,'dark',False,31),(390,'light',False,31),(390,'light',True,7)]:add('toast',f'toast-{w}-{m}-'+('empty' if e else 'populated'),'qa-v58-toast.py',n,{'width':w,'mode':m,'empty':e},{'SL_TOAST_WIDTH':str(w),'SL_TOAST_MODE':m,'SL_TOAST_EMPTY':str(int(e))})
    for w,m in [(1280,'dark'),(390,'light')]:add('toast',f'native-feedback-{w}-{m}','qa-v58-native.py',12,{'width':w,'mode':m},{'SL_TOAST_WIDTH':str(w),'SL_TOAST_MODE':m})
    add('motion','motion-craft','qa-v58-craft.py',12,{'width':1280,'mode':'dark'})
    for w in (320,390,1280):
        for m in ('light','dark'):
            for size in (0,2,25):
                for motion in (('reduce','no-preference') if size==25 else ('reduce',)):
                    add('flow',f'flow-{w}-{m}-{size}-{motion}','qa-v59-flow.py',4 if size==0 else (19 if w<500 else 12),{'width':w,'mode':m,'size':size,'motion':motion},{'SL_FLOW_WIDTH':str(w),'SL_FLOW_MODE':m,'SL_FLOW_SIZE':str(size),'SL_FLOW_MOTION':motion})
    add('flow','journey-midnight-390-dark','qa-v59-journey.py',15,{'width':390,'mode':'dark','size':25,'motion':'reduce'},{'SL_FLOW_WIDTH':'390','SL_FLOW_MODE':'dark','SL_FLOW_SIZE':'25','SL_FLOW_MOTION':'reduce'})
    for w in (320,390,1280):
        for m in ('light','dark'):
            add('detail',f'detail-{w}-{m}','qa-v61-detail.py',12 if w<=760 else 19,{'width':w,'mode':m},{'SL_DETAIL_WIDTH':str(w),'SL_DETAIL_MODE':m})
    for w in (320,390,1280):
        for m in ('light','dark'):
            add('toolbar',f'toolbar-{w}-{m}','qa-v62-toolbar.py',24,{'width':w,'mode':m},{'SL_TOOLBAR_WIDTH':str(w),'SL_TOOLBAR_MODE':m})
    for w,m,r in [(320,'dark','reduce'),(320,'light','no-preference'),(390,'dark','no-preference'),(390,'light','reduce'),(1280,'dark','no-preference'),(1280,'light','reduce')]:
        add('craft',f'craft-{w}-{m}','qa-v63-craft.py',20,{'width':w,'mode':m,'motion':r},{'SL_CRAFT_WIDTH':str(w),'SL_CRAFT_MODE':m,'SL_CRAFT_MOTION':r})
    for w,m,r in [(320,'dark','reduce'),(320,'light','reduce'),(390,'dark','no-preference'),(390,'light','no-preference'),(1280,'dark','no-preference'),(1280,'light','reduce')]:
        add('rhythm',f'rhythm-{w}-{m}','qa-v64-rhythm.py',23,{'width':w,'mode':m,'motion':r},{'SL_RHYTHM_WIDTH':str(w),'SL_RHYTHM_MODE':m,'SL_RHYTHM_MOTION':r})
    for w,m,r in [(320,'dark','reduce'),(320,'light','reduce'),(390,'dark','no-preference'),(390,'light','reduce'),(1280,'dark','no-preference'),(1280,'light','reduce')]:
        add('folio',f'folio-{w}-{m}','qa-v65-folio.py',17,{'width':w,'mode':m,'motion':r},{'SL_FOLIO_WIDTH':str(w),'SL_FOLIO_MODE':m,'SL_FOLIO_MOTION':r})
    for w in (320,390,1280):
        for m in ('light','dark'):
            add('composition',f'editorial-details-{w}-{m}','qa-v67-details.py',15,{'width':w,'mode':m,'motion':'reduce'},{'SL_FOLIO_WIDTH':str(w),'SL_FOLIO_MODE':m,'SL_FOLIO_MOTION':'reduce'})
            add('composition',f'composition-{w}-{m}','qa-v66-composition.py',21 if w<1200 else 25,{'width':w,'mode':m,'motion':'reduce'},{'SL_FOLIO_WIDTH':str(w),'SL_FOLIO_MODE':m,'SL_FOLIO_MOTION':'reduce'})
    for w,m,motion in [(1280,'dark','no-preference'),(390,'light','no-preference'),(320,'dark','reduce')]:
        add('composition',f'stability-{w}-{m}','qa-v66-stability.py',13,{'width':w,'mode':m,'motion':motion},{'SL_FOLIO_WIDTH':str(w),'SL_FOLIO_MODE':m,'SL_FOLIO_MOTION':motion})
    for w,m in [(390,'dark'),(1280,'light')]:
        add('composition',f'touch-shelf-{w}-{m}','qa-v66-touch.py',8,{'width':w,'mode':m,'motion':'no-preference'},{'SL_FOLIO_WIDTH':str(w),'SL_FOLIO_MODE':m,'SL_FOLIO_MOTION':'no-preference'})
    for w in (320,390,1280):
        for m in ('light','dark'):
            for e in (False,True):
                add('spread',f'spread-{w}-{m}-{e}','qa-v75-folio.py',5 if e else (26 if w>=1200 else 24),{'width':w,'mode':m,'empty':e},args=[str(w),m]+(['empty'] if e else []))
    for w in (320,390,1280):
        for m in ('light','dark'):
            if w<=760:add('handoff',f'handoff-{w}-{m}','qa-v78-motion.py',5,{'width':w,'mode':m},args=[str(w),m])
            else:add('handoff',f'handoff-{w}-{m}','qa-v75-handoff.py',21,{'width':w,'mode':m},{'SL_FOLIO_WIDTH':str(w),'SL_FOLIO_MODE':m})
    for w in (320,390,1280):
        for m in ('light','dark'):
            add('ornaments',f'ornaments-{w}-{m}','qa-v89-ornaments.py',19 if w<=760 else 17,{'width':w,'mode':m,'motion':'no-preference'},args=[str(w),m])
    for w in (320,390,430,650,768,1024,1280,1440):
        for m in ('light','dark'):
            add('editorial',f'editorial-v81-{w}-{m}','qa-v81-finish.py',24 if w<=760 else 20,{'width':w,'mode':m,'empty':False},args=[str(w),m]+(['motion'] if w<=760 else []))
    add('editorial','editorial-v81-greeting','qa-v81-greeting.py',10,{'width':1280,'mode':'light','empty':False},args=['1280','light'])
    for w,m in [(390,'light'),(1280,'dark')]:
        add('editorial',f'editorial-v81-first-reader-{w}-{m}','qa-v81-finish.py',6,{'width':w,'mode':m,'empty':True},args=[str(w),m,'empty'])
    for w in (320,390,1280):
        for m in ('light','dark'):
            add('editorial',f'editorial-v78-motion-{w}-{m}','qa-v78-motion.py',5,{'width':w,'mode':m,'motion':'no-preference'},args=[str(w),m])
    for w in (320,390,430,650,768,1024,1280,1440):
        for m in ('light','dark'):
            add('daily-folio',f'daily-folio-{w}-{m}','qa-v85-home.py',26 if w<=760 else (47 if w<1050 else 51),{'width':w,'mode':m,'empty':False},args=[str(w),m,'motion'])
    for w,m in [(390,'light'),(1280,'dark')]:
        add('daily-folio',f'daily-folio-empty-{w}-{m}','qa-v85-home.py',5,{'width':w,'mode':m,'empty':True},args=[str(w),m,'empty'])
    for w in (320,390,650,768,1024,1280,1440):
        for m in ('light','dark'):
            for dense in (False,True):
                add('atlas-orbits',f'atlas-orbits-{w}-{m}-{dense}','qa-v85-map.py',14,{'width':w,'mode':m,'empty':False,'dense':dense},args=[str(w),m]+(['dense'] if dense else []))
    for w in (390,1024,1280,1440):
        for m in ('light','dark'):
            add('shared-shell',f'shared-shell-{w}-{m}','qa-v84-shell.py',13 if w>=1050 else 8,{'width':w,'mode':m,'empty':False},args=[str(w),m])
    add('quote-rotation','quote-rotation-thirty-days','qa-v85-rotation.py',39,{'width':1280,'mode':'light','empty':False},args=['1280','light'])
    add('daily-folio','collection-progress-personal','qa-v85-personal.py',8,{'width':1280,'mode':'dark','empty':False},args=['1280','dark'])
    for w,m in [(390,'light'),(390,'dark'),(1280,'light'),(1280,'dark')]:
        for first in (False,True):
            add('series-coherence',f'series-coherence-{w}-{m}-{first}','qa-v86-coherence.py',19,{'width':w,'mode':m,'empty':False,'first':first},args=[str(w),m]+(['first'] if first else []))
    for w in (320,390,768,1280,1440):
        for legacy in (False,True):
            add('appearance',f'appearance-{w}-{legacy}','qa-v89-appearance.py',16,{'width':w,'legacy':legacy},args=[str(w)]+(['legacy'] if legacy else []))
    for w,m,e in [(320,'light',False),(320,'dark',False),(390,'light',False),(390,'dark',False),(430,'dark',False),(768,'light',False),(1280,'light',False),(1280,'dark',False),(390,'light',True),(1280,'dark',True)]:
        add('ui-v88',f'ui-v88-{w}-{m}-{e}','qa-v89-ui.py',12 if e else (21 if w<=760 else 14),{'width':w,'mode':m,'empty':e},args=[str(w),m]+(['empty'] if e else []))
    for w,h in [(390,844),(1280,900)]:
        for m in ('light','dark'):
            add('v93-coherence',f'v93-coherence-{w}-{m}','qa-v93-coherence.py',20,{'width':w,'mode':m,'height':h,'empty':False},args=[str(w),m,str(h)])
    for w in (320,390,1280):
        for m in ('light','dark'):
            for palette in PALETTES:add('v93-contrast',f'v93-contrast-{w}-{m}-{palette}','qa-v93-contrast.py',6,{'width':w,'mode':m,'palette':palette},{'SL_THEME_WIDTH':str(w),'SL_PALETTES':palette},[m])
    add('atlas-stress','atlas-stress-1280-dark','qa-v89-map.py',20,{'width':1280,'mode':'dark','dense':True,'stress':True},args=['1280','dark','dense','stress'])
    for w,h in [(320,640),(390,844),(430,932)]:
        for m in ('light','dark'):
            add('mobile-dock',f'mobile-dock-{w}-{h}-{m}','qa-v91-dock.py',13,{'width':w,'mode':m,'height':h,'empty':False},args=[str(w),m,str(h)])
    chosen=[c for c in cases if a.suite=='all' or c[0]==a.suite]
    if a.case:
        unknown=set(a.case)-{c[1] for c in chosen}
        if unknown:p.error('Unknown scenario ID(s): '+', '.join(sorted(unknown)))
        chosen=[c for c in chosen if c[1] in a.case]
    results={};attempts=0
    def write(path,data):
        tmp=path.with_suffix('.tmp');tmp.write_text(json.dumps(data,indent=2));tmp.replace(path)
    for suite,name,script,minimum,identity,variables,args in chosen:
        if fingerprint()!=initial:sys.exit('Source or QA changed during run; refusing to combine evidence')
        record=out/(name+'.json');log=out/(name+'.log');old=None
        if record.is_file() and log.is_file():
            try:old=json.loads(record.read_text())
            except ValueError:pass
        if old and old.get('key')==key and old.get('exitCode')==0 and old.get('passed') is True and old.get('logSha256')==hashlib.sha256(log.read_bytes()).hexdigest():
            rows=rows_of(log)
            if len(rows)==1 and row_ok(rows[0],minimum,identity):results[name]=old;print(name,'PASS (resumed)',flush=True);continue
        if a.limit is not None and attempts>=a.limit:continue
        attempts+=1;error=None;rc=None
        with log.open('w') as f:
            proc=subprocess.Popen([sys.executable,str(HERE/script),str(root),*args],cwd=root,env={**env,**variables},stdout=f,stderr=subprocess.STDOUT,start_new_session=True)
            try:rc=proc.wait(timeout=a.timeout)
            except (subprocess.TimeoutExpired,KeyboardInterrupt) as exc:
                error=type(exc).__name__
                try:os.killpg(proc.pid,signal.SIGKILL)
                except ProcessLookupError:pass
                proc.wait()
                if isinstance(exc,KeyboardInterrupt):raise
        rows=rows_of(log);ok=rc==0 and len(rows)==1 and row_ok(rows[0],minimum,identity) and fingerprint()==initial
        r={'key':key,'passed':ok,'exitCode':rc,'error':error,'rows':len(rows),'identity':identity,'assertions':len(rows[0].get('checks',{})) if len(rows)==1 else 0,'logSha256':hashlib.sha256(log.read_bytes()).hexdigest()};write(record,r);results[name]=r;print(name,'PASS' if ok else ('TIMEOUT' if error=='TimeoutExpired' else f'FAIL (exit={rc}, rows={len(rows)})'),flush=True)
        if not ok:print('  Log:',log,flush=True)
    passed=sum(r['passed'] for r in results.values());report={'sourceSha256':source,'qaFingerprint':initial,'runtime':runtime,'suite':a.suite,'expected':len(chosen),'executed':len(results),'passed':passed,'complete':passed==len(chosen),'releaseReady':False,'manualAndHistoricalGatesStillRequired':True,'results':results};write(out/(f'summary-{a.suite}-selected.json' if a.case else f'summary-{a.suite}.json'),report);print(json.dumps({k:v for k,v in report.items() if k not in ('results','runtime')}));print('Reports:',out);return 0 if report['complete'] else 1

if __name__=='__main__':sys.exit(main())
