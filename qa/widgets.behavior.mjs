import {test,expect} from '@playwright/test';
import fs from 'node:fs/promises';
import path from 'node:path';
import {PNG} from 'pngjs';
const inventory=JSON.parse(await fs.readFile('../tests/widget-inventory.json','utf8'));
const fixture=path.resolve('../tests/widget-fixture.png');
async function ready(page,route){await page.goto(route);await page.evaluate(()=>new Promise(resolve=>window.jQuery?window.jQuery(resolve):resolve()));}
async function closeCookie(page){const close=page.locator('#wrapper').getByRole('button',{name:'Close',exact:true});if(await close.isVisible())await close.click();}
async function closePanel(page){const close=page.getByRole('button',{name:'Close',exact:true}).first();if(await close.isVisible())await close.click();}
async function upload(page){const chooser=page.waitForEvent('filechooser');await page.getByRole('button',{name:'Upload Image',exact:true}).first().click();await (await chooser).setFiles(fixture);}
async function mainPNG(page,info,name){const download=page.getByRole('button',{name:'Download',exact:true}).first();await expect(download).toBeEnabled({timeout:60000});const max=page.getByRole('button',{name:/^Max /});if(!await max.isVisible())await download.click();const event=page.waitForEvent('download');await max.click();const file=await event,dest=info.outputPath(name+'.png');await file.saveAs(dest);const png=PNG.sync.read(await fs.readFile(dest));await page.getByRole('button',{name:'Close download',exact:true}).click();return png;}
const visiblePixels=png=>{let n=0;for(let i=3;i<png.data.length;i+=4)if(png.data[i])n++;return n};
test.beforeEach(async({page})=>{page.__errors=[];page.on('pageerror',e=>page.__errors.push(e.message));page.on('console',message=>{if(message.type()==='error'&&/TypeError|ReferenceError|SyntaxError|Unhandled/.test(message.text()))page.__errors.push(message.text())});});
test.afterEach(async({page},info)=>{if(info.status===info.expectedStatus)expect(page.__errors).toEqual([]);});

