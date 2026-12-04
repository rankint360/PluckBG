# PluckBG Status

Updated: 2026-12-03, America/Los_Angeles.

## Current verification

Implementationd77ed7eface093e1624101bf36e03d5e221b0669 deployed successfully;24 public files and health/CORS passed. Final static1912-page audit and16 contracts passed. Template observer replacement and post-preset chooser readiness repairs are prepared; full latest widget confirmation remains pending.

### Prior verification

Implementation42d7d2d6913d85f846aeabbf14d44edfc0d38068 is deployed and23 public files match. Core/performance passed; widgets256/258 passed with2 desktop failures identified from screenshots. All other preset export pixel cases passed. Cross-width notice hiding and desktop carousel swatch accessibility repairs are prepared for fresh confirmation.

### Prior verification

Follow-up: pinned-runner widget tests isolated persisted background branch/export pixels and2 desktop test navigation assumptions. A template-specific branch adapter and corrected desktop checks are prepared; complete fresh confirmation remains pending.

### Prior verification

Implementationc9e4b15f6ba683ec91a75b1834c3fb72453893d1 is deployed; all22 checked public files match local source, health/CORS pass. Full widget rerun awaits supported pinned Ubuntu24.04 runners after diagnosing slow Ubuntu26.04 dependency downloads. No complete widget pass is claimed yet.

### Prior phase

Latest implementation1a98fe5153c3b33ea12f49e8f1c7b4cbd006e056 deployed successfully; public byte/health/CORS checks and core/performance jobs47280577590 passed. Expanded run47280577710 still had cold-start preset and test-target failures, with2 jobs stalled in browser installation. Repairs are prepared; fresh expanded confirmation remains pending.

### Previous completed evidence

Public: https://pluckbg.pages.dev/ . Free and account-free on Cloudflare. Implementation5f3138c4deedb5b0ae3d7d92ba9101d17774ba30 deployed successfully to Pages/Worker; public bytes and health/CORS verified. CI47269811606 passed59 core browser tests,7 intentional skips and18 public Lighthouse audits (median performance100).

Every-page mobile CI47269811297 passed all1912 routes at320/390/768px:5736 measurements,0 overflow/runtime failures. Expanded widgets completed258 cases:214 passed,44 failed, including several incorrect test selectors and initialization/export timing failures. All66 template rendering/export cases passed real file/pixel checks. Follow-up repairs for preset reload, transparent restore, mobile URL entry, template tabs and availability are prepared; new widget CI remains pending.

Real-user CWV has No Data; no field pass or physical-device certification is claimed. Account/billing/email providers remain intentionally unconfigured.

## Historical progress log


Updated: 2026-11-28, America/Los_Angeles.

## Current result

- Public site: https://pluckbg.pages.dev/
- Historical Sites deployment: https://background-studio-jv.mah-malik-0485.chatgpt.site/
- GitHub destination: https://github.com/rankint360/PluckBG
- Captured page routes reported by `dist/coverage.json`: **1891 source routes, including selected linked localized URLs**.
- Public access was verified with cookie-free HTTP requests; no ChatGPT sign-in gate was returned.
- Latest published application source: `cdbfe43aaab7cb195b1580ccc999281991c2357e`.
- Latest successful Sites version: **5**, `appgprj_6b09957ba8c881918c5c20317d10c0b7~appgver_2bb4b95138cc81919d4bb6e3d8154ebf`.
- Latest successful deployment: `appgdep_6b0bba5c9da08191a9f56d88baba6c2d`, succeeded at 2026-11-29T05:39:28Z (November 28 PST).
- This is an independent replica, **not a verified 100% clone** of remove.bg.

The historical 1,869 figure is a route-capture count, not a count of individually tested pages or functioning backend tools. The capture pass attempted 1,873 target URLs, retrieved 1,865, and subsequently added four blog pagination routes. The legacy `english_sitemap_pages` field also includes supplemental linked targets; it is not just the original sitemap count.

## Current documentation and repository task

| Item | State |
| --- | --- |
| Inspect existing local application and deployment history | Complete |
| Inspect GitHub destination | Complete: empty public repository; connected account reports push permission |
| Create this status snapshot | Complete |
| Create append-only Record Register | Complete; see `RECORD_REGISTER.md` |
| Add operating instructions and future recordkeeping rules | Complete; see `README.md` and `AGENTS.md` |
| Generate SHA-256 file inventory | Regenerated for each release; current exact count is in FILE_REGISTER.json |
| Check project files before upload | Limited credential-pattern scan passed; all initial 1,991 files passed byte/hash and file-set checks |
| Push all project files | Complete through authenticated GitHub connector; initial import `c43175199c600f8a75703e440ab0e22a6a03f8fd` |
| Verify GitHub branch, file set, and documentation | Complete; GitHub main verified and exact local/GitHub tree match confirmed (see receipt and register) |

