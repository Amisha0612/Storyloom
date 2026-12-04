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
