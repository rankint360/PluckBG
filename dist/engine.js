// Removal stays on-device. Hosted generation sends scene prompts only, not uploaded images.
const records=new Map();let ai;let aiWorker,aiSerial=Promise.resolve(),aiJob=0;
function removeLocal(file){
 const run=()=>new Promise((resolve,reject)=>{
  const worker=aiWorker=new Worker('/ai-worker.js?v=b67002c790e4',{type:'module'}),id=++aiJob;
  let settled=false;
  const finish=(error,result)=>{
   if(settled)return;settled=true;clearTimeout(timer);
   window.removeEventListener('replica-cancel-ai',cancel);
   worker.terminate();if(aiWorker===worker)aiWorker=null;
   error?reject(error):resolve(result);
  };
  const cancel=()=>finish(Error('Background removal cancelled.'));
  const timer=setTimeout(()=>finish(Error('The AI job exceeded three minutes. Try a smaller image or close other tabs.')),180000);
  window.addEventListener('replica-cancel-ai',cancel,{once:true});
  worker.onmessage=e=>{if(e.data.id!==id)return;if(e.data.progress){progress(e.data.progress);return}finish(e.data.error?Error(e.data.error):null,e.data.result)};
  worker.onerror=e=>finish(Error(e.message||'AI worker failed. Please retry.'));
  worker.onmessageerror=()=>finish(Error('The AI worker could not return the image.'));
  worker.postMessage({id,file});
 });
 const next=aiSerial.then(run,run);aiSerial=next.catch(()=>{});return next;
}
const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
async function alreadyCutOut(file){if(file.type==='image/jpeg')return false;const im=await bitmap(file),c=makeCanvas(48,48),cx=c.getContext('2d');cx.drawImage(im,0,0,48,48);im.close();const d=cx.getImageData(0,0,48,48).data;let clear=0,border=0,n=0;for(let i=0;i<48*48;i++){if(d[i*4+3]<10)clear++;const x=i%48,y=Math.floor(i/48);if(x===0||y===0||x===47||y===47){n++;if(d[i*4+3]<10)border++}}return clear>48*48*.2&&border/n>.7}
const blob=c=>new Promise(r=>c.toBlob(r,'image/png'));
const bitmap=async src=>createImageBitmap(src instanceof Blob?src:await(await fetch(src)).blob());
window.replicaPrepareImage=async(file,onResize=window.replicaImageNotice)=>{
 if(!/^image\/(png|jpeg|webp)$/i.test(file.type))throw Error('Choose a PNG, JPEG or WebP image.');
 if(file.size>22*1024*1024)throw Error('Choose an image under 22 MB.');
 const image=await bitmap(file);let width=image.width,height=image.height;
 try{
  const limited=window.matchMedia?.('(max-width: 768px)')?.matches||(globalThis.navigator?.deviceMemory&&navigator.deviceMemory<=4),maxPixels=(limited?4:8)*1000000;
  if(width*height>maxPixels){const scale=Math.sqrt(maxPixels/(width*height));width=Math.max(1,Math.floor(width*scale));height=Math.max(1,Math.floor(height*scale));const resized=makeCanvas(width,height);resized.getContext('2d').drawImage(image,0,0,width,height);file=await blob(resized);if(!file)throw Error('This image could not be resized. Try a smaller image.');onResize?.('For reliable editing on this device, this large image was resized to '+width+' × '+height+' pixels.');}
  return {file,width,height};
 }finally{image.close()}
};
window.replicaAlreadyCutOut=alreadyCutOut;
// Template graphs keep their original client renderer, with device-local removal.
let templateUrl;
window.replicaTemplateUpload=async upload=>{
 try{
  progress('Preparing template image…');
  let file=upload.file;
  if(!file){const response=await fetch(upload.url);if(!response.ok)throw Error('Image source returned HTTP '+response.status);file=await response.blob()}
  const prepared=await window.replicaPrepareImage(file);
  const result=await alreadyCutOut(prepared.file)?prepared.file:await removeLocal(prepared.file);
  const url=URL.createObjectURL(result);if(templateUrl)URL.revokeObjectURL(templateUrl);templateUrl=url;
  return {...upload,result:{url,template:{status:'finished',foreground_type:'other',full_available:true,result_url:url}}};
 }finally{progress('')}
};
function progress(text){let e=document.getElementById('replica-ai-progress');if(!text){e?.remove();return}if(!e){e=document.createElement('div');e.id='replica-ai-progress';e.setAttribute('role','status');e.style.cssText='position:fixed;top:80px;left:50%;transform:translateX(-50%);z-index:200000;background:#fff;padding:12px 22px;border:1px solid #ddd;border-radius:24px;box-shadow:0 3px 20px #0002;font:14px Arial';const label=document.createElement('span');label.className='message';const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Cancel';cancel.style.cssText='margin-left:16px;border:0;background:transparent;color:#0875e9;cursor:pointer';cancel.onclick=()=>window.dispatchEvent(new Event('replica-cancel-ai'));e.append(label,cancel);document.body.append(e)}e.querySelector('.message').textContent=text}
async function packageLayers(result,original,JSZip){const im=await bitmap(result),c=makeCanvas(im.width,im.height),ctx=c.getContext('2d');ctx.drawImage(im,0,0);const d=ctx.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){const a=d.data[i+3];d.data[i]=d.data[i+1]=d.data[i+2]=a;d.data[i+3]=255}ctx.putImageData(d,0,0);const alpha=await blob(c),color=await(await fetch(original)).blob(),colorBytes=new Uint8Array(await color.arrayBuffer()),alphaBytes=new Uint8Array(await alpha.arrayBuffer());const shadow=makeCanvas(c.width,c.height),sc=shadow.getContext('2d');sc.filter='blur(16px)';sc.drawImage(im,12,16);sc.filter='none';const sd=sc.getImageData(0,0,c.width,c.height);for(let i=0;i<sd.data.length;i+=4){sd.data[i]=sd.data[i+1]=sd.data[i+2]=0;sd.data[i+3]=Math.round(sd.data[i+3]*.55)}sc.putImageData(sd,0,0);const shadowBlob=await blob(shadow);
let zipUrl;
if(typeof JSZip==='function'){
 const zip=new JSZip();zip.file('color.jpg',colorBytes);zip.file('alpha.png',alphaBytes);
 const black=makeCanvas(c.width,c.height),blackContext=black.getContext('2d');blackContext.fillStyle='#000';blackContext.fillRect(0,0,black.width,black.height);
 const shadowAlpha=makeCanvas(c.width,c.height),shadowContext=shadowAlpha.getContext('2d');shadowContext.drawImage(shadow,0,0);const pixels=shadowContext.getImageData(0,0,shadowAlpha.width,shadowAlpha.height);
 for(let i=0;i<pixels.data.length;i+=4){pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=pixels.data[i+3];pixels.data[i+3]=255}shadowContext.putImageData(pixels,0,0);
 zip.file('shadow_color.jpg',new Uint8Array(await(await blob(black)).arrayBuffer()));zip.file('shadow_alpha.png',new Uint8Array(await(await blob(shadowAlpha)).arrayBuffer()));
 zipUrl=URL.createObjectURL(await zip.generateAsync({type:'blob',mimeType:'application/zip'}));
}
im.close();return{url:zipUrl||URL.createObjectURL(result),zipUrl,layers:{foreground:{blob:result,colorBytes,alphaBlob:alpha,alphaBytes},shadow:{blob:shadowBlob,colorBytes:null,alphaBlob:null,alphaBytes:null},semiTransparency:{blob:null,colorBytes:null,alphaBlob:null,alphaBytes:null}}}}
window.replicaExtractLayers=async(p,key)=>{
 if(key==='magicBackgroundPreviewResult'||key==='magicBackgroundHdResult'){p[key]=key==='magicBackgroundHdResult'?p.hdResult:p.previewResult;return p}
 if(p[key]?.layers)return p;
 const record=records.get(p.meta.id);
 if(String(key).startsWith('magicBrush')&&record?.brushPromise){const next=await record.brushPromise;p[key]=next[key];return p}
 if(record?.image?.[key]?.layers){p[key]=record.image[key];return p}
 if(String(key).startsWith('magicBrush')&&p[key]?.state==='ready'){p[key]={...p.previewResult};return p}
 return null;
};
async function resizedBlob(source,width,height){
 const image=await bitmap(source);
 if(image.width===width&&image.height===height){image.close();return source}
 const canvas=makeCanvas(width,height);canvas.getContext('2d').drawImage(image,0,0,width,height);image.close();return blob(canvas);
}
async function processImage(g,JSZip){
 try{
  progress('Loading independent AI…');let file=g.original.file;
  if(!file){const response=await fetch(g.original.url);if(!response.ok)throw Error('Image source returned HTTP '+response.status);file=await response.blob()}
  const prepared=await window.replicaPrepareImage(file);file=prepared.file;const {width,height}=prepared;
  const scale=Math.min(1,Math.sqrt(250000/(width*height)));
  const previewWidth=Math.max(1,Math.min(width,Math.round(Number(g.meta.previewWidth)||width*scale)));
  const previewHeight=Math.max(1,Math.min(height,Math.round(Number(g.meta.previewHeight)||height*scale)));
  const original=URL.createObjectURL(file);
  const cutout=await alreadyCutOut(file)?file:await removeLocal(file);
  progress('Preparing editable layers…');
  const previewOriginal=URL.createObjectURL(await resizedBlob(file,previewWidth,previewHeight));
  const previewCutout=await resizedBlob(cutout,previewWidth,previewHeight);
  const preview=await packageLayers(previewCutout,previewOriginal,JSZip);
  // Full-resolution layers are prepared only when requested for download.
  const shared={state:'finished',name:(g.original.fileName||'image').replace(/\.[^.]+$/,''),orderedAt:new Date(),rated:false,contributed:false,nextFetchIn:0};
  const id=crypto.randomUUID();
  const next={...g,meta:{...g.meta,id,self:'/',preview:previewOriginal,livePreview:previewOriginal,foregroundType:'other',modelsVersion:'IMG.LY-isnet-quint8',previewWidth,previewHeight,hdWidth:width,hdHeight:height,fullWidth:width,fullHeight:height,fullAvailable:true,orientation:width>height?'landscape':'portrait',has_no_foreground:false,ai_brush_iterations:{},ai_brush_processing_full_count:0},
   original:{state:'finished',url:original},
   previewResult:{...shared,url:preview.zipUrl||preview.url,layers:preview.layers},
   hdResult:{...shared,state:'ready'},
   magicBrushPreviewResult:{state:'ready'},magicBrushHdResult:{state:'ready'},magicBackgroundResults:new Map()};
  records.set(id,{image:next,cutout,original,previewOriginal,previewWidth,previewHeight,urls:new Set([original,previewOriginal,preview.url,preview.zipUrl].filter(Boolean)),JSZip,shared});return next;
 }catch(error){console.error(error);return{...g,original:{state:'error',code:'upload_error.processing',message:'Independent AI could not finish. Check your connection and try again. '+error.message}}}
 finally{progress('')}
}
async function brush(g,mask,color,alpha,alphaUrl,action,iteration,enabled,JSZip){const rec=records.get(g.meta.id);if(!rec)throw Error('Image not found');const base=await bitmap(rec.cutout),src=await bitmap(rec.original),m=await bitmap(mask);const c=makeCanvas(base.width,base.height),cx=c.getContext('2d');cx.drawImage(base,0,0);const mc=makeCanvas(c.width,c.height),mx=mc.getContext('2d');mx.drawImage(m,0,0,c.width,c.height);const md=mx.getImageData(0,0,c.width,c.height).data;const oc=makeCanvas(c.width,c.height),ox=oc.getContext('2d');ox.drawImage(src,0,0,c.width,c.height);const orig=ox.getImageData(0,0,c.width,c.height).data;const d=cx.getImageData(0,0,c.width,c.height);for(let i=0;i<d.data.length;i+=4){const amount=md[i+3]/255;if(!amount)continue;if(action==='erase')d.data[i+3]=Math.round(d.data[i+3]*(1-amount));else{d.data[i]=orig[i];d.data[i+1]=orig[i+1];d.data[i+2]=orig[i+2];d.data[i+3]=Math.round(d.data[i+3]+(orig[i+3]-d.data[i+3])*amount)}}cx.putImageData(d,0,0);rec.cutout=await blob(c);const packed=await packageLayers(await resizedBlob(rec.cutout,rec.previewWidth,rec.previewHeight),rec.previewOriginal,JSZip),full=await packageLayers(rec.cutout,rec.original,JSZip);const url=packed.zipUrl||packed.url,hdUrl=full.zipUrl||full.url;for(const value of [packed.url,packed.zipUrl,full.url,full.zipUrl])if(value)rec.urls.add(value);const iid=iteration||crypto.randomUUID();const result={state:'finished',url,layers:packed.layers,iterationId:iid,nextFetchIn:0};const next={...g,meta:{...g.meta,ai_brush_iterations:{...g.meta.ai_brush_iterations,[iid]:{preview:url,hd:hdUrl}},ai_brush_last_iteration:iid},magicBrushPreviewResult:result,magicBrushHdResult:{...result,url:hdUrl,layers:full.layers}};rec.image=next;return next}
let catalogPromise,magicPromise;const catalog=()=>catalogPromise ||= fetch('/background-catalog.json').then(r=>r.json());
window.installReplicaEngine=({Client,JSZip})=>{Client.uploadImage=g=>processImage(g,JSZip);Client.allImages=async()=>[...records.values()].map(record=>record.image);Client.getImage=async id=>records.get(id)?.image;Client.deleteImage=async g=>{const record=records.get(g.meta.id);record?.urls?.forEach(url=>URL.revokeObjectURL(url));records.delete(g.meta.id)};Client.processHd=async g=>ensureHd(recordForImage(g));Client.rateImage=async()=>{window.replicaServiceDialog?.('No image is sent for training or feedback. This independent replica processes your image on this device.');return false};Client.enqueueMagicBrush=(...args)=>{const record=recordForImage(args[0]);if(record.brushPromise)return record.brushPromise;document.querySelectorAll('.konvajs-content').forEach(el=>el.setAttribute('aria-busy','true'));const pending=brush(...args,JSZip).catch(error=>{const image={...record.image,magicBrushPreviewResult:{state:'error',code:'other',message:'Brush processing failed. Please retry. '+error.message,layers:record.image.previewResult.layers}};record.image=image;return image});record.brushPromise=pending;return pending.finally(()=>{record.brushPromise=null;record.brushRevision=(record.brushRevision||0)+1;document.querySelectorAll('.konvajs-content').forEach(el=>el.setAttribute('data-pluckbg-brush-revision',String(record.brushRevision)));requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('.konvajs-content').forEach(el=>el.setAttribute('aria-busy','false'))))})};Client.enqueueMagicBrushHd=async g=>records.get(g.meta.id)?.image||g;Client.fetchBackgroundCollections=async()=>(await catalog()).collections;Client.fetchBackgrounds=async({searchTerm='',page=1}={})=>{const c=await catalog(),term=searchTerm.toLowerCase();const ids=c.collections.filter(x=>x.title.toLowerCase().includes(term)).map(x=>x.id);const all=ids.length?ids.flatMap(id=>c.photos[id]||[]):Object.values(c.photos).flat().filter(p=>p.url.toLowerCase().includes(term));const unique=[...new Map(all.map(p=>[p.src.original,p])).values()];return unique.slice((page-1)*30,page*30)};Client.fetchBackgroundsByCollection=async({collection,page=1})=>page>1?[]:(await catalog()).photos[collection]||[];Client.fetchMagicBackgroundsTemplates=async()=>magicPromise ||= fetch('/magic-templates.json').then(r=>r.json());Client.enqueueMagicBackground=(g,templateId,iterationId)=>generateBackground(g,templateId,iterationId);Client.enqueueMagicBackgroundHd=async(g,id)=>{const rec=recordForImage(g),image=await ensureHd(rec);const result=image.magicBackgroundResults.get(id);if(!result)throw Error('Generated scene is no longer available.');result.foregroundHdResult=image.hdResult;return image};Client.enqueueMagicBackgroundForegroundHd=async id=>ensureHd(recordForImage(id));window.ReplicaOriginal={Client};};

