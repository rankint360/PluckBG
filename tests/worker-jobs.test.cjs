const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
function setup(){
 const workers=[],timers=new Map(),revoked=[];let next=0;
 class Worker{constructor(){this.terminated=false;workers.push(this)}postMessage(data){this.data=data}terminate(){this.terminated=true}}
 const window=new EventTarget();
 const context=vm.createContext({window,Worker,Event,console,URL:{revokeObjectURL:url=>revoked.push(url)},setTimeout:fn=>{timers.set(++next,fn);return next},clearTimeout:id=>timers.delete(id)});
 vm.runInContext(fs.readFileSync(require('node:path').join(__dirname,'../dist/engine.js'),'utf8'),context);
 return {workers,timers,window,context,revoked,run:()=>vm.runInContext('removeLocal({})',context)};
}
const tick=()=>new Promise(resolve=>setImmediate(resolve));
test('serial jobs terminate their worker and allow the next job',async()=>{
 const s=setup(),a=s.run(),b=s.run();await tick();assert.equal(s.workers.length,1);
 s.workers[0].onmessage({data:{id:1,result:'first'}});assert.equal(await a,'first');await tick();
 assert.equal(s.workers[0].terminated,true);assert.equal(s.workers.length,2);
 s.workers[1].onmessage({data:{id:2,result:'second'}});assert.equal(await b,'second');assert.equal(s.timers.size,0);
});
test('cancellation releases the worker and queue recovers',async()=>{
 const s=setup(),a=s.run();const rejected=assert.rejects(a,/cancelled/);await tick();
 s.window.dispatchEvent(new Event('replica-cancel-ai'));await rejected;assert.equal(s.workers[0].terminated,true);
 const b=s.run();await tick();s.workers[1].onmessage({data:{id:2,result:'ok'}});assert.equal(await b,'ok');
});
test('timeout and worker crash both release resources',async()=>{
 const s=setup(),a=s.run(),timeout=assert.rejects(a,/exceeded/);await tick();[...s.timers.values()][0]();await timeout;
 assert.equal(s.workers[0].terminated,true);const b=s.run(),crash=assert.rejects(b,/crashed/);await tick();
 s.workers[1].onerror({message:'crashed'});await crash;assert.equal(s.workers[1].terminated,true);assert.equal(s.timers.size,0);
});
test('session image listing and deletion preserve the client contract',async()=>{
 const s=setup();class Client{};s.window.installReplicaEngine({Client,JSZip:{}});
 vm.runInContext("records.set('fixture',{image:{meta:{id:'fixture'}},urls:new Set(['blob:fixture'])})",s.context);
 const images=await Client.allImages();assert.equal(images.length,1);assert.equal(images[0].meta.id,'fixture');
 await Client.deleteImage(images[0]);assert.equal((await Client.allImages()).length,0);assert.deepEqual(s.revoked,['blob:fixture']);
});
test('full-resolution preparation is shared by concurrent export requests',async()=>{
 const s=setup();class Client{};s.window.installReplicaEngine({Client,JSZip:{}});
 vm.runInContext("var hdCalls=0; packageLayers=async()=>{hdCalls++;await Promise.resolve();return {url:'blob:hd',layers:{foreground:{blob:'pixels'}}}};records.set('photo',{image:{meta:{id:'photo'},hdResult:{state:'ready'},magicBackgroundResults:new Map()},urls:new Set(),shared:{name:'photo'}})",s.context);
 const image=await Client.getImage('photo');assert.equal(vm.runInContext('hdCalls',s.context),0);
 const [a,b]=await Promise.all([Client.processHd(image),Client.processHd(image)]);
 assert.equal(a.hdResult.state,'finished');assert.equal(a.hdResult.url,'blob:hd');assert.equal(b,a);assert.equal(vm.runInContext('hdCalls',s.context),1);
});
test('generation ids resolve to their source image for HD export',async()=>{
 const s=setup();class Client{};s.window.installReplicaEngine({Client,JSZip:{}});
 vm.runInContext("records.set('photo',{image:{meta:{id:'photo'},hdResult:{state:'finished',name:'photo',layers:{}},magicBackgroundResults:new Map([['scene',{magicBackgroundHdResult:{state:'finished'}}]])},urls:new Set()})",s.context);
 const image=await Client.enqueueMagicBackgroundForegroundHd('scene');assert.equal(image.meta.id,'photo');
 const result=await Client.enqueueMagicBackgroundHd(image,'scene');assert.equal(result.magicBackgroundResults.get('scene').foregroundHdResult.state,'finished');
 await assert.rejects(Client.enqueueMagicBackgroundForegroundHd('missing'),/no longer available/);
});
test('rendering a pending brush waits for local layers instead of requesting a private ZIP',async()=>{
 const s=setup();
 vm.runInContext("var finishBrush;var waiting=new Promise(r=>finishBrush=r);var source={meta:{id:'photo'},previewResult:{state:'finished',layers:{foreground:{blob:'original'}}},magicBrushPreviewResult:{state:'processing'}};records.set('photo',{image:source,brushPromise:waiting})",s.context);
 const result=vm.runInContext("window.replicaExtractLayers(source,'magicBrushPreviewResult')",s.context);let settled=false;result.then(()=>settled=true);await tick();assert.equal(settled,false);
 vm.runInContext("finishBrush({magicBrushPreviewResult:{state:'finished',layers:{foreground:{blob:'edited'}}}})",s.context);
 const image=await result;assert.equal(image.magicBrushPreviewResult.layers.foreground.blob,'edited');
});