## Implementation

- `dist/` is the deployable static website, including captured pages and presentation assets.
- The original public client interface is retained where captured. Reference authentication, tracking, and private-service submissions were removed or guarded.
- `dist/replica.js` adapts upload, account, form, search, navigation, and reference-media behavior.
- `dist/engine.js` supplies an independent browser-side editor adapter and editable layers.
- `dist/ai-worker.js` runs the pinned IMG.LY background-removal library in a dedicated worker, using the smaller CPU model.
- `dist/studio/` contains the earlier independent editor, retained as a fallback.
- `dist/background-catalog.json` contains the captured 80 photo-background collections; `dist/magic-templates.json` retains reference template metadata, not an operational scene-generation service.
- `dist/replica-coverage/` and `dist/coverage.json` disclose implementation and verification gaps.
- `.openai/hosting.json` retains the existing Sites project identity and static-directory configuration. Its project ID is a deployment identifier, not a credential.

## Verification recorded during implementation

| Check | Result and scope |
| --- | --- |
| Initial independent background removal | One sample completed in the earlier standalone editor |
| Captured homepage layout and navigation | Inspected locally in the browser |
| Category tabs and comparison widget | Exercised locally; not every combination audited |
| Revised original-editor rendering | Verified using an already-transparent image, which does not exercise AI segmentation |
| Background color panel | Exercised locally |
| Effects panel | Inspected locally; not every effect combination audited |
| Full-resolution PNG export | Download completed from the original editor interface |
| Revised worker AI inference | One opaque JPEG passed local inference, editor rendering and valid preview/HD export after the version 5 correction; representative quality/browser coverage remains open |
| Every widget on every captured route | **Not verified** |
| JavaScript syntax | Checks passed for the application adapters, worker, fallback editor, and patched reference bundle during development |
| Anonymous public access | HTTP 200, no sign-in gate, verified after public deployment |
| Published capture count and pagination | `coverage.json` reported 1,869; `/blog/page/2/` returned HTTP 200 anonymously |
| Final media fallback | Published `replica.js` contained the expected repair code; the referenced erase-guidance video returned HTTP 200 at its source CDN |

No browser-wide or full-site test suite was run. Syntax checks are not evidence that every feature works.

## Known gaps

1. The full translated sitemap remains incomplete; selected linked localized URLs were added on November 28.
2. Remove.bg accounts, credits, payments, hosted API, AI scene generation, email/support delivery, and external native apps/integrations are not connected to equivalent hosted services here.
3. The worker pipeline passed one local opaque-image end-to-end test; supported browsers and representative image quality still need broader validation.
4. Some media and model assets continue to depend on external providers. The media fallback is not proof that every asset was audited.
5. The capture report contains 12 failed asset candidates. Several are strings extracted from JavaScript templates rather than real asset URLs; the whole list has not been individually resolved.
6. Seven source target URLs still fail after retrying all eight; RapiWha was recovered. These failures include source HTTP 404/500 responses. They are represented by explicit unavailable-page notices, not reconstructed source content.

| Source target | Recorded failure |
| --- | --- |
| `/a/workflow-rapiwha` | Recovered on November 28; source HTTP 200 |
| `/g/smart-brush` | HTTP 500 |
| `/help/a/help%2Fa` | HTTP 500 |
| `/help/a/what-images-are-supported` | HTTP 500 |
| `/help/help%2Fc` | HTTP 500 |
| `/languages` | HTTP 404 |
| `/t/change-background%20-%20general%20template` | HTTP 404 |
| `/supported-images` | HTTP 500 |

## Next work

- Resolve the documented locale/source gaps and connect/validate the independent backend after Cloudflare authentication.
- Validate a complete upload â†’ worker inference â†’ edit â†’ download flow without taking the transparent-image shortcut.
- Audit actual widgets and media, especially template actions, brushes, photo backgrounds, effects, and navigation across page families.
- Revisit failed source URLs and translated variants if they remain in scope.
- Add independent backend services only when their hosting and integration requirements are explicitly chosen; do not present guarded reference widgets as connected services.

## Recording rule

Append meaningful changes, failures, checks, and publication receipts to `RECORD_REGISTER.md`; update this file to reflect the latest state. Use verified outcomes, label retrospective history, and never include credentials. `FILE_REGISTER.json` inventories the repository payload and excludes itself to avoid a self-referential hash.

