// Keep ONNX single-threaded. IMG.LY otherwise uses every logical CPU, which
// can exhaust browser memory on machines with many cores.
try { Object.defineProperty(navigator,'hardwareConcurrency',{value:1}); } catch {}
let engine;
self.onmessage=async e=>{
 const {id,file}=e.data;
 try {
  engine ||= import('https://esm.sh/@imgly/background-removal@1.7.0');
  const {removeBackground}=await engine;
  const result=await removeBackground(file,{
   model:'isnet_quint8',device:'cpu',proxyToWorker:false,
   progress:(key,n,total)=>self.postMessage({id,progress:total>0&&n<total?`Downloading AI model… ${Math.round(n/total*100)}%`:'Removing background…'})
  });
  self.postMessage({id,result});
 } catch(error) { self.postMessage({id,error:error.message||String(error)}); }
};
