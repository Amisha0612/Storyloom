import {readFileSync,writeFileSync} from 'node:fs';
if (
  process.platform === 'linux' &&
  process.arch === 'x64' &&
  process.report.getReport().header.glibcVersionRuntime
) {
const native='goodbooks-catalogue-release-native-pdf-base.mjs';let nf=readFileSync(native,'utf8');const nfAnchor="p.dependencies['@napi-rs/canvas']='1.0.13';";if(nf.split(nfAnchor).length!==2)throw Error('Native PDF package anchor changed');nf=nf.replace(nfAnchor,nfAnchor+"p.dependencies['@napi-rs/canvas-linux-x64-gnu']='1.0.13';");
const installEnd="['install','--ignore-scripts','--omit=dev','--include=optional','--no-audit','--no-fund'],{stdio:'inherit'});";if(nf.split(installEnd).length!==2)throw Error('Native install anchor changed');nf=nf.replace(installEnd,installEnd+"delete p.dependencies['@napi-rs/canvas-linux-x64-gnu'];writeFileSync('package.json',JSON.stringify(p,null,2)+'\\n');");writeFileSync(native,nf);
}
const patch='storyloom-dashboard-v2.mjs';let fix=readFileSync(patch,'utf8');if(fix.split('new vm.Script(n);').length!==2)throw Error('Dashboard syntax fix anchor missing');fix=fix.replace('new vm.Script(n);',"n=n.replace(String.fromCharCode(92)+'nfunction applyWidgets(){',String.fromCharCode(10)+'function applyWidgets(){');new vm.Script(n);");writeFileSync(patch,fix);
const p='patch-inline-reading-notes.mjs';let t=readFileSync(p,'utf8');const a='if(window.slInlineReadingNotes)return;';if(t.split(a).length!==2)throw Error('Formatter guard anchor changed');t=t.replace(a,"if(typeof window==='undefined'||typeof document==='undefined'||typeof MutationObserver==='undefined'||typeof NodeFilter==='undefined'||window.slInlineReadingNotes)return;");writeFileSync(p,t);
const f='merge-discover-tropes.mjs',s=readFileSync(f,'utf8');if(s.includes('patch-inline-reading-notes.mjs'))throw Error('Duplicate reading note hook');writeFileSync(f,s+'\nawait import("./patch-inline-reading-notes.mjs");\nawait import("./repair-signature-dashboard.mjs");\nawait import("./refine-signature-dashboard.mjs");\nawait import("./patch-signature-dashboard.mjs");\nawait import("./legacy-dashboard-defaults-off.mjs");\nawait import("./storyloom-dashboard-v2.mjs");\nawait import("./storyloom-dashboard-polish.mjs");\nawait import("./storyloom-page-identities.mjs");\n');
await import('./prepare-discover-groups.mjs');
