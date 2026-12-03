import {test,expect} from '@playwright/test';
test('scripted interaction timing sample',async({page,browserName},info)=>{
  test.skip(browserName!=='chromium','Event Timing measurement is collected in Chromium; functionality is tested in all engines.');
  await page.addInitScript(()=>{
    window.__qaEvents=[];
    if(PerformanceObserver.supportedEntryTypes.includes('event'))new PerformanceObserver(list=>{
      for(const e of list.getEntries())if(e.interactionId)window.__qaEvents.push({name:e.name,duration:e.duration,interactionId:e.interactionId});
    }).observe({type:'event',buffered:true,durationThreshold:16});
  });
  await page.goto('/studio/');
  await page.getByRole('button',{name:'URL',exact:true}).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByPlaceholder('https://example.com/image.jpg').fill('https://example.com/sample.png');
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  // Let Event Timing entries be delivered; this does not stand in for field INP.
  await page.waitForTimeout(300);
  const sample=await page.evaluate(()=>({supported:PerformanceObserver.supportedEntryTypes.includes('event'),events:window.__qaEvents}));
  const evidence={...sample,max_observed_ms:Math.max(0,...sample.events.map(e=>e.duration)),scope:'Small scripted studio interaction sample with16ms threshold, not field INP or complete session responsiveness'};
  console.log('INTERACTION_SAMPLE '+JSON.stringify({project:info.project.name,...evidence}));
  await info.attach('Interaction timing evidence',{body:JSON.stringify(evidence),contentType:'application/json'});
});
