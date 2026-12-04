# Browser and performance verification

GitHub Actions runs the actual static checkout in Chromium, Firefox and WebKit at1280x900 and390x844. These are engine/viewport tests, not physical iPhone/Safari or Android certification. Synthetic transparent fixtures keep routine regressions independent of the external AI provider. Opaque inference is verified separately and recorded explicitly.

The tests save actual PNG files and inspect decoded pixels, exercise ZIP/brush roundtrips, check metadata/widths and validate the lightweight editor lifecycle. Reports, traces and PNGs are Actions artifacts. Chromium Event Timing records a small scripted interaction sample; it is not field INP. Unsupported engine timing observations are explicitly skipped, while their functional tests still run.

Lighthouse tests the public Cloudflare deployment only after its bytes match the checkout. Three cold navigation runs per route/profile produce median LCP, CLS and TBT. The lab budget is LCP<=2500ms, CLS<=0.1 and TBT<=200ms. TBT is not INP. A successful lab run does not certify real-user Core Web Vitals, which needs a representative field dataset.

Run `npm ci` in this folder, install Playwright engines, then `npm test`. `npm run performance` additionally requires the checkout's static assets to be deployed publicly. `QA_BASE_URL` changes the audit origin and `PERF_RUNS` changes its repetitions. Dependencies are pinned by the lockfile. No image is sent to the generation API by these tests.

## Widget families and every-page mobile layouts

`npx playwright test --config widgets.config.mjs` checks search, navigation, locale fallback, billing/FAQ controls, attachments, local feedback, carousels/comparisons, studio tools, main brush/effects, media and all eleven template render/export paths. Chromium runs at320/390/768/1280px; Firefox and WebKit run at390px. Scene composition uses a mocked provider response and checks the actual UI/export; it does not consume live generation quota. Template and brush exports are saved and their pixels inspected. These tests remain separate from the existing real opaque inference checks.

`npx playwright test --config mobile.config.mjs` visits every route in `tests/widget-inventory.json`, awaits jQuery widget initialization and measures overflow/runtime errors at320/390/768px. The custom reporter writes every route's measurements and bounded failure screenshots. This is automated geometry/runtime testing, not physical-device or pixel-perfect visual certification. Private account, payment, email and native-service controls are tested for clear unavailable/free behavior, not represented as connected services.
