import {defineConfig} from '@playwright/test';
export default defineConfig({
  testDir:'.',testMatch:'*.spec.mjs',timeout:90000,globalTimeout:12*60*1000,
  fullyParallel:false,workers:2,retries:0,
  reporter:[['list'],['json',{outputFile:'results/browser-results.json'}],['html',{outputFolder:'results/browser-report',open:'never'}]],
  outputDir:'results/browser-artifacts',
  use:{baseURL:'http://127.0.0.1:4173',trace:'retain-on-failure',screenshot:'only-on-failure',acceptDownloads:true},
  projects:['chromium','firefox','webkit'].flatMap(browserName=>[
    {name:browserName+'-desktop',use:{browserName,viewport:{width:1280,height:900}}},
    {name:browserName+'-phone',use:{browserName,viewport:{width:390,height:844}}}
  ]),
  webServer:{command:'python ../tests/serve_local.py',url:'http://127.0.0.1:4173',reuseExistingServer:!process.env.CI,timeout:30000}
});
