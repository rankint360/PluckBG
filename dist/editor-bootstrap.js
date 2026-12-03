// Keep the first screen usable while the full captured editor loads on intent.
const entry=document.querySelector('script[data-editor-module]')?.dataset.editorModule;
let pending;
window.replicaEnsureEditor=()=>pending ||= (async()=>{
 const status=document.createElement('div');status.id='editor-loading-status';status.setAttribute('role','status');status.textContent='Loading image tools…';document.body.append(status);
 try{
  await Promise.all([...document.querySelectorAll('link[data-editor-style]')].map(link=>new Promise((resolve,reject)=>{
   link.onload=resolve;link.onerror=()=>reject(Error('Editor styles could not load. Please retry.'));link.rel='stylesheet';link.href=link.dataset.editorStyle;
  })));
  await import(entry);
  await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  document.documentElement.removeAttribute('data-pluckbg-boot');
 }catch(error){pending=null;throw error}
 finally{status.remove()}
})();
function onScroll(){if(scrollY>20){window.removeEventListener('scroll',onScroll);window.replicaEnsureEditor().catch(error=>window.replicaServiceDialog?.(error.message))}}
if(document.body.classList.contains('pages_home')){window.addEventListener('scroll',onScroll,{passive:true});onScroll()}
