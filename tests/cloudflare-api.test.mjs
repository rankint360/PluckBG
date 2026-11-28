import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker,{DailyBudget} from '../backend/cloudflare/src/index.mjs';
const origin='https://background-studio-jv.mah-malik-0485.chatgpt.site';
const request=(path,body,headers={})=>new Request('https://api.example'+path,{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...headers},body});
function env(){
 let calls=0,reservations=0;
 return {ALLOWED_ORIGINS:origin,ENABLE_HOSTED_INFERENCE:'true',ENABLE_PAID_REMOVAL:'false',
 AI:{run:async(model,input)=>{calls++;assert.equal(model,'@cf/black-forest-labs/flux-1-schnell');assert.equal(input.steps,4);return{image:btoa('jpeg-test-bytes')}}},
 BUDGET:{idFromName:x=>x,get:()=>({fetch:async()=>{reservations++;return Response.json({allowed:true})}})},
 get calls(){return calls},get reservations(){return reservations}};
}
test('disabled inference reports unavailable and never calls the model',async()=>{
 const e=env();e.ENABLE_HOSTED_INFERENCE='false';const r=await worker.fetch(request('/v1/background','{"prompt":"forest"}'),e);
 assert.equal(r.status,503);assert.equal(e.calls,0);const h=await worker.fetch(new Request('https://api.example/health'),e);assert.equal((await h.json()).generation,false);
});
test('CORS denies foreign origins and supports public Site preflight',async()=>{
 const e=env();assert.equal((await worker.fetch(request('/v1/background','{}',{Origin:'https://other.example'}),e)).status,403);
 const p=await worker.fetch(new Request('https://api.example/v1/background',{method:'OPTIONS',headers:{Origin:origin}}),e);
 assert.equal(p.status,204);assert.equal(p.headers.get('Access-Control-Allow-Origin'),origin);assert.equal(e.calls,0);
});
test('invalid and oversized requests do not consume quota',async()=>{
 const e=env();for(const body of ['{','{}','{"prompt":""}'])assert.equal((await worker.fetch(request('/v1/background',body),e)).status,400);
 assert.equal((await worker.fetch(request('/v1/background','x'.repeat(17000)),e)).status,413);assert.equal(e.calls,0);assert.equal(e.reservations,0);
});
test('generation reserves quota and returns image bytes without caching',async()=>{
 const e=env(),r=await worker.fetch(request('/v1/background','{"prompt":"empty forest"}'),e);
 assert.equal(r.status,200);assert.equal(r.headers.get('Content-Type'),'image/jpeg');assert.equal(r.headers.get('Cache-Control'),'no-store');assert.equal(await r.text(),'jpeg-test-bytes');assert.equal(e.calls,1);assert.equal(e.reservations,1);
});
test('paid removal is separately disabled and rate-limit failures do not call AI',async()=>{
 const e=env();assert.equal((await worker.fetch(request('/v1/remove-background','anything',{'Content-Type':'image/png'}),e)).status,503);
 e.BUDGET.get=()=>({fetch:async()=>new Response(null,{status:429})});const r=await worker.fetch(request('/v1/background','{"prompt":"forest"}'),e);
 assert.equal(r.status,429);assert.equal(r.headers.get('Retry-After'),'60');assert.equal(e.calls,0);
});
test('Durable Object enforces the daily budget',async()=>{
 const data=new Map(),storage={get:async k=>data.get(k),put:async(k,v)=>data.set(k,v),setAlarm:async()=>{},deleteAll:async()=>data.clear()};storage.transaction=async fn=>fn(storage);
 const budget=new DailyBudget({storage},{DAILY_GENERATION_LIMIT:'2',PER_IP_MINUTE_LIMIT:'3'});
 const reserve=()=>budget.fetch(new Request('https://budget',{method:'POST',body:'{"ip":"test"}'}));
 assert.equal((await reserve()).status,200);assert.equal((await reserve()).status,200);assert.equal((await reserve()).status,429);
});