test('help search filters results and handles long unmatched input',async({page})=>{
 await ready(page,'/help/');const search=page.getByRole('searchbox');await search.fill('credits');await search.press('Enter');
 const results=page.locator('[data-pluckbg-search-results="help"]');await expect(results).toContainText(/credits/i);expect(await results.locator('a').count()).toBeGreaterThan(0);
 await search.fill('zzzz-no-matching-article-123456789');await search.press('Enter');await expect(results).toContainText('Sorry, nothing found');await expect(results.locator('a')).toHaveCount(0);
});
test('tool search filters locally and clears unmatched results',async({page})=>{
 await ready(page,'/tools-api/');const search=page.getByPlaceholder('Search tools').filter({visible:true});await search.fill('Photoshop');await search.press('Enter');
 await expect(page.locator('[data-pluckbg-search-results="tools"]')).toContainText(/Photoshop/i);
 await search.fill('zzzz-no-matching-tool-123456789');await search.press('Enter');await expect(page.locator('[data-pluckbg-search-results=tools]')).toContainText('Sorry, nothing found');
});
test('language picker handles an unavailable translation without a404',async({page})=>{
 await ready(page,'/a/api-docs/');await closeCookie(page);await page.getByRole('button',{name:'English',exact:true}).click();await page.getByText('Deutsch',{exact:true}).click();await expect(page.locator('#replica-dialog')).toContainText('Translation unavailable');await expect(page).toHaveURL(/\/a\/api-docs\//);
});
test('API sample languages and image URL tab remain independent of uploader',async({page})=>{
 await ready(page,'/api/');await closeCookie(page);const sample=page.locator('[data-controller="sample-code"]').first();
 for(const name of ['Node.js','Python','Ruby','PHP','Java','.NET','Swift','Objective-C','cURL']){await sample.getByRole('button',{name,exact:true}).click();expect((await sample.locator('pre:visible').innerText()).length).toBeGreaterThan(20);}
 await sample.getByRole('button',{name:'Image URL',exact:true}).click();await expect(sample.locator('pre:visible')).toContainText('image_url');await expect(page.locator('#replica-dialog[open]')).toHaveCount(0);
 await expect(page.locator('#swagger-docs')).toContainText('independent Cloudflare API');
 await page.getByRole('link',{name:'Get API Key',exact:true}).click();await expect(page).toHaveURL(/\/api-independent\//);
});
test('mobile menu, status routing and account-free dialog',async({page})=>{
 await ready(page,'/help/');await closeCookie(page);
 if(page.viewportSize().width<1024){const menu=page.getByRole('button',{name:'Menu',exact:true});await menu.click();await expect(menu).toHaveAttribute('aria-expanded','true');await page.getByRole('link',{name:'Log in',exact:true}).click();}
 else await page.getByRole('button',{name:'Log in',exact:true}).click();
 await expect(page.locator('#replica-dialog')).toContainText('account-free');await page.locator('#replica-dialog').getByRole('button',{name:'Close',exact:true}).click();
 const menu=page.getByRole('button',{name:'Menu',exact:true});if(await menu.isVisible()&&await menu.getAttribute('aria-expanded')==='true')await menu.click();await page.getByRole('link',{name:'Platform Status',exact:true}).click();await expect(page).toHaveURL(/\/service-status\//);
});
test('pricing billing toggle and FAQ disclosure are usable',async({page})=>{
 await ready(page,'/pricing/');await closeCookie(page);
 const monthly=page.getByRole('button',{name:/monthly billing|^Monthly$/i}),yearly=page.getByRole('button',{name:/yearly billing|^Yearly/i});await monthly.click();await expect(page.getByRole('heading',{name:'$9',exact:true}).first()).toBeVisible();await yearly.click();await expect(page.getByRole('heading',{name:'$8.10',exact:true}).first()).toBeVisible();
 const faqs=page.locator('button[aria-expanded]').filter({hasNot:page.locator('[aria-label="Menu"]')});
 const question=page.getByRole('button',{name:'What are credits?',exact:true});await question.click();await expect(question).toHaveAttribute('aria-expanded','true');await question.click();await expect(question).toHaveAttribute('aria-expanded','false');
 await page.getByRole('button',{name:'Subscribe',exact:true}).first().click();await expect(page.locator('#replica-dialog')).toContainText('PluckBG is free');
});
test('support attachment can be selected and removed without opening editor',async({page})=>{
 await ready(page,'/support/contact/');await closeCookie(page);const file=page.locator('input[type=file]');await file.setInputFiles(fixture);await expect(page.locator('#file-list')).toContainText('widget-fixture.png');await page.getByRole('button',{name:'Remove attachment widget-fixture.png',exact:true}).press('Enter');await expect(page.locator('#file-list')).toHaveCount(0);expect(await file.evaluate(el=>el.files.length)).toBe(0);await expect(page.locator('#replica-editor')).toHaveCount(0);
});
for(const route of ['/api/','/help/a/are-my-images-safe/'])test('feedback is explicit and does not request captcha: '+route,async({page})=>{
 await ready(page,route);await closeCookie(page);let posts=0;page.on('request',r=>{if(r.method()==='POST')posts++;});
 const host=page.locator('[data-controller~="api-feedback"],[data-controller~="helpcenter"]').first();await host.getByRole('button',{name:'No',exact:true}).click();await host.locator('textarea').fill('Test feedback stays on this page.');await host.getByRole('button',{name:/Send Feedback/i}).click();await expect(host.getByRole('status')).toContainText('No message was sent');expect(posts).toBe(0);await expect(page.locator('iframe[src*=captcha]')).toHaveCount(0);
});
test('featured tool carousel supports keyboard navigation',async({page})=>{
 await ready(page,'/tools-api/');await closeCookie(page);const carousel=page.locator('[data-vue-file="./featured_tools.vue"] .hooper'),status=carousel.locator('.hooper-liveregion');const before=await status.innerText();await expect.poll(async()=>{await carousel.press('ArrowRight');return status.innerText()}).not.toBe(before);
});
test('gallery thumbnails and before-after comparisons work',async({page})=>{
 await ready(page,'/sample_images/');await closeCookie(page);const sliders=page.getByRole('slider');expect(await sliders.count()).toBeGreaterThan(50);
 for(const slider of await sliders.all()){await slider.press('Home');await expect(slider).toHaveValue('0');await slider.press('End');await expect(slider).toHaveValue('100');}
});
test('homepage category tabs, inspiration and URL dialog',async({page})=>{
 await ready(page,'/');await page.evaluate(()=>scrollTo(0,600));await page.waitForFunction(()=>!document.documentElement.hasAttribute('data-pluckbg-boot'));
 await closeCookie(page);for(const name of ['People','Animals','Cars','Graphics','Products']){const tab=page.getByRole('tab',{name,exact:true}).first();await tab.click();await expect(tab).toHaveAttribute('aria-selected','true');}
 await page.getByRole('link',{name:'URL',exact:true}).filter({visible:true}).first().click();await expect(page.locator('#replica-dialog')).toContainText('Paste image URL');await page.locator('#replica-dialog').getByRole('button',{name:'Close',exact:true}).click();
});
test('studio color, original/result, reset and FAQ controls change pixels',async({page})=>{
 await ready(page,'/studio/');await page.locator('#file').setInputFiles(fixture);await expect(page.locator('#download')).toBeEnabled();const canvas=page.locator('#canvas'),pixel=()=>canvas.evaluate(c=>[...c.getContext('2d').getImageData(0,0,1,1).data]);expect((await pixel())[3]).toBe(0);await page.getByTitle('White',{exact:true}).click();expect(await pixel()).toEqual([255,255,255,255]);await page.locator('#original-tab').click();expect((await pixel())[3]).toBe(0);await page.locator('#result-tab').click();expect((await pixel())[3]).toBe(255);await page.locator('#reset').click();expect((await pixel())[3]).toBe(0);for(const details of await page.locator('details').all()){await details.locator('summary').click();await expect(details).toHaveAttribute('open','');await details.locator('summary').click();}
});
test('full editor erase/restore, effects and external adjustment actions',async({page},info)=>{
 await ready(page,'/upload/');await upload(page);await expect(page.getByRole('button',{name:'Download',exact:true}).first()).toBeEnabled({timeout:60000});await expect(page.locator('[data-vue-file="./cookies.vue"]')).toBeHidden();
 await page.getByRole('button',{name:'Cutout',exact:true}).click();await page.getByRole('button',{name:'Erase',exact:true}).click();
 const rendered=page.locator('.konvajs-content').last();let revision=await rendered.getAttribute('data-pluckbg-brush-revision');const layer=page.locator('.konvajs-content').first();const box=await layer.boundingBox();expect(box).toBeTruthy();await page.mouse.move(box.x+box.width*.45,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width*.55,box.y+box.height*.5,{steps:8});await page.mouse.up();await expect.poll(()=>rendered.getAttribute('data-pluckbg-brush-revision'),{timeout:30000}).not.toBe(revision);revision=await rendered.getAttribute('data-pluckbg-brush-revision');await expect(page.locator('.konvajs-content').last()).toHaveAttribute('aria-busy','false',{timeout:30000});
 await closePanel(page);const erased=await mainPNG(page,info,'erased');expect(visiblePixels(erased)).toBeLessThan(10000);expect(visiblePixels(erased)).toBeGreaterThan(0);
 const restore=page.getByRole('button',{name:'Restore',exact:true});if(!await restore.isVisible())await page.getByRole('button',{name:'Cutout',exact:true}).click();await restore.click();Object.assign(box,await layer.boundingBox());await page.mouse.move(box.x+box.width*.45,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width*.55,box.y+box.height*.5,{steps:8});await page.mouse.up();await expect.poll(()=>rendered.getAttribute('data-pluckbg-brush-revision'),{timeout:30000}).not.toBe(revision);revision=await rendered.getAttribute('data-pluckbg-brush-revision');await expect(page.locator('.konvajs-content').last()).toHaveAttribute('aria-busy','false',{timeout:30000});await closePanel(page);const restored=await mainPNG(page,info,'restored');expect(visiblePixels(restored)).toBe(10000);
 await page.getByRole('button',{name:'Effects',exact:true}).click();await page.getByRole('switch').nth(1).click();const opacity=page.locator('#panelManager input[type=range]:enabled').last();await expect(opacity).toBeEnabled();await opacity.fill('70');await expect(opacity).toHaveValue('70');await closePanel(page);const shadow=await mainPNG(page,info,'shadow');expect(visiblePixels(shadow)).toBeGreaterThan(visiblePixels(restored));
 await page.getByRole('button',{name:'Adjust',exact:true}).click();await page.getByRole('button',{name:'Color & light Open',exact:true}).click();await expect(page.locator('#replica-dialog')).toContainText('does not upload your images');await page.locator('#replica-dialog').getByRole('button',{name:'Close',exact:true}).click();
});
test('magic background widget composes mocked scene without sending the image',async({page},info)=>{
 const scene=new PNG({width:200,height:200});for(let i=0;i<scene.data.length;i+=4){scene.data[i]=20;scene.data[i+1]=80;scene.data[i+2]=240;scene.data[i+3]=255}const body=PNG.sync.write(scene);let payload;
 await page.route('https://pluckbg-api.rankintelligence.workers.dev/v1/background',route=>{payload=route.request().postDataJSON();return route.fulfill({status:200,contentType:'image/png',headers:{'access-control-allow-origin':'*'},body})});
 await ready(page,'/upload/');await upload(page);await expect(page.getByRole('button',{name:'Download',exact:true}).first()).toBeEnabled({timeout:60000});await page.getByRole('button',{name:'Background',exact:true}).click();await page.getByRole('tab',{name:'Magic',exact:true}).click();await page.locator('[role=tabpanel]:visible button').filter({has:page.locator('img')}).first().click();
 const generate=page.getByRole('button',{name:/^Generate(?: background)?$/i});await generate.click();await expect.poll(()=>payload,{timeout:30000}).toBeTruthy();expect(typeof payload.prompt).toBe('string');expect(Object.keys(payload).some(k=>/image|file|foreground/i.test(k))).toBe(false);
 await expect(page.locator('#replica-ai-progress')).toHaveCount(0,{timeout:30000});for(let n=0;n<3&&!await page.getByRole('button',{name:'Download',exact:true}).first().isVisible();n++){const close=page.getByRole('button',{name:'Close',exact:true}).first();if(await close.isVisible())await close.click();else break;}
 const close=page.getByRole('button',{name:'Close',exact:true}).first();if(await close.isVisible())await close.click();const png=await mainPNG(page,info,'mock-scene');expect(visiblePixels(png)).toBe(png.width*png.height);expect([...png.data.subarray(0,4)]).toEqual([20,80,240,255]);let red=0;for(let i=0;i<png.data.length;i+=4)if(png.data[i]>180&&png.data[i+1]<80)red++;expect(red).toBeGreaterThan(9000);await info.attach('scene-scope',{body:'Real UI/composition/export with mocked scene provider; no live generation or quota consumption.',contentType:'text/plain'});
});

for(const route of inventory.families['controller:faq'].routes)test('legacy FAQ disclosures: '+route,async({page})=>{
 await ready(page,route);await closeCookie(page);for(const faq of await page.locator('[data-controller~="faq"]').all()){const answer=faq.locator('[data-target="faq.answer"]');await faq.locator('[data-action*="faq#toggle"]').click();await expect(answer).toBeVisible();await faq.locator('[data-action*="faq#toggle"]').click();await expect(answer).toBeHidden();}
});
for(const route of ['/f/add-clouds-to-photo/','/f/ai-product-background-generator/'])test('upload CTA opens actual file chooser: '+route,async({page})=>{
 await ready(page,route);await closeCookie(page);const picker=page.waitForEvent('filechooser');await page.getByRole('button',{name:/^(?:Upload Image|Try now)$/i}).first().click();await (await picker).setFiles([]);
});
for(const route of ['/enterprise/contact/','/support/contact/','/b/4k-ultra-hd-support/','/refunds/new/'])test('archived form explains availability without submitting: '+route,async({page})=>{
 await ready(page,route);await closeCookie(page);let posts=0;page.on('request',request=>{if(request.method()==='POST')posts++});const form=page.locator('form[data-replica-form]').first();await expect(form).toHaveCount(1);await form.evaluate(form=>form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));await expect(page.locator('#replica-dialog')).toContainText('No message');expect(posts).toBe(0);
});
test('tool image gallery keyboard and template card navigation',async({page})=>{
 await ready(page,'/a/api-docs/');await closeCookie(page);const gallery=page.locator('[data-vue-file="./tool_image_gallery.vue"] .hooper');const status=gallery.locator('.hooper-liveregion'),before=await status.innerText();await expect.poll(async()=>{await gallery.press('ArrowRight');return status.innerText()}).not.toBe(before);
 await ready(page,'/design_templates/');const card=page.locator('[data-controller="template-hover"] a').first(),href=await card.getAttribute('href');await card.hover();await card.click();await expect(page).toHaveURL(new RegExp(href.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'/?$'));
});
test('native video decodes and exposes playback controls',async({page})=>{
 await ready(page,'/studio/');const video=page.locator('video');await expect(video).toHaveAttribute('controls','');await video.evaluate(el=>el.play());await expect.poll(()=>video.evaluate(el=>el.currentTime),{timeout:30000}).toBeGreaterThan(.1);await video.evaluate(el=>el.pause());
});
test('blog pagination reaches additional captured articles',async({page})=>{
 await ready(page,'/blog/page/5/');const previous=await page.locator('.blog-tile').first().getAttribute('href');await page.getByRole('link',{name:'6',exact:true}).click();await expect(page.locator('.blog-tile').first()).not.toHaveAttribute('href',previous);await expect(page.locator('.blog-tile').first()).toContainText('More captured articles');await expect(page.locator('.pagination [aria-current=page]')).toHaveText('6');await expect(page.locator('.blog-tile')).toHaveCount(8);
});

const templateRoutes=inventory.families['vue:./template.vue'].routes;
for(const route of templateRoutes)test('template local render and actual full export: '+route,async({page},info)=>{
 test.setTimeout(180000);await ready(page,route);await closeCookie(page);await upload(page);
 const full=page.getByRole('button',{name:'Download High-Res',exact:true});await expect(full).toBeVisible({timeout:60000});
 const template=page.locator('[data-vue-file="./template.vue"]');for(const input of await template.locator('input[type=text]:visible,textarea:visible').all()){await input.fill('Widget test');await input.press('End');}
 for(const select of await template.locator('select:visible').all())if(await select.locator('option').count()>1)await select.selectOption({index:1});
 const logo=page.getByRole('button',{name:'Upload Logo',exact:true});if(await logo.isVisible()){const before=await template.locator('.template-frame img').getAttribute('src'),chooser=page.waitForEvent('filechooser');await logo.click();await (await chooser).setFiles(fixture);await expect(template.locator('.template-frame img')).not.toHaveAttribute('src',before,{timeout:30000});const position=template.getByRole('button',{name:'Logo position 2',exact:true}).filter({visible:true});if(await position.count())await position.press('Enter');}
 const event=page.waitForEvent('download');await full.click();const file=await event,dest=info.outputPath('template-image');await file.saveAs(dest);const bytes=await fs.readFile(dest);expect(bytes.length).toBeGreaterThan(100);
 const data='data:image/'+(bytes[0]===137?'png':'jpeg')+';base64,'+bytes.toString('base64');const pixels=await page.evaluate(async url=>{const image=new Image();image.src=url;await image.decode();const c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d');ctx.drawImage(image,0,0);const d=ctx.getImageData(0,0,c.width,c.height).data;let red=0;for(let i=0;i<d.length;i+=4)if(d[i]>150&&d[i+1]<110&&d[i+2]<110)red++;return{width:c.width,height:c.height,red}},data);expect(pixels.width).toBeGreaterThan(0);expect(pixels.red).toBeGreaterThan(0);await expect(page.locator('#replica-download-ready a')).toBeVisible();await info.attach('template-pixels',{body:JSON.stringify({route,...pixels,bytes:bytes.length}),contentType:'application/json'});
});
test('template local preset persists background settings without an account',async({page},info)=>{
 await ready(page,'/t/change-background/');await closeCookie(page);await expect(page.getByRole('button',{name:'Upload Image',exact:true})).toBeVisible();await expect(page.locator('.template-item.color_slide').first()).toBeAttached();await page.getByRole('tab',{name:'Background Color',exact:true}).click();
 await page.getByRole('button',{name:'Background color rgb(255, 255, 255)',exact:true}).filter({visible:true}).press('Enter');
 await page.getByRole('link',{name:/Save as design preset/}).click();await page.getByRole('button',{name:'Save on this device',exact:true}).click();await expect(page.locator('#replica-dialog [role=status]')).toContainText('saved on this device');
 const settings=await page.evaluate(()=>JSON.parse(localStorage.getItem('pluckbg-template:change-background')));expect(JSON.stringify(settings)).not.toContain('blob:');expect(settings.inputs.BACKGROUND_COLOR__SELECTED_COLOR_ID).toBeGreaterThanOrEqual(0);
 await page.reload();await page.evaluate(()=>new Promise(resolve=>window.jQuery(resolve)));await expect(page.getByRole('tab',{name:'Background Color',exact:true})).toHaveAttribute('aria-selected','true');await expect(page.getByRole('button',{name:'Background color rgb(255, 255, 255)',exact:true}).filter({visible:true})).toBeVisible();await upload(page);const full=page.getByRole('button',{name:'Download High-Res',exact:true});await expect(full).toBeVisible({timeout:60000});const event=page.waitForEvent('download');await full.click();const output=info.outputPath('restored-preset-image');await (await event).saveAs(output);const bytes=await fs.readFile(output);const pixel=await page.evaluate(async base64=>{const image=new Image();image.src='data:image/png;base64,'+base64;await image.decode();const canvas=document.createElement('canvas');canvas.width=canvas.height=1;const context=canvas.getContext('2d');context.drawImage(image,0,0);return [...context.getImageData(0,0,1,1).data]},bytes.toString('base64'));expect(pixel[0]).toBeGreaterThan(245);expect(pixel[1]).toBeGreaterThan(245);expect(pixel[2]).toBeGreaterThan(245);expect(pixel[3]).toBe(255);
});

test('enterprise demo CTA explains free service availability',async({page})=>{await ready(page,'/enterprise/');await closeCookie(page);await page.getByRole('button',{name:'Request a Demo',exact:true}).first().click();await expect(page.locator('#replica-dialog')).toContainText('does not offer sales demos');await expect(page.locator('#replica-dialog a[href="/upload/"]')).toBeVisible();});