async function generateBackground(g,templateId,iterationId){
 const record=records.get(g.meta.id);if(!record)throw Error('Upload an image before generating a background.');
 if(record.generating)throw Error('A background is already being generated for this image.');
 const templates=await (magicPromise ||= fetch('/magic-templates.json').then(r=>r.json()));
 const template=Object.values(templates).flat().find(t=>String(t.id)===String(templateId));
 if(!template?.prompt)throw Error('Choose a background inspiration first.');
 const prompt=template.prompt.replace(/A photograph of \{foreground_class\} in /i,'An empty background scene: ')+' Empty scene only, no people, no foreground subject, no text.';
 record.generating=true;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),110000);
 try{
  if(!window.PluckBGGeneration)await import('/cloudflare-generation.js?v=1');
  const scene=await window.PluckBGGeneration.request(prompt,{signal:controller.signal});
  // The captured Magic renderer expects a flattened scene including the subject.
  const sceneImage=await bitmap(scene),subject=await bitmap(record.cutout),composite=makeCanvas(subject.width,subject.height),compositeContext=composite.getContext('2d');
  compositeContext.drawImage(sceneImage,0,0,composite.width,composite.height);compositeContext.drawImage(subject,0,0);sceneImage.close();subject.close();
  const generated=await blob(composite);
  if(records.get(g.meta.id)!==record)throw Error('This image was removed while generation was running.');
  const full=await bitmap(record.cutout),width=full.width,height=full.height;full.close();
  const preview=URL.createObjectURL(await resizedBlob(generated,record.previewWidth,record.previewHeight));
  const hd=URL.createObjectURL(await resizedBlob(generated,width,height));record.urls.add(preview);record.urls.add(hd);
  const id=crypto.randomUUID(),result={state:'finished',url:preview,templateId:String(templateId),iterationId,nextFetchIn:0};
  const results=new Map(record.image.magicBackgroundResults||[]);results.set(id,{magicBackgroundPreviewResult:result,magicBackgroundHdResult:{...result,url:hd},foregroundHdResult:record.image.hdResult});
  const next={...record.image,meta:{...record.image.meta,magicBackgroundPreviewWidth:record.previewWidth,magicBackgroundPreviewHeight:record.previewHeight,magicBackgroundHdWidth:width,magicBackgroundHdHeight:height},magicBackgroundResults:results};record.image=next;return next;
 }catch(error){if(error.name==='AbortError')throw Error('Background generation timed out. Please try again.');throw error}
 finally{clearTimeout(timer);record.generating=false}
}

