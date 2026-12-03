import {test,expect} from '@playwright/test';
import {PNG} from 'pngjs';
import fs from 'node:fs/promises';
import path from 'node:path';
test('opaque JPEG completes real device AI and PNG export',async({page},info)=>{
  test.skip(info.project.name.endsWith('phone'),'One real inference per engine; phone layout, PNGs and brush behavior are independently tested.');
  test.setTimeout(240000);
  await page.goto('/upload/');
  const picker=page.waitForEvent('filechooser');await page.getByRole('button',{name:'Upload Image',exact:true}).click();
  await (await picker).setFiles(path.resolve('../tests/opaque-fixture.jpg'));
  const button=page.getByRole('button',{name:'Download',exact:true}).first();
  await expect(button).toBeEnabled({timeout:210000});await button.click();
  const event=page.waitForEvent('download');await page.getByRole('button',{name:/^Max /}).click();
  const file=await event,dest=info.outputPath('opaque-result.png');await file.saveAs(dest);
  const bytes=await fs.readFile(dest),png=PNG.sync.read(bytes);let visible=0,transparent=0,colored=0;
  for(let i=0;i<png.data.length;i+=4){if(png.data[i+3]){visible++;if(png.data[i]||png.data[i+1]||png.data[i+2])colored++;}else transparent++;}
  expect(visible).toBeGreaterThan(0);expect(transparent).toBeGreaterThan(0);expect(colored).toBeGreaterThan(0);
  const evidence={project:info.project.name,width:png.width,height:png.height,bytes:bytes.length,visible,transparent,colored,scope:'Actual client worker/IMG.LY inference on one bounded opaque JPEG, not comprehensive segmentation quality'};
  console.log('OPAQUE_INFERENCE '+JSON.stringify(evidence));await info.attach('Opaque inference pixels',{body:JSON.stringify(evidence),contentType:'application/json'});
});
