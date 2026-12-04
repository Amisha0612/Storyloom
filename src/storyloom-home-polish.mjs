import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
export function polishHome(html,css){
 assert(html.includes('id="storyloom-next-ux-v31"'),'V31 baseline required');
 if(html.includes('id="storyloom-home-polish-v37"'))return html;
 const replace=(a,b)=>{assert.equal(html.split(a).length,2,'Home polish anchor: '+a);html=html.replace(a,()=>b)};
 replace("const launch=btn('⌕  Search books & authors'","const launch=btn('⌕  Quick find'");
 replace("const slDashCustomize=B('Customise dashboard',","const slDashCustomize=B('Customize dashboard',");
 replace('</body>','<style id="storyloom-home-polish-v37">'+css+'</style></body>');
 return html;
}
if(process.argv[1]&&new URL(import.meta.url).pathname===new URL('file://'+process.argv[1]).pathname){const f='index.html',before=readFileSync(f,'utf8'),after=polishHome(before,readFileSync(new URL('./storyloom-home-polish.css',import.meta.url),'utf8'));if(before!==after){writeFileSync(f+'.home-tmp',after);renameSync(f+'.home-tmp',f)}console.log('HOME POLISH V37: exact V31 layout, scoped CSS and existing native controls');}
