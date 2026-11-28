# PluckBG

Independent remove.bg-style website snapshot and browser-side background-removal integration.

- **Public website:** https://background-studio-jv.mah-malik-0485.chatgpt.site/
- **Implementation coverage:** https://background-studio-jv.mah-malik-0485.chatgpt.site/replica-coverage
- **Current status:** [STATUS.md](STATUS.md)
- **Record Register:** [RECORD_REGISTER.md](RECORD_REGISTER.md)
- **File inventory:** [FILE_REGISTER.json](FILE_REGISTER.json)

The project reports **1,891 captured source routes, including selected localized URLs**. It is not a verified 100% recreation of remove.bg, and it is not affiliated with remove.bg or Canva. The original public presentation and editor interface are retained where captured; private-service operations are guarded or replaced with independent browser behavior.

## Run locally

From the repository root, with Python 3 available:

```sh
python -m http.server 4173 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:4173/ in a modern browser. HTTP localhost is used instead of opening the HTML directly because workers, modules, requests, and asset paths need an HTTP origin. Stop the server with Ctrl+C.

This is a static payload; no npm install or build is required for preview. Internet access is needed for the pinned IMG.LY library/model download and externally referenced media. The original captured content's performance or service claims are not promises about this independent implementation.

## Project layout

| Path | Contents |
| --- | --- |
| `dist/index.html` and route directories | Captured source pages |
| `dist/_reference/` | Captured presentation assets and adapted reference client bundle |
| `dist/replica.js`, `dist/replica.css` | Independent interface adapters and disclosures |
| `dist/engine.js` | Browser-side editor layer integration |
| `dist/ai-worker.js` | Worker using `@imgly/background-removal@1.7.0` |
| `dist/studio/` | Earlier standalone editor retained as fallback |
| `dist/background-catalog.json` | Captured photo-background catalog |
| `dist/magic-templates.json` | Reference template metadata; not a scene-generation backend |
| `dist/coverage.json` | Capture results and known gaps |
| `.openai/hosting.json` | Existing Sites deployment identity/configuration |

## Checks

```sh
node --check dist/replica.js
node --check dist/engine.js
node --check dist/ai-worker.js
node --check dist/studio/app.js
node --check dist/_reference/vite/assets/application-796ee0a1.js
```

These check syntax only. See `STATUS.md` for the narrower browser checks that actually ran. In particular, original-editor rendering/export was verified using an already-transparent input; the revised worker pipeline still requires a complete inference test.

## Dependencies and attribution

The independent engine integration uses [IMG.LY background-removal-js](https://github.com/imgly/background-removal-js), whose repository identifies its license as AGPL-3.0. Captured reference code, branding, imagery, and third-party assets retain their respective owners' notices and terms. This repository does not apply a blanket replacement license to those materials.

No remove.bg account, payment, hosted API, email/support, native-app, or AI scene-generation backend is provisioned by this repository. Account routes do not collect reference-service credentials. Read the coverage page and status before treating a visible reference widget as a connected service.

## Updating records

Follow [AGENTS.md](AGENTS.md). Append each meaningful change, failure, validation, and publication outcome to the Record Register. Keep status current and regenerate the SHA-256 inventory after changing files. Do not put credentials, temporary browser data, or unrelated workspace files in Git.

```sh
python tools/update_file_register.py
```

The inventory excludes its own JSON file to avoid a self-referential hash. `.gitattributes` preserves file bytes instead of normalizing line endings. The original Sites source commit IDs are documented in the Record Register; the authenticated-connector import into GitHub has a separate commit history.

The November 28 repair release and its open findings are recorded in STATUS.md. Cloudflare backend source is in [backend/cloudflare](backend/cloudflare/README.md); it is not deployed or connected to the frontend yet. Run `node --test tests/worker-jobs.test.cjs tests/cloudflare-api.test.mjs` for the mocked lifecycle/API tests, and `python tools/audit_site.py` for the static audit.
