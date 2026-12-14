(function installLauncherClearance(win=window){
 const doc=win.document;
 // Mobile dock remains governed by its existing separate clearance stage.
 doc.addEventListener('focusin',e=>{const target=e.target,launcher=doc.getElementById('sw878Launch');if(!target?.getBoundingClientRect||!launcher||target===launcher||launcher.contains(target)||target.closest('dialog,[role="dialog"],#sl40Dock')||!win.matchMedia('(min-width:761px)').matches)return;
  win.requestAnimationFrame(()=>{if(doc.activeElement!==target||!target.isConnected||win.getComputedStyle(launcher).position!=='fixed')return;const a=target.getBoundingClientRect(),b=launcher.getBoundingClientRect();if(b.width>0&&b.height>0&&a.width>0&&a.height>0&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)target.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});});
 });
})();