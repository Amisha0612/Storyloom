import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
const marker='storyloom-editorial-home-v32';
export function applyEditorialHome(html,css){
 assert(html.includes('id="storyloom-next-ux-v31"'),'V31 baseline missing');
 assert(html.includes('sl-dashboard-v2'),'Native dashboard registration missing');
 if(html.includes('id="'+marker+'"'))return html;
 assert.equal(html.split('</body>').length,2);
 assert(!/<\/style/i.test(css),'Invalid stylesheet');
 return html.replace('</body>',()=>'<style id="'+marker+'">'+css+'</style></body>');
}
if(process.argv[1]&&new URL(import.meta.url).pathname===new URL('file://'+process.argv[1]).pathname){
 const css=readFileSync(new URL('./storyloom-editorial-home.css',import.meta.url),'utf8');
 const file='index.html',before=readFileSync(file,'utf8'),after=applyEditorialHome(before,css);
 if(after!==before){writeFileSync(file+'.editorial-tmp',after);renameSync(file+'.editorial-tmp',file);}
 console.log('V32 editorial homepage: native dashboard settings preserved');
}
