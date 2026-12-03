import {test,expect} from '@playwright/test';
import {PNG} from 'pngjs';
import fs from 'node:fs/promises';
import path from 'node:path';

for(const route of ['/','/upload/','/studio/','/api-independent/','/service-status/']){
  test('page loads, metadata and width: '+route,async({page})=>{
    const response=await page.goto(route);expect(response.status()).toBe(200);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content',/.+/);
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href',/^https:\/\/pluckbg.pages.dev\//);
    await expect(page.locator('h1,h2,h3,[role=heading]').first()).toBeVisible();
    await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  });
}

test('actual PNG download retains subject and transparency',async({page},info)=>{
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/upload/');
  const picker=page.waitForEvent('filechooser');
  await page.getByRole('button',{name:'Upload Image',exact:true}).click();
  await (await picker).setFiles(path.resolve('../tests/widget-fixture.png'));
  const downloadButton=page.getByRole('button',{name:'Download',exact:true}).first();
  await expect(downloadButton).toBeEnabled({timeout:60000});
  if(info.project.name.endsWith('phone')){
    await expect(page.locator('#replica-notice')).toBeHidden();
  }
  await downloadButton.click();
  const fileEvent=page.waitForEvent('download');
  await page.getByRole('button',{name:/^Max /}).click();
  const download=await fileEvent;
  const dest=info.outputPath('export.png');await download.saveAs(dest);
  const bytes=await fs.readFile(dest),png=PNG.sync.read(bytes);
  let visible=0,transparent=0,red=0;
  for(let i=0;i<png.data.length;i+=4){if(png.data[i+3]){visible++;if(png.data[i]>180&&png.data[i+1]<80)red++;}else transparent++;}
  expect(png.width).toBe(200);expect(png.height).toBe(200);
  expect(visible).toBeGreaterThan(0);expect(transparent).toBeGreaterThan(0);expect(red).toBeGreaterThan(0);
  await expect(page.getByRole('link',{name:'Save PNG',exact:true})).toBeVisible();
  expect(errors).toEqual([]);
  await info.attach('PNG pixel evidence',{body:JSON.stringify({browser:info.project.name,width:png.width,height:png.height,bytes:bytes.length,visible,transparent,red,errors}),contentType:'application/json'});
});

test('ZIP roundtrip and erase/restore pixels',async({page},info)=>{
  await page.goto('/__tests__/engine.html');
  await page.getByRole('button',{name:'Run erase and restore'}).click();
  await expect(page.locator('#status')).toContainText('"pass":true',{timeout:60000});
  const result=JSON.parse(await page.locator('#status').textContent());
  expect(result.before).toBe(10000);expect(result.erased).toBeLessThan(result.before);expect(result.restored).toBe(result.before);
  await info.attach('Brush pixel evidence',{body:JSON.stringify(result),contentType:'application/json'});
});
