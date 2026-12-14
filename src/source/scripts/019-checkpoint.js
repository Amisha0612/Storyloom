
(function(){
const timerKey='shelfwise.timer.draft.958';
let elapsed=0, started=null, draft=false, lastSaved=-1, storageFailed=false;
try{const v=JSON.parse(swStorage.getItem(timerKey)||'null');if(v&&Number.isFinite(v.elapsed)&&v.elapsed>=0)elapsed=v.elapsed;}catch{}
function checkpoint(force=false){const ms=Math.floor(duration());if(!force&&Math.abs(ms-lastSaved)<5000)return;try{if(ms>0)swStorage.setItem(timerKey,JSON.stringify({elapsed:ms}));else swStorage.removeItem(timerKey);lastSaved=ms;storageFailed=false}catch{storageFailed=true}}
const by=id=>document.getElementById(id);
const duration=(now=performance.now())=>elapsed+(started===null?0:Math.max(0,now-started));
function format(ms){let sec=Math.floor(ms/1000);return [Math.floor(sec/3600),Math.floor(sec/60)%60,sec%60].map(x=>String(x).padStart(2,'0')).join(':')}
function paint(){if(!by('sw852Clock'))return;const slTimer=by('sw852Clock').closest('.sw852-timer');const slRunning=String(started!==null&&!draft);if(slTimer&&slTimer.dataset.slTimerRunning!==slRunning)slTimer.dataset.slTimerRunning=slRunning;let ms=duration();const text=(id,value)=>{const el=by(id);if(el&&el.textContent!==value)el.textContent=value};const disabled=(id,value)=>{const el=by(id);if(el&&el.disabled!==value)el.disabled=value};text('sw852Clock',format(ms));text('sw852Toggle',started!==null?'Pause':elapsed?'Resume':'Start');text('sw852Status',(draft?'Review session before saving':started!==null?'Reading in progress':elapsed?'Paused · resume or log session':'Ready to read · log after one minute')+(storageFailed?' · draft could not be saved on this device':''));disabled('sw852Log',ms<60000||draft);disabled('sw852Reset',(!ms&&started===null)||draft);disabled('sw852Toggle',draft); }
function pause(){if(started!==null){elapsed=duration();started=null;}}
window.sw852Toggle=function(){if(draft)return;if(started===null)started=performance.now();else pause();checkpoint(true);paint()};
window.sw852Reset=function(){if(draft)return;if(duration()&&!confirm('Discard this unsaved reading timer?'))return;elapsed=0;started=null;checkpoint(true);paint()};
window.sw852Log=function(){if(draft||duration()<60000)return;pause();checkpoint(true);openSession();by('sessionMinutes').value=Math.floor(elapsed/60000);by('sessionPages').value=0;draft=true;paint()};
// Reset only after the existing session save succeeds and closes the form.
const originalSave=window.saveSession,originalClose=window.closeSession;
let saving=false;
window.closeSession=function(...args){let result=originalClose.apply(this,args);if(draft){if(saving){elapsed=0;started=null;checkpoint(true);}draft=false;paint();}return result;};
window.saveSession=function(...args){saving=true;try{return originalSave.apply(this,args)}finally{saving=false;paint()}};
window.addEventListener('pagehide',()=>checkpoint(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint(true)});
window.addEventListener('beforeunload',e=>{checkpoint(true);if(storageFailed&&duration()>=1000){e.preventDefault();e.returnValue='';}});
setInterval(()=>{checkpoint();paint()},500);paint();
})();
