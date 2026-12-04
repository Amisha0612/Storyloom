import {readFile,writeFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
const source='source',manifestPath=source+'/parts.json',templatePath=source+'/template.html';
let manifest=JSON.parse(await readFile(manifestPath,'utf8')),template=await readFile(templatePath,'utf8');
const code=await readFile('reading-activity.js','utf8');
execFileSync(process.execPath,['--check','reading-activity.js'],{stdio:'inherit'});
const prior=await readFile('index.html','utf8');
for(const marker of ['readingPage','pdfReaderPage','pdf-controls','sw852Toggle','sw852Clock','sw852Log','sw852Reset','sw890Active','sw890Flush','pdfSession','openSession','sw833VisibleBooks','bookKey','trackerData','localDateString'])assert(prior.includes(marker),'Missing integration marker '+marker);
if(!manifest.parts.some(p=>p.file.endsWith('-reading-activity-quick.js'))){
 const n=1+Math.max(...manifest.parts.map(p=>Number(p.slot.slice(-3))));if(n>500)throw Error('Source manifest cap');
 const slot='SL_SOURCE_SLOT_'+String(n).padStart(3,'0');
 const serial=1+Math.max(...manifest.parts.filter(p=>p.kind==='script').map(p=>Number(p.file.split('/')[1].slice(0,3))));
 const file='scripts/'+String(serial).padStart(3,'0')+'-reading-activity-quick.js';
 if(!/<\/body>/i.test(template))throw Error('Body anchor missing');
 template=template.replace(/<\/body>/i,'<script id="slQuickReadingActivity">@@'+slot+'@@</script>\n</body>');
 manifest.parts.push({slot,kind:'script',file});await writeFile(source+'/'+file,code);await writeFile(templatePath,template);await writeFile(manifestPath,JSON.stringify(manifest,null,2)+'\n');
}
execFileSync(process.execPath,['source/assemble.mjs','--write'],{stdio:'inherit'});
execFileSync(process.execPath,['source/assemble.mjs','--check'],{stdio:'inherit'});
const result=await readFile('index.html','utf8');assert.equal((result.match(/id="slQuickReadingActivity"/g)||[]).length,1);assert(result.includes('Automatically logging reading activity'));console.log('READING_ACTIVITY_INTEGRATION_VERIFIED');