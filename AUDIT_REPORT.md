# PluckBG quality audit — 2026-12-02

Scope: all static HTML files and local links; automated editor/backend contracts; representative desktop and 390px browser editor/page checks. Publication results are recorded in STATUS.md and tests/public-routes.json.

Repaired: persistent PNG save preview/link; Safari fallback; generated-scene HD lookup; failed-HD retry loop; deferred HD allocation; 4MP mobile/8MP desktop processing budgets; explicit brush masks and pending-layer handling; official JSZip3.10.2; phone toolbar notice overlap; stale shutdown banner; broken localized/encoded paths; descriptions, canonical/social metadata; image lazy loading/decoding; video preload; cache headers; sitemap/robots; independent API and service-status documentation.

Evidence: 16 contract tests; synthetic browser ZIP/brush test (10000 -> 8804 -> 10000 visible pixels); full editor erase/restore; desktop Max PNG200x200/1659bytes and mobile background Max PNG200x200/1671bytes with decoded preview and Save PNG link. Real OS download persistence was not observed. Earlier release separately verified opaque AI removal and live generated composition; these are not exhaustive image quality tests.

Baseline:1910 HTML,1574 missing descriptions,1910 invalid/missing canonicals,1889 relative/foreign Open Graph URLs,99 missing local targets.1911 public HEAD requests:1901 HTTP200,10 HTTP404. Eight encoded paths repaired; two new documentation routes await publication. Baseline median0.563s/p950.86s measures HTTP HEAD only, not page rendering or Core Web Vitals.

Limits: reference account/billing/email/native integrations and private API are not connected. Hosted removal remains disabled; device AI downloads external models. Generation has provider/daily quota limits. Captured reference legal/pricing content is archived and noindex. Seven source-unavailable pages and incomplete localization remain explicit. Representative viewport tests do not establish every physical device/browser or every widget. No Lighthouse/Core Web Vitals certification is claimed.

## Published verification

Implementation b4e1850f698ee545dd855159e2f19350b682c7e4 is live at https://pluckbg.pages.dev/ . Both Cloudflare builds succeeded.1911/1911 public page routes returned HTTP200,0 failures; all1912 HTML files have0 missing local targets/titles and0 audited metadata issues. Eight public files match local release bytes; gzip and immutable application/vendor caching verified. Main application gzip944576bytes/decoded3145121bytes. Public API health/CORS and the browser service-status widget passed. Postrelease HEAD median0.672s,p950.953s; these are not rendering or Core Web Vitals results. See tests/quality-release.json and referenced reports for exact evidence and remaining scope.

## Final phone fix verified — 2026-12-03

Current Cloudflare implementation8baa7813f9d84a8d21aa41a19e3265cd23ada83d corrects the notice selector from a class to the actual toolbar ID. Both builds succeeded. A fresh390px browser viewport hides the notice automatically, has scrollWidth390 and opens Download without dismissal. Public opaque sample removal and Max export passed:960x1440 PNG,1688108bytes, decoded subject preview, retained Save PNG link,0 console errors/warnings. Desktop public sample also passed:1152x1440 PNG,699697bytes. OS file persistence and physical devices are not claimed. First-use model loading was observed and remains a substantial external download. Eight public files, gzip/cache and API/CORS checks passed again. No route paths or core JS changed in this follow-up; previous all-route/static/contract results retain their stated scope. Machine evidence is in tests/quality-release.json and tests/deployment-quality.json.


## December 3 browser/performance release

The current verified Cloudflare release and exact scope are documented in PERFORMANCE_REPORT.md. CI47151405396 passed59 browser tests and18 public Lighthouse audits. Earlier pending/untested-browser descriptions in this audit are historical. Field CWV still has No Data; physical devices/every-widget parity are not certified.
