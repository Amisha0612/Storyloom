async function slPdfKeepOpenedCopy({file,id,hash,current}){
 if(swProfile.demo||!current()||!file||!id||file.size<=0||file.size>100*1024*1024)return 'skipped';
 const active=()=>current()&&pdfOpenedFile===file&&pdfActiveBookKey===id&&!!pdfDoc;
 if(!active()||!await sl64PdfSignature(file)||!active())return 'skipped';
 const existing=await sl64dPdfMutation(id,'review',null,null,active);
 if(!active())return 'skipped';
 if(existing){
  const saved=await operation('readonly',id,undefined,active);
  if(!active())return 'skipped';
  if(!saved?.blob)return 'skipped';
  const savedHash=sl64cValidHash(saved.contentSha256)?saved.contentSha256:await sl64cPdfHash(await saved.blob.arrayBuffer());
  if(!active())return 'skipped';
  if(sl64cValidHash(hash)&&savedHash===hash){status('PDF already saved on this device.');return 'existing';}
  status('A different PDF is already stored. Keep PDF on device lets you choose whether to replace it.');return 'different';
 }
 await sl64dPdfMutation(id,'save',null,{blob:file,name:file.name,contentSha256:hash},active);
 if(!active())return 'skipped';
 const saved=await operation('readonly',id,undefined,active);
 if(!active())return 'skipped';
 if(!saved?.blob||saved.blob.size!==file.size||saved.name!==file.name||saved.contentSha256!==hash)throw Error('Stored PDF could not be verified.');
 status('PDF saved on this device. Open stored PDF to resume after refreshing.');
 if($('sw884Library').open)await refreshLibrary();
 return 'saved';
}
window.slPdfKeepOpenedCopy=slPdfKeepOpenedCopy;
