import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {Script} from 'node:vm';
import {readingEditionSelection} from './storyloom-reading-edition-model.mjs';
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8');
export function integrateReadingEdition(html,css,js){
 assert(html.includes('id="storyloom-next-ux-v31"'),'V31 baseline required');
 if(html.includes('id="storyloom-reading-edition-v36"'))return html;
 const runtime='('+js.trim()+')('+readingEditionSelection.toString()+')';
 new Script(runtime);
 const replace=(a,b)=>{assert.equal(html.split(a).length,2,'Reading Edition anchor: '+a.slice(0,100));html=html.replace(a,()=>b)};
 replace('window.slRegisterDashboardWidgets(entries);','entries.unshift('+runtime+');window.slRegisterDashboardWidgets(entries);');
 replace("const rank=[find(w=>w.node.querySelector('#currentlyReading')),","const rank=['sl-v2-reading-edition',find(w=>w.node.querySelector('#currentlyReading')),");
 replace("const visible=['sl-v2-shortcuts'","const visible=['sl-v2-reading-edition','sl-v2-shortcuts'");
 replace('if(saved){order=slDashboardOrder(order,initial.order,rank);}',"if(saved){order=slDashboardOrder(order,initial.order,rank);if(!initial.order.includes('sl-v2-reading-edition')){order=order.filter(id=>id!=='sl-v2-reading-edition');order.unshift('sl-v2-reading-edition');hidden.delete('sl-v2-reading-edition');}}");
 replace("const slDashCustomize=B('Customise dashboard',","const slDashCustomize=B('Customize dashboard',");
 replace('</body>','<style id="storyloom-reading-edition-v36">'+css+'</style></body>');
 return html;
}
if(process.argv[1]&&new URL(import.meta.url).pathname===new URL('file://'+process.argv[1]).pathname){const f='index.html',before=readFileSync(f,'utf8'),after=integrateReadingEdition(before,read('./storyloom-reading-edition.css'),read('./storyloom-reading-edition.js'));if(after!==before){writeFileSync(f+'.edition-tmp',after);renameSync(f+'.edition-tmp',f)}console.log('READING EDITION V36: native widgets, theme palette and existing navigation preserved');}
