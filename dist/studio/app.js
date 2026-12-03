import mediaMap from "/media/asset-map.js?v=0f7c988e2f33";
const optimizeMedia=url=>mediaMap[url]||url;
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
if(new URLSearchParams(location.search).has('embedded')){document.documentElement.classList.add('embedded');window.addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent)return;if(e.data?.type==='studio-files')addFiles(e.data.files);if(e.data?.type==='studio-url')fromURL(e.data.url)});window.parent.postMessage({type:'studio-ready'},location.origin)}
const file=$('#file'), canvas=$('#canvas'), ctx=canvas.getContext('2d'), cut=document.createElement('canvas'), cc=cut.getContext('2d');
let items=[], current=null, processing=false, original=false, mode='', bgColor='', bgImage=null, history=[], drawing=false, last=null, remover;
const examples=['person/4','animal/2','car/4','product/7'];
examples.forEach((p,i)=>{const b=document.createElement('button');b.title=['Try a portrait','Try an animal','Try a car','Try a product'][i];b.innerHTML=`<img src="https://static.remove.bg/uploader-examples/${p}_thumbnail.jpg" width="52" height="52" alt="${b.title}">`;b.onclick=()=>fromURL(`https://static.remove.bg/uploader-examples/${p}.jpg`);$('#samples').append(b)});
const comparisons={Products:['b024f7a4e1/stunning-quality-product.png','235d7eafc9/stunning-quality-prodcut-transp.png'],People:['9455f54d5d/person-1.png','cb1c7782ea/person-2.png'],Animals:['b9305ff4cd/stunning-quality-animal.png','84082a6eda/stunning-quality-animal-transp.png'],Cars:['abc15e0da6/stunning-quality-car.png','b4728662e0/stunning-quality-car-transp.png'],Graphics:['f5c0d131ba/stunning-quality-graphic.png','d5a683a988/stunning-quality-graphic-transp.png']};
function category(name){$$('[data-category]').forEach(b=>{b.classList.toggle('active',b.dataset.category===name);b.setAttribute('aria-selected',String(b.dataset.category===name))});const pair=comparisons[name];if(pair){$('#before').src=optimizeMedia(`https://sb.kaleidousercontent.com/67418/${name==='People'?'604x802':'992x558'}/${pair[0]}`);$('#after').src=optimizeMedia(`https://sb.kaleidousercontent.com/67418/${name==='People'?'604x802':'992x558'}/${pair[1]}`)}else{const p={Animals:'animal/2',Cars:'car/4',Graphics:'product/7'}[name];$('#before').src=`https://static.remove.bg/uploader-examples/${p}.jpg`;$('#after').src=`https://static.remove.bg/uploader-examples/${p}_transparent.png`}}
category('Products');$$('[data-category]').forEach(b=>b.onclick=()=>category(b.dataset.category));$$('[data-use]').forEach(b=>b.onclick=()=>{category(b.dataset.use);$('#quality').scrollIntoView()});
$('#compare').oninput=e=>{$('#before-clip').style.clipPath=`inset(0 ${100-e.target.value}% 0 0)`;$('#divider').style.left=e.target.value+'%'};
$$('[data-upload]').forEach(b=>b.onclick=()=>file.click());$('#bulk').onclick=$('#bulk-cta').onclick=()=>file.click();file.onchange=()=>{addFiles([...file.files]);file.value=''};
const urlDialog=$('#url-dialog');$('#url-open').onclick=()=>urlDialog.showModal();$('#close-dialog').onclick=()=>urlDialog.close();$('#url-form').onsubmit=e=>{e.preventDefault();const u=$('#image-url').value;urlDialog.close();fromURL(u)};
async function fromURL(u){try{const parsed=new URL(u);if(!['https:','http:'].includes(parsed.protocol))throw Error('Use an HTTP or HTTPS image URL.');const r=await fetch(parsed);if(!r.ok)throw Error('Could not fetch image.');const blob=await r.blob();if(!blob.type.startsWith('image/'))throw Error('This URL did not return an image.');await addFiles([new File([blob],'image.png',{type:blob.type})])}catch(e){$('#editor').hidden=false;$('#error').textContent='Unable to load image. Check the URL and whether its server allows cross-origin access. '+e.message;$('#editor').scrollIntoView()}}
document.addEventListener('dragover',e=>{e.preventDefault();$('#drop').classList.add('dragging')});document.addEventListener('dragleave',e=>{if(!e.relatedTarget)$('#drop').classList.remove('dragging')});document.addEventListener('drop',e=>{e.preventDefault();$('#drop').classList.remove('dragging');addFiles([...e.dataTransfer.files])});document.addEventListener('paste',e=>{if(/INPUT|TEXTAREA/.test(e.target.tagName))return;const files=[...e.clipboardData.items].filter(i=>i.type.startsWith('image/')).map(i=>i.getAsFile());if(files.length){e.preventDefault();addFiles(files)}});
function image(src){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=()=>reject(Error('Unsupported or damaged image.'));im.src=src})}
async function addFiles(files){
 $('#editor').hidden=false;$('#editor').scrollIntoView({behavior:'smooth'});
 const limit=matchMedia('(max-width:768px)').matches||(navigator.deviceMemory&&navigator.deviceMemory<=4)?4:8;
 for(const source of files){
  if(items.length>=limit){$('#image-notice').textContent='This device can keep '+limit+' images open at once. Remove an image before adding more.';break}
  let url;
  try{
   const prepared=await window.replicaPrepareImage(source,message=>$('#image-notice').textContent=message);
   const f=new File([prepared.file],source.name,{type:prepared.file.type});url=URL.createObjectURL(f);
   const im=await image(url);items.push({file:f,url,im,result:null,edited:null,error:null});
  }catch(error){$('#error').textContent=error.message;if(url)URL.revokeObjectURL(url)}
 }
 tray();if(!processing)processQueue();
}
function tray(){$('#queue').replaceChildren();items.forEach((it,i)=>{const b=document.createElement('button');b.title=`${it.file.name}${it.result?' — ready':it.error?' — failed':' — processing'}`;b.classList.toggle('active',it===current);const im=document.createElement('img');im.src=it.url;im.alt=it.file.name;im.width=64;im.height=64;b.append(im);b.onclick=()=>{if(!processing)select(it)};$('#queue').append(b)})}
function select(it){if(current&&current.result)current.edited=cc.getImageData(0,0,cut.width,cut.height);current=it;history=[];original=false;canvas.width=cut.width=it.im.naturalWidth;canvas.height=cut.height=it.im.naturalHeight;cc.clearRect(0,0,cut.width,cut.height);if(it.edited)cc.putImageData(it.edited,0,0);else if(it.result)cc.drawImage(it.result,0,0);$('#download').disabled=!it.result;$('#remove-image').disabled=processing;$('#error').textContent=it.error||'';$('#dimensions').textContent=`${canvas.width} × ${canvas.height} px`;render();tray()}
async function processQueue(){processing=true;for(const it of items){if(it.result||it.error)continue;select(it);$('#busy').hidden=false;$('#status').textContent='Loading AI model… First use can take a minute.';$('#error').textContent='';try{const result=await window.replicaAlreadyCutOut(it.file)?it.file:await removeInWorker(it.file);const url=URL.createObjectURL(result);it.result=await image(url);URL.revokeObjectURL(url);cc.clearRect(0,0,cut.width,cut.height);cc.drawImage(it.result,0,0,cut.width,cut.height);it.edited=cc.getImageData(0,0,cut.width,cut.height);$('#download').disabled=false;render()}catch(e){console.error(e);it.error='Background removal could not finish. Check your connection, then try again in a modern browser. '+e.message;$('#error').textContent=it.error;const retry=document.createElement('button');retry.className='text';retry.textContent=' Retry';retry.onclick=()=>{it.error=null;if(!processing)processQueue()};$('#error').append(retry)}finally{$('#busy').hidden=true;tray()}}processing=false;$('#remove-image').disabled=!current}
function render(){if(!current)return;ctx.clearRect(0,0,canvas.width,canvas.height);$('#original-tab').classList.toggle('active',original);$('#result-tab').classList.toggle('active',!original);if(original){ctx.drawImage(current.im,0,0);return}if(bgColor){ctx.fillStyle=bgColor;ctx.fillRect(0,0,canvas.width,canvas.height)}if(bgImage){const scale=Math.max(canvas.width/bgImage.width,canvas.height/bgImage.height), w=bgImage.width*scale,h=bgImage.height*scale;ctx.save();ctx.filter=`blur(${$('#blur').value}px)`;ctx.drawImage(bgImage,(canvas.width-w)/2,(canvas.height-h)/2,w,h);ctx.restore()}ctx.drawImage(cut,0,0)}
$('#result-tab').onclick=()=>{original=false;render()};$('#original-tab').onclick=()=>{original=true;render()};$$('[data-color]').forEach(b=>b.onclick=()=>{bgColor=b.dataset.color;bgImage=null;original=false;render()});$('#color').oninput=e=>{bgColor=e.target.value;bgImage=null;original=false;render()};$('#photo-bg').onclick=()=>$('#background-file').click();$('#background-file').onchange=async e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f);try{bgImage=await image(u);bgColor='';original=false;render()}catch(e){$('#error').textContent=e.message}finally{URL.revokeObjectURL(u)}};$('#blur').oninput=render;
function setMode(m){mode=m;$('#erase').classList.toggle('selected',m==='erase');$('#restore').classList.toggle('selected',m==='restore');canvas.style.cursor=m?'crosshair':'default';original=false;render()};$('#erase').onclick=()=>setMode(mode==='erase'?'':'erase');$('#restore').onclick=()=>setMode(mode==='restore'?'':'restore');
function pos(e){const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}}
function paint(p){const radius=+$('#size').value*canvas.width/canvas.getBoundingClientRect().width/2;const start=last||p,dist=Math.hypot(p.x-start.x,p.y-start.y),steps=Math.max(1,Math.ceil(dist/(radius/3)));for(let i=0;i<=steps;i++){const x=start.x+(p.x-start.x)*i/steps,y=start.y+(p.y-start.y)*i/steps;cc.save();cc.beginPath();cc.arc(x,y,radius,0,Math.PI*2);if(mode==='erase'){cc.globalCompositeOperation='destination-out';cc.fill()}else{cc.clip();cc.clearRect(x-radius,y-radius,radius*2,radius*2);cc.drawImage(current.im,0,0)}cc.restore()}last=p;render()}
canvas.onpointerdown=e=>{if(!mode||!current?.result||processing)return;history.push(cc.getImageData(0,0,cut.width,cut.height));if(history.length>(matchMedia('(max-width:768px)').matches?2:4))history.shift();drawing=true;last=null;canvas.setPointerCapture(e.pointerId);paint(pos(e))};canvas.onpointermove=e=>{if(drawing)paint(pos(e))};canvas.onpointerup=canvas.onpointercancel=()=>{drawing=false;last=null};$('#undo').onclick=()=>{if(history.length){cc.putImageData(history.pop(),0,0);render()}};$('#reset').onclick=()=>{if(!current?.result)return;history=[];cc.clearRect(0,0,cut.width,cut.height);cc.drawImage(current.result,0,0,cut.width,cut.height);bgColor='';bgImage=null;original=false;render()};
let exportUrl;
$('#remove-image').onclick=()=>{
 if(processing||!current)return;
 const index=items.indexOf(current);URL.revokeObjectURL(current.url);items.splice(index,1);current=null;history=[];
 if(exportUrl){URL.revokeObjectURL(exportUrl);exportUrl=null}$('#save-png').hidden=true;
 if(items.length)select(items[Math.min(index,items.length-1)]);
 else{$('#editor').hidden=true;$('#download').disabled=true;$('#remove-image').disabled=true;ctx.clearRect(0,0,canvas.width,canvas.height);tray()}
};
$('#download').onclick=()=>{
 if(!current?.result||processing)return;
 const prev=original,name=current.file.name;original=false;render();
 canvas.toBlob(blob=>{
  if(!blob){$('#error').textContent='PNG export could not finish. Try a smaller image.';return}
  if(exportUrl)URL.revokeObjectURL(exportUrl);exportUrl=URL.createObjectURL(blob);
  const a=$('#save-png');a.href=exportUrl;a.download=name.replace(/\.[^.]+$/,'')+'-background-removed.png';a.hidden=false;a.textContent='PNG ready — Save again';a.click();
 },'image/png');original=prev;render();
};
window.addEventListener('pagehide',event=>{if(event.persisted)return;for(const item of items)URL.revokeObjectURL(item.url);if(exportUrl)URL.revokeObjectURL(exportUrl)});

function removeInWorker(file){return new Promise((resolve,reject)=>{
 const worker=new Worker('/ai-worker.js?v=b67002c790e4',{type:'module'});
 const timer=setTimeout(()=>finish(Error('The AI job exceeded three minutes. Try a smaller image.')),180000);
 const cancel=document.createElement('button');cancel.textContent='Cancel';cancel.className='text';
 cancel.onclick=()=>finish(Error('Background removal cancelled.'));$('#busy').append(cancel);
 let done=false;
 function finish(error,result){if(done)return;done=true;clearTimeout(timer);worker.terminate();cancel.remove();error?reject(error):resolve(result)}
 worker.onmessage=e=>{if(e.data.progress){$('#status').textContent=e.data.progress;return}finish(e.data.error?Error(e.data.error):null,e.data.result)};
 worker.onerror=e=>finish(Error(e.message||'AI worker failed.'));
 worker.onmessageerror=()=>finish(Error('The AI worker could not return the image.'));
 worker.postMessage({id:1,file});
})}
