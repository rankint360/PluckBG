import {test,expect} from '@playwright/test';
import {PNG} from 'pngjs';
import fs from 'node:fs/promises';
import path from 'node:path';
test.beforeAll(async({browser,browserName},info)=>console.log('BROWSER_VERSION '+JSON.stringify({project:info.project.name,engine:browserName,version:browser.version(),viewport:info.project.use.viewport})));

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

test('lightweight editor downloads PNG and releases selected image',async({page},info)=>{
  await page.goto('/studio/');
  await page.locator('#file').setInputFiles(path.resolve('../tests/widget-fixture.png'));
  await expect(page.locator('#download')).toBeEnabled({timeout:30000});
  const event=page.waitForEvent('download');await page.locator('#download').click();
  const file=await event,dest=info.outputPath('studio.png');await file.saveAs(dest);
  const png=PNG.sync.read(await fs.readFile(dest));expect(png.width).toBe(200);expect(png.height).toBe(200);
  expect(png.data.some((value,index)=>index%4===3&&value===0)).toBe(true);
  expect(png.data.some((value,index)=>index%4===3&&value>0)).toBe(true);
  await expect(page.locator('#save-png')).toBeVisible();
  await page.getByRole('button',{name:'Remove selected'}).click();
  await expect(page.locator('#queue button')).toHaveCount(0);await expect(page.locator('#editor')).toBeHidden();
});

test('unsupported studio input is rejected before inference',async({page})=>{
  await page.goto('/studio/');let workers=0;
  await page.route('**/ai-worker.js*',route=>{workers++;return route.abort()});
  await page.locator('#file').setInputFiles({name:'unsupported.svg',mimeType:'image/svg+xml',buffer:Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>')});
  await expect(page.locator('#error')).toContainText('PNG, JPEG or WebP');expect(workers).toBe(0);
});
