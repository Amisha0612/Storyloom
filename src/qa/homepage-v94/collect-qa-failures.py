#!/usr/bin/env python3
"""Read existing runner reports. Never modify source or mark anything passed."""
import argparse,json,re
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('root',type=Path);p.add_argument('--report-dir',type=Path);p.add_argument('--output',type=Path,default=Path.home()/'Downloads'/'Storyloom_QA_Failure_Details.json');a=p.parse_args();root=a.root.expanduser().resolve()
if a.report_dir: directory=a.report_dir.expanduser().resolve()
else:
 paths=list((root/'qa-artifacts'/'homepage-v79-resumable').glob('*/summary-all.json'))
 if not paths:raise SystemExit('No summary-all.json found. Supply --report-dir explicitly.')
 directory=max(paths,key=lambda x:x.stat().st_mtime).parent
summary=json.loads((directory/'summary-all.json').read_text());results=summary.get('results',{});failures=[]
for key,v in results.items():
 if v.get('passed') is True:continue
 log=directory/(key+'.log');parsed=[];lines=[]
 if log.is_file():
  for line in log.read_text(errors='replace').splitlines():
   try:r=json.loads(line)
   except ValueError:lines.append(line);continue
   if isinstance(r,dict) and 'checks' in r:parsed.append({'falseChecks':[k for k,val in r.get('checks',{}).items() if val is not True],'error':r.get('error'),'errors':r.get('errors'),'identity':{k:r.get(k) for k in ('width','mode','theme','empty','palette','motion','sourceSha256') if k in r}})
 # Errors are truncated; no environment dump, library data or screenshot included.
 item={'scenario':key,'exitCode':v.get('exitCode'),'runnerError':v.get('error'),'rows':parsed,'logPresent':log.is_file()}
 if not parsed:item['tracebackTail']='\n'.join(lines[-12:])[:2000]
 failures.append(item)
report={'sourceSha256':summary.get('sourceSha256'),'qaFingerprint':summary.get('qaFingerprint'),'expected':summary.get('expected'),'executed':summary.get('executed'),'passed':summary.get('passed'),'failed':len(failures),'failures':failures}
a.output.parent.mkdir(parents=True,exist_ok=True);a.output.write_text(json.dumps(report,indent=2));print(f'Collected {len(failures)} failing scenarios: {a.output}');print('Review diagnostic error messages for private data before sharing.')