## Repository history handling

The four original Sites source commits are retained locally and recorded in the Record Register. Because the local Git credential manager cannot authenticate, the empty GitHub repository is being initialized through the connected GitHub API. That creates a separate GitHub import history rather than reproducing the original commit objects. Preserve the original local history when aligning the checkout with GitHub; do not use a force-push to replace it.

## GitHub synchronization receipt

The initial complete payload is commit `c43175199c600f8a75703e440ab0e22a6a03f8fd` with byte-preserving tree `b8daa227daccfafee760e71a6a7056b2332c777c`. See `GITHUB_SYNC_RECEIPT.json` for object acknowledgements. Original Sites history remains on the local `sites-history` branch; GitHub uses its own import history. No website redeployment was performed for this documentation task.


## November 28 repair release

The request to finish every page and tool is **not complete**. This release improves source coverage and stability; it does not establish full parity.

- Recovered RapiWha and 21 linked source routes, including blog categories, selected localized URLs, and legal documents.
- Repaired malformed links and email decoding; restored the shared integration icon and account-page presentation assets. Native download links retain the official provider destination.
- Added safe routes for account recovery, usage, and training links. These explain the independent account-free service; they are not equivalent account backends.
- Moved both editors to bounded AI workers: one logical thread, cancellation, three-minute timeout, crash cleanup and queue recovery.
- Worker lifecycle tests: **3 passed** with mocked Workers. Cloudflare API tests: **6 passed** with mocked model/storage contracts. Changed browser scripts passed syntax checks. These are not real model-inference results.
- Static audit scans every HTML file for titles, local references and widget instances. Its exact current findings are in `tests/static-audit.json`; it does not execute widgets or test external resources.
- Browser inspection reached the public homepage and its controls. Sample inference timed out; later browser automation became unresponsive. A full interactive regression and all-widget validation remain outstanding.
- Independent Cloudflare Worker source is in `backend/cloudflare/`. The saved Cloudflare login is expired. Backend deployment and actual provider inference are blocked on account authentication. Inference remains disabled by default; paid removal requires a separate explicit setting and budget review.
- Full translated coverage, scene-generation frontend integration, hosted background-removal validation, account/billing/email equivalents and native applications remain open.

Repair implementation is pushed to GitHub at `1101c8ed42ef61490d74c8da0616f0eb4f36c033` and published as Sites version 4. Final verification records follow in a documentation commit. See `RELEASE_RECEIPT_2026-11-28.json`.

Cloudflare packaging dry runs were blocked by Windows ancestor-directory access errors in the CLI bundler, including with `--no-bundle`. Unit/contract tests passed; the Cloudflare build and live deployment are not verified in this environment.

Latest static audit: **1910 HTML files**, **0 missing titles**, **99 unresolved local targets**. Of those targets, 98 are in incomplete localized page sets and one is the source-failing sample image.

Post-publication anonymous HTTP checks: **31 passed, 0 failed**. Recovered route titles matched and changed scripts, coverage JSON, source archive and integration icon matched local bytes. This does not execute page widgets.


## Export and editor follow-up, November 28

Version 4 passed HTTP smoke checks but its actual opaque-sample PNG export was completely transparent. The local follow-up fixes the editor ZIP contract and separates preview and original-resolution layer geometry. One opaque JPEG now completed real worker inference, editor rendering, a 500×500 preview PNG and a 1440×1440 full-resolution PNG with visible pixels and transparency. This supersedes the earlier inference uncertainty for this one sample only; segmentation quality and all-browser coverage remain open.

Photo search now stays in the editor; a nature result was applied visibly behind a transparent synthetic fixture. Suggestions and category groups work locally. The catalog is bounded to 80 collections, not the reference service's advertised live library. Native file-picker automation did not complete and is not marked passed.

Recovered 28 runtime media assets; disabled reference Hotjar/Snowplow initialization while retaining consent presentation. Content-derived cache versions prevent stale editor scripts. Four client contract tests and six backend contract tests passed. Full locale coverage, every widget, hosted generation/API and account/billing/email services remain incomplete. Cloudflare authentication is still required; backend is prepared, disabled and undeployed.

Version 5 is published successfully. GitHub implementation commit: `cd4f4e40aa55f573c754ba09b9e339528526364e`. Sites and GitHub implementation trees both equal `ecd9d83629338d9ad38144816f3ff656d4001f6a`. All 31 anonymous HTTP checks passed again. Public editor loaded the content-versioned scripts (`33707ee622b4`). See RELEASE_RECEIPT_V5_2026-11-28.json. Final records-only updates do not require another deployment.


