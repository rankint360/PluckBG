import lighthouse from 'lighthouse';
import desktopConfig from 'lighthouse/core/config/desktop-config.js';
import {launch} from 'chrome-launcher';
import {chromium} from '@playwright/test';
import fs from 'node:fs/promises';
import {createHash} from 'node:crypto';

const base=process.env.QA_BASE_URL||'https://pluckbg.pages.dev';
const runs=Number(process.env.PERF_RUNS||3);
await fs.mkdir('results/performance',{recursive:true});
const digest=b=>createHash('sha256').update(b).digest('hex');
// Wait for this exact checkout before testing the public deployment.
for(const [route,file] of [['/','index.html'],['/replica.css','replica.css'],['/engine.js','engine.js']]){
  const expected=digest(await fs.readFile('../dist/'+file));let matched=false;
  for(let attempt=0;attempt<45;attempt++){
    try{const r=await fetch(base+route,{headers:{'User-Agent':'Mozilla/5.0 PluckBG-owner-QA'}});if(r.ok&&digest(Buffer.from(await r.arrayBuffer()))===expected){matched=true;break;}}catch{}
    await new Promise(resolve=>setTimeout(resolve,4000));
  }
  if(!matched)throw Error('Public deployment did not match checkout: '+route);
}
const chrome=await launch({chromePath:chromium.executablePath(),chromeFlags:['--headless','--no-sandbox','--disable-dev-shm-usage']});
const results=[];
try{
  for(const profile of ['mobile','desktop'])for(const route of ['/','/upload/','/studio/'])for(let run=1;run<=runs;run++){
    const key=(route==='/'?'home':route.split('/')[1])+'-'+profile+'-'+run;
    const result=await lighthouse(base+route,{port:chrome.port,output:['json','html'],logLevel:'error',onlyCategories:['performance','accessibility','best-practices','seo']},profile==='desktop'?desktopConfig:undefined);
    if(!result?.lhr||result.lhr.runtimeError)throw Error(JSON.stringify(result?.lhr?.runtimeError||'Missing Lighthouse result'));
    await fs.writeFile('results/performance/'+key+'.json',result.report[0]);
    await fs.writeFile('results/performance/'+key+'.html',result.report[1]);
    const a=result.lhr.audits;
    const row={key,route,profile,run,fetchTime:result.lhr.fetchTime,lighthouseVersion:result.lhr.lighthouseVersion,categories:Object.fromEntries(Object.entries(result.lhr.categories).map(([k,v])=>[k,v.score])),lcp_ms:a['largest-contentful-paint'].numericValue,cls:a['cumulative-layout-shift'].numericValue,tbt_ms:a['total-blocking-time'].numericValue,fcp_ms:a['first-contentful-paint'].numericValue,findings:Object.entries(a).filter(([,v])=>v.score!==null&&v.score<1).map(([id,v])=>({id,title:v.title,score:v.score,displayValue:v.displayValue,details:v.details})),warnings:result.lhr.runWarnings};
    results.push(row);await fs.writeFile('results/performance/summary.json',JSON.stringify({base,scope:'Lighthouse lab navigation audits; TBT is not INP; not a CrUX/field CWV pass',results},null,2));
    console.log('LIGHTHOUSE_RESULT '+JSON.stringify({...row,findings:row.findings.map(({id,title,score,displayValue})=>({id,title,score,displayValue}))}));
  }
}finally{await chrome.kill();}
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
const budgets=[];
for(const profile of ['mobile','desktop'])for(const route of ['/','/upload/','/studio/']){
  const group=results.filter(x=>x.profile===profile&&x.route===route);
  budgets.push({profile,route,lcp_ms:median(group.map(x=>x.lcp_ms)),cls:median(group.map(x=>x.cls)),tbt_ms:median(group.map(x=>x.tbt_ms)),performance:median(group.map(x=>x.categories.performance))});
}
await fs.writeFile('results/performance/budgets.json',JSON.stringify({scope:'Three-run lab medians, not production field CWV',budgets},null,2));
console.log('PERFORMANCE_MEDIANS '+JSON.stringify(budgets));
if(budgets.some(x=>x.lcp_ms>2500||x.cls>0.1||x.tbt_ms>200))throw Error('Lab budget missed: LCP<=2500ms, CLS<=0.1, TBT<=200ms. TBT is not INP.');
