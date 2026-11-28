const MAX_IMAGE=10*1024*1024;
const json=(value,status=200)=>Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
async function boundedBody(request,limit){
 if(Number(request.headers.get('Content-Length'))>limit)throw Object.assign(Error('Request is too large'),{status:413});
 const reader=request.body?.getReader();if(!reader)return new Uint8Array();
 const chunks=[];let total=0;
 try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.length;if(total>limit){await reader.cancel();throw Object.assign(Error('Request is too large'),{status:413})}chunks.push(value)}}finally{reader.releaseLock()}
 const bytes=new Uint8Array(total);let offset=0;for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}return bytes;
}
function base64(bytes){let binary='';for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));return btoa(binary)}
export class DailyBudget{
 constructor(ctx,env){this.ctx=ctx;this.env=env}
 async fetch(request){
  const {ip}=await request.json();const minute=Math.floor(Date.now()/60000);
  const daily=Number(this.env.DAILY_GENERATION_LIMIT)||20,perMinute=Number(this.env.PER_IP_MINUTE_LIMIT)||3;
  return this.ctx.storage.transaction(async storage=>{
   const total=await storage.get('total')||0;
   const key='ip:'+ip;const previous=await storage.get(key);const count=previous?.minute===minute?previous.count:0;
   if(total>=daily||count>=perMinute)return json({error:'Usage limit reached. Please try again later.'},429);
   await storage.put('total',total+1);await storage.put(key,{minute,count:count+1});
   await storage.setAlarm(Date.now()+2*86400000);return json({allowed:true});
  });
 }
 async alarm(){await this.ctx.storage.deleteAll()}
}
async function reserve(request,env){
 if(!env.BUDGET)throw Object.assign(Error('Usage limits are not configured'),{status:503});
 const day=new Date().toISOString().slice(0,10),id=env.BUDGET.idFromName(day);
 const response=await env.BUDGET.get(id).fetch('https://budget/reserve',{method:'POST',body:JSON.stringify({ip:request.headers.get('CF-Connecting-IP')||'anonymous'})});
 if(!response.ok)throw Object.assign(Error('Usage limit reached. Please try again later.'),{status:429});
}
async function handle(request,env){
 const path=new URL(request.url).pathname;
 if(request.method==='GET'&&path==='/health')return json({service:'PluckBG independent API',
  generation:env.ENABLE_HOSTED_INFERENCE==='true'&&!!env.AI&&!!env.BUDGET,
  removal:env.ENABLE_HOSTED_INFERENCE==='true'&&env.ENABLE_PAID_REMOVAL==='true'&&!!env.AI&&!!env.BUDGET});
 if(request.method!=='POST')return json({error:'Not found'},404);
 if(!['/v1/background','/v1/remove-background'].includes(path))return json({error:'Not found'},404);
 if(env.ENABLE_HOSTED_INFERENCE!=='true'||!env.AI)return json({error:'Hosted inference is not enabled'},503);
 if(path==='/v1/background'){
  const bytes=await boundedBody(request,16384);let input;try{input=JSON.parse(new TextDecoder().decode(bytes))}catch{return json({error:'Expected JSON with a prompt'},400)}
  if(typeof input.prompt!=='string'||!input.prompt.trim()||input.prompt.length>2048)return json({error:'Prompt must contain 1–2048 characters'},400);
  await reserve(request,env);
  const output=await env.AI.run('@cf/black-forest-labs/flux-1-schnell',{prompt:input.prompt.trim(),steps:4});
  if(!output?.image)throw Error('The image model did not return an image');
  const data=Uint8Array.from(atob(output.image),c=>c.charCodeAt(0));
  return new Response(data,{headers:{'Content-Type':'image/jpeg','Cache-Control':'no-store'}});
 }
 if(env.ENABLE_PAID_REMOVAL!=='true')return json({error:'Paid hosted removal is not enabled. Use local browser removal.'},503);
 const mime=request.headers.get('Content-Type')?.split(';')[0];
 if(!['image/png','image/jpeg'].includes(mime))return json({error:'Send a PNG or JPEG image as the request body'},415);
 const bytes=await boundedBody(request,MAX_IMAGE);
 const valid=mime==='image/png'?bytes[0]===137&&bytes[1]===80&&bytes[2]===78&&bytes[3]===71:bytes[0]===255&&bytes[1]===216;
 if(!valid)return json({error:'Invalid image signature'},400);
 await reserve(request,env);
 const output=await env.AI.run('bria/remove-background',{image:`data:${mime};base64,${base64(bytes)}`,preserve_alpha:true});
 const url=output?.result?.image||output?.image;
 if(typeof url!=='string'||!url.startsWith('https://'))throw Error('The removal model did not return an image');
 const image=await fetch(url,{redirect:'error'});
 if(!image.ok||!image.headers.get('Content-Type')?.startsWith('image/'))throw Error('Could not retrieve the cutout');
 return new Response(image.body,{headers:{'Content-Type':image.headers.get('Content-Type'),'Cache-Control':'no-store'}});
}
export default {
 async fetch(request,env){
  const origin=request.headers.get('Origin'),allowed=(env.ALLOWED_ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean);
  if(origin&&!allowed.includes(origin))return json({error:'Origin is not allowed'},403);
  let response;
  if(request.method==='OPTIONS')response=new Response(null,{status:204});
  else try{response=await handle(request,env)}catch(error){response=json({error:error.status?error.message:'Image processing failed. Please retry.'},error.status||502)}
  const headers=new Headers(response.headers);headers.set('Vary','Origin');headers.set('X-Content-Type-Options','nosniff');
  if(origin){headers.set('Access-Control-Allow-Origin',origin);headers.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');headers.set('Access-Control-Allow-Headers','Content-Type');}
  if(response.status===429)headers.set('Retry-After','60');
  return new Response(response.body,{status:response.status,headers});
 }
};
