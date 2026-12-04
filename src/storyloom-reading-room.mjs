import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {Script} from 'node:vm';
import {selectRoom} from './storyloom-reading-room-model.mjs';
const marker='storyloom-reading-room-v33';
const asset=n=>readFileSync(new URL(n,import.meta.url),'utf8');
export function applyRoom(html,css,runtime){
 assert(html.includes('id="storyloom-next-ux-v31"'),'V31 release missing');
 assert(html.includes('slRegisterDashboardWidgets'),'Native dashboard missing');
 if(html.includes('id="'+marker+'"'))return html;
 assert(!/<\/style/i.test(css)&&!/<\/script/i.test(runtime));
 const script='('+runtime.trim()+')('+selectRoom.toString()+');';
 new Script(script,{filename:'storyloom-reading-room.js'});
 assert.equal(html.split('</body>').length,2);
 return html.replace('</body>',()=>'<style id="'+marker+'">'+css+'</style><script id="'+marker+'-script">'+script+'</script></body>');
}
if(process.argv[1]&&new URL(import.meta.url).pathname===new URL('file://'+process.argv[1]).pathname){
 const file='index.html',before=readFileSync(file,'utf8'),after=applyRoom(before,asset('./storyloom-reading-room.css'),asset('./storyloom-reading-room.js'));
 if(after!==before){writeFileSync(file+'.room-tmp',after);renameSync(file+'.room-tmp',file)}
 console.log('V33 reading room composed; native dashboard widgets retained');
}
