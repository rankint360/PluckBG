# PluckBG verification — December 3, 2026

Live: https://pluckbg.pages.dev/ . Free and account-free on Cloudflare Pages/Workers. Verified implementation `59dab6413ed928f78d108d579e39e360760f4db6`; tree `1263b85f0529dd10b0d88ec638260483a262cd9e`. Both Cloudflare builds succeeded. Full CI reports, traces and actual PNG files are attached to [run 47151405396](https://github.com/rankint360/PluckBG/actions/runs/47151405396).

## Fixes

Deferred the full editor until upload intent and homepage widgets until scroll; optimized 16 media assets from 5,973,760 to 548,682 bytes and served a local 7,816-byte font. Removed phone cookie/control overlap and captured tracking identifiers. Repaired cross-engine uploader startup by isolating temporary DOM and awaiting the actual ready initializer. Hardened image validation, resizing, queue/undo limits, removal cleanup and persistent PNG save links. Corrected measured contrast and accessible-name failures. Service pages/dialogs explain account-free tools and shared generation availability.

## Cross-browser checks

59 passed, 0 failed, 7 intentional scope skips. Chromium 159.0.8154.6, Firefox 159.0 and WebKit 27.2 ran at 1280x900 and 390x844. Tests checked five core pages, visible headings, metadata and overflow; main/studio actual saved PNGs and decoded transparency/subject pixels; brush/ZIP roundtrips; studio cleanup; invalid-file rejection. Each desktop engine completed real IMG.LY worker inference on a 512x512 opaque JPEG and exported a valid transparent PNG. Three duplicate phone inference checks and four unsupported Firefox/WebKit Event Timing observations are explicitly skipped; functional tests still run.

Small Chromium studio Event Timing samples are in `tests/browser-final.json`; they are not field INP. Engine/viewport tests do not certify physical devices, released Safari/Edge builds, every widget or segmentation quality across arbitrary images.

## Lighthouse lab performance

18 cold public navigations: home/upload/studio, mobile/desktop, three runs each. All median budgets passed: LCP ≤ 2.5s, CLS ≤ 0.1, TBT ≤ 200ms. Public release bytes were matched before auditing. TBT is not INP.

| Profile | Route | Baseline LCP | Final LCP | Final CLS | Final TBT | Performance |
| --- | --- | --- | --- | --- | --- | --- |
| mobile | / | 15.43s | 1.67s | 0.0000 | 0ms | 100 |
| mobile | /upload/ | 8.78s | 0.92s | 0.0012 | 0ms | 100 |
| mobile | /studio/ | 11.30s | 1.22s | 0.0048 | 0ms | 100 |
| desktop | / | 2.68s | 0.42s | 0.0011 | 0ms | 100 |
| desktop | /upload/ | 1.69s | 0.26s | 0.0005 | 0ms | 100 |
| desktop | /studio/ | 2.03s | 0.38s | 0.0053 | 0ms | 100 |

All 18 audits scored 100 in performance, accessibility, best practices and SEO. Individual Lighthouse scores/findings remain in `tests/lighthouse-final.json` and the full Actions artifact. A perfect performance score is not a guarantee that every advisory finding or every archived page passes an accessibility audit. Large first-use AI model downloads remain an external dependency.

## Real-user Core Web Vitals

Google PageSpeed mobile and desktop real-user sections both showed **No Data** on December 3. No field LCP/INP/CLS percentile pass is certified. See `tests/field-core-web-vitals.json`. Lab navigations and small scripted interaction samples are separate evidence.

## Pages, metadata and deployment

All 1,912 static HTML files: 0 missing local targets/titles and 0 audited metadata issues. 36 duplicate-title groups remain among archived variants; these captured archive pages are noindex. All 1,911 public anonymous HEAD routes returned 200 after focused retries recovered 12 transport failures. That scan was on the preceding optimized release; follow-ups changed startup/CSS/cache queries/coverage only, with no route changes. HEAD timings are network measurements, not Core Web Vitals.

19 public page/runtime/font/coverage files byte-match local; compression, cache headers, API health and Pages-origin CORS/preflight passed. Public portrait startup reached the editor with 0 console errors; free-service dialog and availability widget passed. Earlier 16 client/backend contracts remain valid because this follow-up changed no contract behavior.

## Deliberate limits

No accounts, payment or email provider is configured under the owner's selected free/account-free scope. Reference native apps/private integrations are unavailable; hosted removal is disabled while device removal works. Cloudflare scene generation has a shared daily allowance; health does not prove remaining quota. Seven source-unavailable pages and incomplete localization are disclosed. This is an independent implementation, not verified 100% proprietary parity. The older Sites deployment was not republished; Cloudflare is the selected destination.