## Cloudflare connection — December 2, 2026

Owner deployed https://pluckbg.pages.dev/ and https://pluckbg-api.rankintelligence.workers.dev/. Worker health independently returned generation=true, removal=false. The existing Worker initially rejected the Pages origin with JSON403, while the original Sites origin passed. Committed both allowed origins and the owner's enabled generation setting to Wrangler so Git redeployment preserves them.

The Magic background template action now sends only its scene description to the independent Worker, retains the local foreground, and supplies generated preview/full-size backdrops to the existing editor. No uploaded photo is sent. Account/credit gating is removed only from this independent generation action. Paid removal remains disabled. Thirteen contract tests passed. Live generation and post-deployment browser results follow in the Record Register.

Current primary website is Cloudflare Pages. The earlier Sites version is historical and is not automatically updated by Cloudflare Git deployment.
Live Cloudflare inference passed one prompt-only HTTP test: HTTP200 image/jpeg, 1024x1024, 1055657 bytes. Browser-control startup failed twice; interactive generation/export regression is not claimed. See tests/cloudflare-live.json.


### Cloudflare connection delivered

Implementation commit 97d2d99af47f99db574e413ea0f9d597beb86cec is deployed successfully to both Cloudflare Pages and the Worker. Live engine, application and generation-helper bytes matched local source. Pages-origin health200 and preflight204 passed; generation=true, removal=false. The public Magic template flow completed without sign-in. After detecting and correcting the reference renderer's flattened-scene requirement, the synthetic red-square foreground remained visible over the generated scene. Misleading reference credit badges were removed for this independent action.

13 contract tests passed after the correction. One direct HTTP generation returned a valid 1024x1024 JPEG; two browser generation actions completed. Export automation expired while awaiting a download; no new verified PNG file was found. Generated-scene PNG export therefore remains unverified, and this does not establish all-browser or full-site parity. See tests/cloudflare-live.json. Primary website is now Cloudflare Pages; the older Sites version is historical.
Quality audit in progress on December 2: shared metadata/media/responsive/export repairs are local. Baseline and verification reports are in tests/quality-*.json. Final live route/browser checks and deployment receipts will follow; no all-site pass is claimed yet.

## Quality repair release — 2026-12-02

Local repairs cover export fallback, lazy HD, scene IDs, erase/restore, mobile toolbar overlap, image memory budgets, metadata, route normalization and caching. Official JSZip3.10.2 passes ZIP roundtrip; browser erase/restore and desktop/mobile prepared PNG previews passed. 16 contract tests passed. Full1912-page static audit and live route checks are repeated during publication. Publication not yet verified. This is not every-widget/browser parity: accounts, billing, email, native plugins and hosted removal remain unavailable; archive pages are noindex. Network HEAD timings are not Core Web Vitals. OS download persistence and physical-device coverage are not claimed.

Implementation pushed: b4e1850f698ee545dd855159e2f19350b682c7e4. Final static checks:1912 HTML,0 missing local targets/titles,0 audited metadata issues;16 contracts passed. Cloudflare build and anonymous route verification pending.

## Latest verified public release — 2026-12-02

Live: https://pluckbg.pages.dev/ . Implementation b4e1850f698ee545dd855159e2f19350b682c7e4; Cloudflare Pages and Worker builds succeeded.

- All1911 anonymous public page routes returned HTTP200;0 failures.
- All1912 HTML files passed the static local-target/title audit and audited metadata checks.
-16 automated contracts passed;0 failed. Browser erase/restore and desktop/mobile prepared PNG previews passed.
- Eight public files exactly matched release bytes; gzip and long-lived asset caching verified. Main application transfers944576 gzip bytes versus3145121 decoded bytes; first-load model downloads remain substantial.
- Public service-status button confirmed API reachable, generation enabled and hosted removal disabled. No billable inference was invoked by that widget.

Evidence: AUDIT_REPORT.md and tests/quality-release.json, deployment-quality.json, quality-audit.json, static-audit.json, public-routes.json. Earlier pending publication entries above are historical and superseded by these results.

This does not certify every widget/browser, Core Web Vitals, physical devices or OS download persistence. Reference account/billing/email/native/private services remain unavailable, seven source-unavailable pages remain explicit, localization is incomplete and captured archive content is noindex. Current operational destination is Cloudflare; the older Sites URL was not republished in this audit.

## Current verified state — 2026-12-03

