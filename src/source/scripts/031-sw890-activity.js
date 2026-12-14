
let sw890Last=performance.now(),sw890Input=sw890Last,sw890WasActive=false,sw890Previous=null;
function sw890Active(){return !sw954Restoring&&!!pdfDoc&&!!pdfSession&&!pdfSession.paused&&!pdfSession.ended&&!document.hidden&&document.hasFocus()&&(document.body.dataset.sw844Page==='pdfReader'||document.querySelector('.tab.active')?.dataset.tab==='pdfReader')}
function sw890Tick(){const now=performance.now(),active=sw890Active(),session=pdfSession;if(session&&session===sw890Previous&&active&&sw890WasActive){session.activeMs=(session.activeMs||0)+Math.max(0,Math.min(now-sw890Last,1500,sw890Input+120000-sw890Last))}sw890Last=now;sw890WasActive=active;sw890Previous=session;}
function sw890Record(b){const session=pdfSession;if(!session||!b)return false;const minutes=Math.floor((session.activeMs||0)/60000),pages=session.pages||0;if(!minutes&&!pages)return false;const key=session.id+'|'+session.startedAt,ss=trackerData.sessions||[];let entry=ss.find(x=>x.pdfSessionId===key);if(entry&&entry.minutes===minutes&&entry.pages===pages)return false;if(!entry){entry={id:session.id,title:b.title,author:b.author,date:localDateString(new Date(session.startedAt)),mood:'PDF reading',thought:'PDF: '+pdfFileName,pdfSessionId:key};ss.unshift(entry)}entry.minutes=minutes;entry.pages=pages;trackerData.sessions=ss;return true;}
function sw890Flush(){sw890Tick();if(sw954Restoring||!pdfSession)return 'unavailable';const session=pdfSession,b=sw833VisibleBooks().find(x=>bookKey(x)===session.id);if(!b)return 'unavailable';if(!(Math.floor((session.activeMs||0)/60000)||session.pages))return 'empty';const owner=trackerData,previous=(owner.sessions||[]).map(x=>({...x}));if(!sw890Record(b))return 'already';if(persistTracker())return 'saved';if(trackerData===owner)owner.sessions=previous;return 'failed';}
function slPdfActivityAction(action){
 const session=pdfSession;
 if(sw954Restoring||!pdfDoc||!session||session.id!==pdfActiveBookKey)return {ok:false,message:'Open a PDF first.'};
 const result=sw890Flush();
 if(result==='failed'||result==='unavailable')return {ok:false,message:'Activity could not be saved. Your reading position is retained. Try again.'};
 const saved=result==='empty'?'No full minute or completed page to log yet.':'Activity saved.';
 if(action==='pause'&&!session.ended){session.paused=true;sw890WasActive=false;return {ok:true,message:'Session paused. '+saved};}
 if(action==='end'&&!session.ended){session.paused=true;session.ended=true;sw890WasActive=false;return {ok:true,message:'Session ended. '+saved};}
 if(action==='resume'){
  if(session.ended){pdfSession={id:session.id,lastPage:pdfCurrent,lastAt:Date.now(),startedAt:Math.max(Date.now(),session.startedAt+1),pages:0,minutes:0,activeMs:0,paused:false,ended:false};}
  else{session.paused=false;session.lastPage=pdfCurrent;}
  sw890Last=sw890Input=performance.now();sw890Previous=pdfSession;sw890WasActive=false;
  return {ok:true,message:session.ended?'New reading session started.':'Session resumed.'};
 }
 return {ok:true,message:result==='already'?'Activity is already saved.':saved};
}

for(const event of ['pointerdown','pointermove','keydown','wheel','touchstart'])document.addEventListener(event,()=>{if(sw890Active())sw890Input=performance.now()},{passive:true});
setInterval(sw890Flush,1000);document.addEventListener('visibilitychange',sw890Flush);window.addEventListener('blur',sw890Flush);window.addEventListener('pagehide',sw890Flush);
