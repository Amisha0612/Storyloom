import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {applyUx} from '../storyloom-next-ux.mjs';
const pairs=JSON.parse(readFileSync(new URL('../storyloom-next-ux-anchors.json',import.meta.url),'utf8'));
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
test('cumulative UX overlay is present and repeatable without duplicate injection',()=>{
 assert.equal(html.split('id="storyloom-next-ux-v31"').length,2);
 assert.equal(html.split('id="storyloom-next-ux-v31-script"').length,2);
 assert.equal(applyUx(html).html,html);
 for(const [name,,after] of pairs)assert(html.includes(after)||(name==='author auto search'&&html.includes('if(!sl63gAutoAttempted&&!sl47Busy&&dialog.open&&q.length>=2)'))||(name==='PDF turn'&&html.includes('pdfCurrent=target;window.slPageTurn?.play(slTurn,canvas);const editionIdentity'))||(name==='book detail transition'&&html.includes("window.slReleaseMotion?.detail(enc);const refresh="))||(name==='successful completion'&&html.includes("window.slNativeMotion?.celebrate();window.slReleaseMotion?.confirm('finished')")),name);
});
test('PDF turn follows successful persistence and visible page commit',()=>{
 const i=html.indexOf('const slTurn=window.slPageTurn?.capture');
 const j=html.indexOf('pdfCurrent=target;window.slPageTurn?.play',i);
 assert(i>0&&j>i);
 assert(html.slice(i,j).includes("drawImage(frame,0,0)"));
 assert(html.lastIndexOf('if(!persistTracker())',i)<i);
});
test('unknown release input fails closed',()=>{
 assert.throws(()=>applyUx('<html><body></body></html>'),/Missing or ambiguous release anchor/);
});

test('native detail and completion hooks coexist with route navigation, without duplicate book-cover animation',()=>{
 let baseline=html.replace(/<style id="storyloom-next-ux-v31">[\s\S]*?<\/style>\s*<script id="storyloom-next-ux-v31-script">[\s\S]*?<\/script>/,'');
 for(const [name,before,after] of pairs){if(baseline.includes(after))baseline=baseline.replace(after,()=>before);}
 const [,,pdfAfter]=pairs.find(x=>x[0]==='PDF turn');
 const pdfBefore=pairs.find(x=>x[0]==='PDF turn')[1];
 const editionTurn="const slTurnDirection=target>pdfCurrent?1:-1;pdfCurrent=target;if(pageChanged&&!stagedCanvas&&!alreadySaved)window.slReaderNavigation?.turn(canvas,slTurnDirection);const editionIdentity";
 if(baseline.includes("pdfCurrent=target;window.slPageTurn?.play(slTurn,canvas);const editionIdentity"))baseline=baseline.replace("pdfCurrent=target;window.slPageTurn?.play(slTurn,canvas);const editionIdentity",editionTurn);
 if(baseline.includes(pdfBefore))baseline=baseline.replace(pdfBefore,editionTurn+"=null;void sl63vPdfText.update();");
 baseline=baseline.replace("label.textContent='Explore the listed reading order';","label.textContent='Filter reading order';");
 const [,,detail]=pairs.find(x=>x[0]==='book detail transition');
 const [,,completion]=pairs.find(x=>x[0]==='successful completion');
 const originalDetail=pairs.find(x=>x[0]==='book detail transition')[1];
 const originalCompletion=pairs.find(x=>x[0]==='successful completion')[1];
 if(!baseline.includes(originalDetail)){baseline=baseline.replace("window.slReleaseMotion?.detail(enc);const refresh=", "window.slNativeMotion?.detail(enc);const refresh=");}else baseline=baseline.replace(originalDetail,originalDetail.replace("const refresh=","window.slDetailRoute?.opened('book',enc);window.slNativeMotion?.detail(enc);const refresh="));
 if(baseline.includes(originalCompletion))baseline=baseline.replace(originalCompletion,originalCompletion.replace("sw831Refresh()}","sw831Refresh();if(chosenShelf==='read'&&old.shelf!=='read')window.slNativeMotion?.celebrate()}"));
 else baseline=baseline.replace("{window.slNativeMotion?.celebrate();window.slReleaseMotion?.confirm('finished')}","window.slNativeMotion?.celebrate()");
 baseline=baseline.replace('</body>',"<script>function fixture(){run(document.getElementById('bookDetailsCover'),'sl29-flip')}</script></body>");
 const out=applyUx(baseline).html;
 assert(out.includes("window.slReleaseMotion?.detail(enc);const refresh="));
 assert(!out.includes("run(document.getElementById('bookDetailsCover'),'sl29-flip')"));
 assert(out.includes("window.slNativeMotion?.celebrate();window.slReleaseMotion?.confirm('finished')"));
 assert(out.includes("window.slDetailRoute?.opened('book',enc)"));
 assert(out.includes('pdfCurrent=target;window.slPageTurn?.play(slTurn,canvas);const editionIdentity'));
 assert(!out.includes('window.slReaderNavigation?.turn(canvas,slTurnDirection)'));
});
