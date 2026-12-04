// Run from the extracted Cloud-only package on an authenticated operator machine.
// No automatic production promotion, no credential exports, no paid services.
import {spawnSync} from 'node:child_process';
import {readFileSync,existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
const root=fileURLToPath(new URL('../',import.meta.url));
const project='prj_QL64QnGBaHcL9O4Ax677F08dld3D', team='team_vrqAUTAPWBfZhYG65esusS4q', scope='amishasam80-6545';
const args=process.argv.slice(2);if(args.length>1||(args.length&&!['--initialize','--check-link'].includes(args[0])))throw Error('Usage: node ops/deploy-preview.mjs [--initialize|--check-link]');
if(process.versions.node.split('.')[0]!=='22')throw Error('Use Node.js 22 for this release.');
const linkFile=path.join(root,'.vercel','project.json');
function checkLink(){const linked=JSON.parse(readFileSync(linkFile,'utf8'));if(linked.orgId!==team||linked.projectId!==project)throw Error('Wrong linked project. Use a fresh extracted Storyloom Cloud folder. No deployment was sent.');}
function run(program,argv,{capture=false}={}){const r=spawnSync(program,argv,{cwd:root,encoding:'utf8',stdio:capture?['ignore','pipe','inherit']:'inherit',maxBuffer:8*1024*1024});if(r.error)throw new Error(program+' unavailable: '+r.error.code);if(r.status!==0)throw Error(program+' failed; no further deployment steps will run.');return r.stdout?.trim();}
const vc=(argv,opts)=>run('vercel',['--scope',scope,...argv],opts);
if(existsSync(linkFile))checkLink();
if(args[0]==='--check-link'){checkLink();console.log('Exact Storyloom Cloud project link verified.');process.exit(0);}
run('vercel',['--version']);
if(!existsSync(linkFile))vc(['link','--yes','--project',project]);checkLink();
run('npm',['install','--ignore-scripts','--omit=dev','--omit=optional','--no-audit','--no-fund']);
run('npm',['run','audit:release']);run('npm',['test']);run('npm',['run','build']);
if(args[0]==='--initialize')vc(['env','run','-e','preview','--','node','ops/turso-admin.mjs','init']);
// Exact project checked again; deploy always targets preview, never production.
checkLink();const out=vc(['deploy','--yes'],{capture:true});
const url=out?.split(/\r?\n/).at(-1);const u=new URL(url);if(u.protocol!=='https:'||!u.hostname.endsWith('.vercel.app')||u.origin!==url)throw Error('Preview URL was not recognized. Inspect the Vercel project dashboard.');
console.log('Preview deployment URL: '+url);
const raw=vc(['curl','/api/health','--deployment',url,'--fail','--silent','--show-error'],{capture:true});
const health=JSON.parse(raw);if(health.status!=='ok'||health.service!=='storyloom-cloud'||health.storage!=='turso')throw Error('Hosted database health not verified. Do not promote.');
console.log('Hosted Turso health passed. No production promotion performed. Verify two accounts and PDF reading before sharing.');
