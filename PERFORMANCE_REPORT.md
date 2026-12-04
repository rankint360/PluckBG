# PluckBG verification — December 3, 2026

Live: https://pluckbg.pages.dev/ . Free and account-free on Cloudflare Pages/Workers. Implementation `6dead0f8cf59dd50bcbbfb23ba97ed4c3272085f`; validation/workflow commit `6dead0f8cf59dd50bcbbfb23ba97ed4c3272085f`. Both Cloudflare builds succeeded;25 public files matched local bytes and API health/CORS passed.

## Widgets

[Expanded run 47289681656](https://github.com/rankint360/PluckBG/actions/runs/47289681656):258 passed,0 failed,0 skipped. Chromium320/390/768/1280px and Firefox/WebKit390px. Tests exercise representative controls from62 inventoried component/controller families: search/no-results, language fallback, mobile menu, API tabs, account-free dialogs, pricing/FAQs, attachments/feedback, carousels,106 comparison sliders, homepage tabs/URL, studio editing/video, full brush/effects/export, template text/logo/font controls and local presets.

All11 template routes rendered and saved actual image files in all6 projects (66 cases). Preset tests reload saved white-background settings and verify exported corner pixels. Brush tests erase/restore subject pixels and verify shadow export changes. Scene tests compose/export a mocked provider image and assert the original subject remains; they consume no hosted AI quota and do not establish live provider availability.

## Mobile layouts

All1912 static HTML routes passed Chromium checks at320/390/768px:5736 width measurements,0 overflow/runtime failures. This is an automated layout/runtime scan, not a pixel-perfect visual review or physical-device certification. See tests/mobile-widgets-final.json.

## Core cross-browser checks

[Core run 47289681709](https://github.com/rankint360/PluckBG/actions/runs/47289681709):59 passed,0 failed,7 intentional scope skips. Actual opaque IMG.LY inference and saved transparent PNG pixels passed once per engine. Three duplicate phone-inference cases and four unsupported Event Timing observations are intentionally skipped. All16 local client/backend contracts also passed.

## Lighthouse laboratory performance

18 public cold navigations: home/upload/studio, mobile/desktop,3 each. All median budgets passed (LCP≤2.5s,CLS≤0.1,TBT≤200ms). TBT is not INP. The audits cover initial navigation, not first-use model download or every archived page.

| Profile | Route | Median LCP | CLS | TBT | Performance |
| --- | --- | --- | --- | --- | --- |
| mobile | / | 1.60s | 0.0024 | 0ms | 100 |
| mobile | /upload/ | 0.92s | 0.0012 | 0ms | 100 |
| mobile | /studio/ | 1.29s | 0.0048 | 0ms | 100 |
| desktop | / | 0.42s | 0.0011 | 0ms | 100 |
| desktop | /upload/ | 0.26s | 0.0005 | 0ms | 100 |
| desktop | /studio/ | 0.34s | 0.0053 | 0ms | 100 |

Full findings remain in tests/lighthouse-widgets-final.json and Actions artifacts; perfect performance scores do not remove every advisory finding.

## Changes and limits

Repaired shared mobile notice obstruction, wrapping pagination/long content, embeds/inputs, local searches, language/dialog scope, keyboard attachments, mobile URL entry, template uploads/exports, saved settings and cold image resets. Dynamic controls receive labels after mounting. Root blog pagination reaches124 additional captured articles after the original40 articles on5 pages; archive labels disclose this continuation. CI uses supported Ubuntu24.04 runners after diagnosing slow26.04 package downloads.

All1912 static HTML files have0 missing local targets/titles and0 audited metadata issues.36 duplicate-title groups remain among noindex archive variants. The previous1911-route anonymous HEAD scan passed on a route-identical release; it is not a new full public crawl or a Core Web Vitals measurement.

Google PageSpeed real-user sections showed **No Data** on December3. No field LCP/INP/CLS percentile pass is certified. Physical phones, OS Safari/Edge builds, every possible widget state and arbitrary-image segmentation quality are not certified. First-use AI model downloads remain external dependencies.

No account, billing or email provider is configured. Reference native/private integrations remain unavailable; hosted removal is disabled while device removal works. Scene generation has a shared daily allowance; health does not prove remaining quota. Seven source-unavailable pages and incomplete localization remain disclosed. This is an independent implementation, not verified100% proprietary parity. Cloudflare is the selected host; the historical Sites deployment was not republished.
