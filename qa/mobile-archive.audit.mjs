import {test as base,expect} from '@playwright/test';
import fs from 'node:fs';
const inventory=JSON.parse(fs.readFileSync('../tests/widget-inventory.json','utf8'));
const test=base.extend({layoutContext:[async({browser},use)=>{const context=await browser.newContext({baseURL:'http://127.0.0.1:4173',viewport:{width:390,height:844}});await use(context);await context.close()},{scope:'worker'}],page:async({layoutContext},use)=>{const page=await layoutContext.newPage();await use(page);await page.close()}});
let captured=0;
for(const {route} of inventory.pages)test('mobile layout '+route,async({page},info)=>{
 const errors=[];page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error'&&/TypeError|ReferenceError|SyntaxError|Unhandled/.test(message.text()))errors.push(message.text())});
 const response=await page.goto(encodeURI(route),{waitUntil:'domcontentloaded',timeout:25000});
 expect(response.status()).toBe(200);
 await page.evaluate(()=>new Promise(resolve=>window.jQuery?window.jQuery(resolve):resolve()));
 const layouts=[];
 for(const width of [320,390,768]){
  await page.setViewportSize({width,height:844});
  if(route==='/'){
   await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
   await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-pluckbg-boot'),null,{timeout:15000});
  }
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const layout=await page.evaluate(()=>{
   const width=document.documentElement.clientWidth,scroll=document.documentElement.scrollWidth;
   const offenders=scroll>width+1?[...document.body.querySelectorAll('*')].filter(e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&(r.right>width+1||r.left< -1)}).slice(0,18).map(e=>{const r=e.getBoundingClientRect();return{tag:e.tagName,id:e.id,class:String(e.className).slice(0,140),left:Math.round(r.left),right:Math.round(r.right),text:e.textContent.trim().slice(0,90)}}):[];
   return {viewport:innerWidth,width,scroll,overflow:scroll>width+1,offenders};
  });
  layouts.push(layout);
 }
 const evidence={route,layouts,errors};await info.attach('route-layout',{body:JSON.stringify(evidence),contentType:'application/json'});
 if((errors.length||layouts.some(x=>x.overflow))&&captured++<15)await info.attach('layout-failure',{body:await page.screenshot({fullPage:false}),contentType:'image/png'});
 expect(errors,'Unhandled runtime errors on '+route).toEqual([]);
 expect(layouts.filter(x=>x.overflow),'Horizontal overflow on '+route).toEqual([]);
});