function recordForImage(image){
 const id=typeof image==='string'?image:image?.meta?.id;
 const direct=records.get(id);if(direct)return direct;
 for(const record of records.values())if(record.image.magicBackgroundResults?.has(id))return record;
 throw Error('This image is no longer available. Upload it again.');
}
async function ensureHd(record){
 if(record.image.hdResult?.state==='finished')return record.image;
 if(record.hdPromise)return record.hdPromise;
 record.hdPromise=(async()=>{const full=await packageLayers(record.cutout,record.original,record.JSZip);for(const url of [full.url,full.zipUrl])if(url)record.urls.add(url);record.image={...record.image,hdResult:{...record.shared,state:'finished',url:full.zipUrl||full.url,layers:full.layers}};return record.image;})();
 try{return await record.hdPromise}finally{record.hdPromise=null}
}

// Export only brush strokes; a full rendered stage also contains opaque background pixels.
window.replicaCreateBrushMask=async(image,lines,settings,magic)=>{
 const canvas=makeCanvas(image.meta.previewWidth,image.meta.previewHeight),context=canvas.getContext('2d');
 context.strokeStyle='#fff';context.fillStyle='#fff';context.lineCap='round';context.lineJoin='round';context.lineWidth=Number(magic?settings.magicBrushSize:settings.brushSize)||10;
 for(const line of lines){const points=(line.points||[]).filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.y));if(!points.length)continue;context.beginPath();context.moveTo(points[0].x,points[0].y);if(points.length===1){context.arc(points[0].x,points[0].y,context.lineWidth/2,0,Math.PI*2);context.fill()}else{for(const point of points.slice(1))context.lineTo(point.x,point.y);context.stroke()}}
 return blob(canvas);
};
