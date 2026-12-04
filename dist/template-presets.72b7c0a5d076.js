// Restore the background branch omitted by the reference renderer input serializer.
(()=>{
 'use strict';
 const restore=window.replicaRestoreTemplate;
 window.replicaRestoreTemplate=(id,template)=>{
  restore(id,template);
  const inputs=window.replicaTemplateInputs(id,{});
  const image=Object.keys(inputs).some(key=>key.startsWith('BACKGROUND_IMAGE__'));
  const color=Object.keys(inputs).some(key=>key.startsWith('BACKGROUND_COLOR__'));
  if(!image&&!color)return;
  requestAnimationFrame(()=>{
   try{
    const selector=template.getNodeByName('BACKGROUND_SELECTOR');
    if(selector)selector.aChange(image?1:0);
    document.getElementById(image?'background-image-tab':'background-color-tab')?.click();
   }catch(error){window.replicaServiceDialog('Saved background could not be restored. '+error.message)}
  });
 };

 function labelColors(){document.querySelectorAll('[data-vue-file="./template.vue"] .color_slide').forEach(element=>{element.setAttribute('aria-label','Background color '+element.style.backgroundColor);if(element.tagName!=='BUTTON'){element.setAttribute('role','button');element.tabIndex=0}})}
 document.addEventListener('keydown',event=>{const element=event.target.closest?.('.color_slide[role="button"]');if(element&&element.tagName!=='BUTTON'&&(event.key==='Enter'||event.key===' ')){event.preventDefault();event.stopImmediatePropagation();element.click()}},true);
 document.addEventListener('DOMContentLoaded',()=>{labelColors();const host=document.querySelector('[data-vue-file="./template.vue"]');if(host)new MutationObserver(labelColors).observe(host,{childList:true,subtree:true})});
})();
