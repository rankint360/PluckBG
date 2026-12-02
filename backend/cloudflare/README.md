# Cloudflare backend

This is an independent API, not the remove.bg API. It requires no ChatGPT sign-in. The existing frontend remains on Sites; this Worker can run on your Cloudflare account.

`GET /health` reports actual configured capabilities. `POST /v1/background` accepts JSON `{ "prompt": "An empty forest background" }` and returns JPEG. `POST /v1/remove-background` accepts raw PNG/JPEG bytes (maximum 10 MB) and returns the provider cutout. Images are not stored by this Worker.

Deploy from this directory with a current Wrangler CLI:

```sh
npx --yes wrangler@4.169.0 login
npx --yes wrangler@4.169.0 deploy --no-bundle
```

The committed configuration leaves hosted inference disabled. After reviewing your Cloudflare plan and AI budget, enable `ENABLE_HOSTED_INFERENCE` in the Cloudflare dashboard and redeploy. Bria removal additionally needs `ENABLE_PAID_REMOVAL=true`; it incurs provider charges. The browser IMG.LY engine remains available independently. No paid operation was run while preparing this backend.

A Durable Object enforces a global default of 20 inference requests per UTC day and 3 per IP per minute; lower the settings for initial validation. Requests reserve quota before calling AI; failed provider requests also consume this application quota. This cap does not replace Cloudflare account billing limits. Only the existing public Site origin is allowed by browser CORS. Server clients without an Origin header can use the public API within the same quota.

Configure the frontend only after deployment and a real inference check. This backend has mocked contract tests; actual provider inference and deployment remain unverified until a Cloudflare account is connected. Account creation, payments, email delivery, and native plugins are separate integrations and are not supplied by this Worker.

Provider contracts checked November 28, 2026:

- [Cloudflare FLUX.1 schnell](https://developers.cloudflare.com/workers-ai/models/flux-1-schnell/)
- [Cloudflare Bria background removal](https://developers.cloudflare.com/ai/models/bria/remove-background/)

Cloudflare packaging dry runs were blocked by Windows ancestor-directory access errors in the CLI bundler, including with `--no-bundle`. Unit/contract tests passed; the Cloudflare build and live deployment are not verified in this environment.


## Owner deployment, December 2

The owner deployed the Worker at https://pluckbg-api.rankintelligence.workers.dev and enabled scene generation. Committed vars now preserve generation=true and both Pages/Sites origins; paid hosted removal stays false. This supersedes the initial disabled deployment instructions above. Frontend Magic scene templates use this endpoint and send only scene descriptions. Cloudflare Git deployments run from backend/cloudflare. Review usage settings in wrangler.jsonc before changing the shared quota.
