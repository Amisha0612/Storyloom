let slCatalogueClassificationIndex=null,slCatalogueClassificationLoading=false;
function slCatalogueClassificationLookup(b){return slCatalogueClassificationIndex?.lookup(b)||null;}
function slLoadCatalogueClassificationIndex(){
 if(slCatalogueClassificationIndex||slCatalogueClassificationLoading||!/^https?:$/.test(location.protocol)||navigator.onLine===false)return;
 slCatalogueClassificationLoading=true;
 fetch('/catalogue-classifications.json?v=1-20261202',{credentials:'same-origin',cache:'force-cache'}).then(r=>{if(!r.ok)throw Error('Catalogue index unavailable');return r.json()}).then(data=>{const index=slCreateClassificationLookup(data);if(!index||!index.count)return;slCatalogueClassificationIndex=index;const page=document.body?.dataset.sw844Page||document.querySelector('.tab.active')?.dataset.tab;try{if(page==='discover'){renderDiscovery();renderRecommendations();}else if(page==='insights'){renderDNA();}}catch(e){console.warn('Classification view refresh unavailable');}}).catch(()=>{}).finally(()=>{slCatalogueClassificationLoading=false;});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(slLoadCatalogueClassificationIndex,200),{once:true});else setTimeout(slLoadCatalogueClassificationIndex,200);
window.addEventListener('online',slLoadCatalogueClassificationIndex);