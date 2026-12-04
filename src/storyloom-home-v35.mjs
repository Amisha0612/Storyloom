import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {Script} from 'node:vm';
import {homeModel} from './storyloom-home-v34-model.mjs';
import {HOME_EDITIONS,chooseEditorial} from './storyloom-home-v35-catalogue.mjs';
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8');
export function assembleHome(html,css,runtime){
 assert(html.includes('id="storyloom-next-ux-v31"'),'V31 baseline required');
 assert(html.includes('slRegisterDashboardWidgets'),'Dashboard required');
 if(html.includes('id="storyloom-home-v35"'))return html;
 assert(!/<\/style/i.test(css)&&!/<\/script/i.test(runtime));
 const script='('+runtime.trim()+')('+homeModel.toString()+','+JSON.stringify(HOME_EDITIONS)+','+chooseEditorial.toString()+');';
 new Script(script,{filename:'storyloom-home-v35.js'});
 assert.equal(html.split('</body>').length,2);
 return html.replace('</body>',()=>'<style id="storyloom-home-v35">'+css+'</style><script id="storyloom-home-v35-script">'+script+'</script></body>');
}
if(process.argv[1]&&new URL(import.meta.url).pathname===new URL('file://'+process.argv[1]).pathname){const file='index.html',old=readFileSync(file,'utf8'),next=assembleHome(old,read('./storyloom-home-v35.css'),read('./storyloom-home-v34.js'));if(next!==old){writeFileSync(file+'.home-tmp',next);renameSync(file+'.home-tmp',file)}console.log('V35 editorial shelves populated independently of personal library');}
