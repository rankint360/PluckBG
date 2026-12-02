const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
function client(fetch){const window={};vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../dist/cloudflare-generation.js'),'utf8'),{window,fetch,Error});return window.PluckBGGeneration;}
test('generation sends only a prompt to the configured Worker without credentials',async()=>{
 let call;const image=new Blob(['jpeg'],{type:'image/jpeg'});
 const c=client(async(url,options)=>{call={url,options};return new Response(image,{headers:{'Content-Type':'image/jpeg'}})});
 assert.equal(await (await c.request('Empty forest')).text(),'jpeg');
 assert.equal(call.url,'https://pluckbg-api.rankintelligence.workers.dev/v1/background');
 assert.deepEqual(JSON.parse(call.options.body),{prompt:'Empty forest'});assert.equal(call.options.credentials,'omit');
});
test('provider usage errors retain the actionable message',async()=>{
 const c=client(async()=>Response.json({error:'Usage limit reached. Please try again later.'},{status:429}));
 await assert.rejects(c.request('Forest'),/Usage limit reached/);
});
test('unexpected HTML responses are rejected instead of rendered as images',async()=>{
 const c=client(async()=>new Response('<html>error</html>',{headers:{'Content-Type':'text/html'}}));
 await assert.rejects(c.request('Forest'),/did not return an image/);
});