Public Cloudflare site: https://pluckbg.pages.dev/ . Current implementation8baa7813f9d84a8d21aa41a19e3265cd23ada83d, tree09a90af708884dbc042c15366a50027f56850455. Pages and Worker builds succeeded; eight public release files match local bytes. Gzip, cache headers, API health and Pages-origin CORS/preflight passed again.

Final phone fix verified on a fresh390px viewport: notice automatically hidden, Download menu opens without dismissing anything, scrollWidth390. Opaque sample completed local AI; Max PNG decoded960x1440/1688108bytes with subject retained and no console errors/warnings. Public desktop AI/Max PNG1152x1440/699697bytes also passed. Persistent Save PNG links were present; OS file persistence remains unverified. Temporary viewport was reset.

Audit totals remain1912 static HTML with0 audited metadata issues/missing local targets/titles,1911/1911 anonymous public routes returning200, and16 contracts passing. The final follow-up changed only the phone CSS selector and cache query versions; route paths and core JS stayed unchanged, so the full route/contract suites were not unnecessarily repeated. Fresh public byte/API and phone workflow checks were repeated.

Known limits remain: first use downloads the external AI model; no Core Web Vitals or physical-device/browser-matrix certification; reference accounts/billing/email/native/private integrations unavailable; paid hosted removal disabled; source-unavailable pages/localization gaps remain explicit. Older Sites hosting was not updated in this Cloudflare audit. Earlier in-progress sections are historical. Final audit records are synchronized to GitHub after this verified implementation.

## Cross-browser and performance phase in progress — 2026-12-03

Owner confirmed free/account-free operation. QA now prepares six browser/viewport projects, PNG file/pixel checks, brush roundtrips, core-page checks and public Lighthouse audits. Results are pending execution. Real-user Core Web Vitals is separate from lab testing; no field pass is claimed. Remaining service links will be clarified within this free-site scope.

### Optimized release awaiting verification — 2026-12-03

Baseline CI found three phone download failures caused by the cookie overlay, and poor mobile Lighthouse LCP (home15.43s/upload8.78s/studio11.30s medians). These are recorded failures, not passed performance checks. Repairs now include on-intent editor loading, optimized local media/font, cookie positioning/privacy metadata, accessibility fixes, lightweight-editor input/memory/lifecycle/save controls and clear free/account-free service availability. Local handoff/phone export,16 contracts and1912-page static metadata/link checks passed. The next CI run tests six engine/viewport projects plus one actual opaque inference per engine and repeats18 public Lighthouse audits with explicit budgets. No production field-CWV pass is claimed; PSI API was quota-limited.

### Optimized measurements and startup follow-up — 2026-12-03

Implementation6ef100f is live with successful Pages/Worker builds.18 Lighthouse lab audits passed LCP/CLS/TBT budgets; all6 route/profile median performance scores100. Mobile median LCP:home1.686s,upload0.923s,studio1.301s.13 public files match;1911 routes returned200 after retrying12 network errors. PSI real-user sections:No Data on mobile/desktop, so no field-CWV pass. Browser run55 passed,4 failed,7 intentional scope skips. Trace artifacts identified a deferred startup race affecting Firefox and WebKit phone; loader ordering/DOM-isolation fix prepared and awaits rerun. Actual opaque inference/export already passed Chromium and WebKit desktop.

### Browser matrix passed; accessibility follow-up pending — 2026-12-03

Cloudflare implementation1099c942 is live. CI47149478815 browser job passed59 tests,0 failures,7 intentional skips across Chromium/Firefox/WebKit desktop and390px viewports. All three engines completed actual opaque JPEG inference and saved decoded transparent PNG files.13 public runtime files match; API health/CORS and public sample/free-service widgets passed. Full optimized Lighthouse reports identified logo contrast/name and studio availability contrast findings; exact fixes prepared for a final follow-up. Field real-user data remains unavailable, with no field-CWV certification.

## Widget and all-route mobile phase in progress — 2026-12-03

Inventoried all1912 static pages including dynamic Vue modules. Reproduced broken help search, wrong API CTA routing,320px API overflow and private template upload dependency. Repairs are prepared; expanded browser-family and every-route320/390/768px checks plus actual template exports are pending. Previous release evidence remains historical; no exhaustive widget pass is claimed.

### Widget fixes prepared for CI — 2026-12-03

62 static/dynamic widget families inventoried. Search, routing, table overflow, attachment/drop handling, local template processing/full exports/presets, feedback availability, locale fallback and active-editor cookie obstruction repaired. CUA template subject rendering passed; actual saved exports and full every-route mobile measurements await the new CI run. Source/archive/inventory freeze and publication follow. No exhaustive pass is claimed before results.
