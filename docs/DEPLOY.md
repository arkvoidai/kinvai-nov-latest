# Kinvai — Production Deployment Guide

Domain: `kinvai.arkvoid.com` (Arkvoid Inc.)
Server entrypoint: `server.ts` exporting `createApp()` from `server/app.ts` (Express 4, Node 20+).

---

## Option A (Recommended): Google Cloud Run + Firebase Hosting Rewrites

Running the Express server on **Google Cloud Run** behind **Firebase Hosting** keeps raw-body webhooks, long-running Gemini image calls, and runtime HTML injection working without serverless body-parsing quirks, while Firebase Hosting provides a global CDN and automatic TLS for `kinvai.arkvoid.com`.

### 1. Build & Deploy Container to Cloud Run

1. Ensure `npm run build` outputs `/dist` and `npm run start` runs `node server.ts` (or compiled server bundle via `tsx`).
2. Deploy from source or Dockerfile to Cloud Run (example region `us-central1` or `asia-south1`):
   ```bash
   gcloud run deploy kinvai-web \
     --source . \
     --region us-central1 \
     --allow-unauthenticated \
     --port 3000 \
     --set-env-vars "NODE_ENV=production,SITE_URL=https://kinvai.arkvoid.com,PAYPAL_ENV=live"
   ```
3. Store secrets (`SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `PAYPAL_CLIENT_SECRET`, `RESEND_API_KEY`) in **Google Secret Manager** and mount them into Cloud Run via `--set-secrets` (never commit secrets).

### 2. Configure Firebase Hosting Rewrites (`firebase.json`)

Per official Firebase Hosting + Cloud Run docs, rewrite all requests to the Cloud Run service while letting Firebase CDN serve static files from `dist/`:

```json
{
  "hosting": {
    "public": "dist",
    "ignore": ["firebase.json", "**/.*", "**/node_modules/**"],
    "rewrites": [
      {
        "source": "**",
        "run": {
          "serviceId": "kinvai-web",
          "region": "us-central1"
        }
      }
    ]
  }
}
```

Deploy hosting:
```bash
firebase deploy --only hosting
```

### 3. DNS Records for `kinvai.arkvoid.com` (Firebase Hosting)

In Firebase Console -> **Hosting** -> **Add custom domain** -> enter `kinvai.arkvoid.com`:

| Type | Host / Name | Value | Purpose |
| --- | --- | --- | --- |
| `TXT` | `kinvai` (or `kinvai.arkvoid.com`) | `hosting-site=<your-firebase-site-id>` (exact token shown in Firebase Console) | Domain ownership verification |
| `A` | `kinvai` | Firebase-assigned IPv4 address(es) (typically two `A` records provided by Firebase Console) | Route apex/subdomain traffic to Firebase CDN |
| `AAAA` | `kinvai` | Firebase-assigned IPv6 address(es) (if shown in Firebase Console) | IPv6 routing |

After propagation, Firebase automatically provisions and renews the TLS certificate.

---

## Option B (Alternative): Vercel (Express `/api` + Web-Standard Raw-Body Webhook Functions)

Per Vercel's official Express and Fluid Compute documentation, Express apps run on Vercel, **except** payment webhook routes that require the exact untouched raw request body should use Vercel Web Standard Functions (`export async function POST(request: Request)` reading `await request.text()`), avoiding any upstream JSON pre-parsing.

### 1. Express App Entrypoint

- Export the Express app instance (from `createApp()`) as default export in `api/index.ts` or root `server` entrypoint per Vercel's Express framework preset, and serve Vite static build output from `dist/`.
- Configure `vercel.json` to route `/api/webhooks/*` to dedicated Web Standard Functions before the catch-all Express rewrite:
  - `api/webhooks/razorpay.ts` -> `export async function POST(request: Request)` reading `const rawBody = await request.text()` and verifying `X-Razorpay-Signature` with `RAZORPAY_WEBHOOK_SECRET`.
  - `api/webhooks/paypal.ts` -> `export async function POST(request: Request)` reading `const rawBody = await request.text()` and verifying via PayPal's `verify-webhook-signature` API with `PAYPAL_WEBHOOK_ID`.

### 2. DNS Records for `kinvai.arkvoid.com` (Vercel)

In Vercel Dashboard -> **Project Settings** -> **Domains** -> add `kinvai.arkvoid.com`:

| Type | Host / Name | Value | Purpose |
| --- | --- | --- | --- |
| `CNAME` | `kinvai` | `cname.vercel-dns.com.` (or project-specific CNAME shown in Vercel) | Route subdomain to Vercel Edge |
| `TXT` | `_vercel` | `vc-domain-verify=...` (only if prompted by Vercel) | Domain ownership verification |

---

## Required Production Environment Variables

The server refuses to boot in `NODE_ENV=production` unless the first three are set:

1. `SUPABASE_URL` *(required in prod)*
2. `SUPABASE_SERVICE_ROLE_KEY` *(required in prod, server-only)*
3. `SITE_URL` *(required in prod, e.g. `https://kinvai.arkvoid.com`)*
4. `SUPABASE_ANON_KEY` *(browser auth & RLS queries)*
5. `GEMINI_API_KEY`, `GEMINI_IMAGE_MODEL` *(admin cover generator)*
6. `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET` *(USD payments)*
7. `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_ENV`, `PAYPAL_WEBHOOK_ID` *(USD payments)*
8. `RESEND_API_KEY`, `EMAIL_FROM` *(transactional receipts & updates)*

---

## Post-Deploy Verification Checklist

- [ ] `GET https://kinvai.arkvoid.com/healthz` returns HTTP `200` with `{ "status": "ok" }`.
- [ ] `GET https://kinvai.arkvoid.com/api/status` returns `supabaseReachable: true` and expected `publishedProductCount`.
- [ ] `GET https://kinvai.arkvoid.com/robots.txt` and `/sitemap.xml` return `200` with `https://kinvai.arkvoid.com` URLs.
- [ ] Response headers include `Strict-Transport-Security`, `Content-Security-Policy-Report-Only`, `Referrer-Policy`, `X-Content-Type-Options`, and `Permissions-Policy`.
- [ ] Supabase Auth -> URL Configuration includes `https://kinvai.arkvoid.com/auth/callback`.

## Unverified Steps (Must Be Executed By Hand)

- Live Cloud Run build/deploy (`gcloud run deploy`) and Firebase Hosting rewrite deploy (`firebase deploy`) — not run from this sandbox.
- DNS record propagation and TLS certificate issuance for `kinvai.arkvoid.com` — requires access to Arkvoid Inc.'s DNS registrar.
- Live Vercel Web-Standard webhook function deployment (if choosing Option B) — not tested on Vercel infrastructure.
- Production Secret Manager bindings and live PayPal/Razorpay webhook endpoint registration.
