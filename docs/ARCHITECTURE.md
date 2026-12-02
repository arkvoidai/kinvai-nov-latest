# Kinvai — Architecture Map

> Single source of truth for Kinvai (`kinvai.arkvoid.com`, Arkvoid Inc.).
> Stack: React 19, Vite 8, TypeScript (strict), Tailwind CSS v4, `motion`, `react-router-dom` 7, Express 4, Supabase (Postgres, Auth, Storage), PayPal & Razorpay (USD), Gemini (cover images), Vitest + Supertest.

## 1. Entrypoints & Runtime Topology

- `server.ts` — Production & development Node entrypoint. Validates env via `assertServerConfig()`, prints boolean startup configuration table via `logStartupConfigTable()`, boots `createApp()` on `PORT` (`3000`), and handles `SIGTERM`/`SIGINT` graceful shutdown.
- `server/app.ts` — Exports `createApp(options?)` (kept exportable for Cloud Run, Vercel, and Supertest). Mounts request IDs, security headers, closed CORS on `/api`, raw-body webhooks before JSON parsers, API rate limiting, API routers, health/SEO routes, Vite dev middleware (dev) or static `/dist` with runtime `window.__KINVAI__` + SEO injection (prod), and a stackless central error handler.
- `src/main.tsx` — Client entrypoint importing self-hosted `@fontsource-variable/geist` and `@fontsource-variable/geist-mono`, `src/index.css`, and mounting `<App />`.
- `src/App.tsx` — Root provider tree (`ThemeProvider` -> `LanguageProvider` -> `MotionProvider` -> `ToastProvider` -> `AuthProvider` -> `CartProvider` -> `AppRouter`).

## 2. Client Routes (`src/app/router.tsx`)

All routes render inside `<Shell />`:

| Route | Component | Indexed | Purpose |
| --- | --- | --- | --- |
| `/` | `HomePage` | Yes | Storefront landing page |
| `/shop` | `ShopPage` | Yes | Filterable tools catalogue |
| `/collections` | `CollectionsPage` | Yes | Collections index |
| `/collections/:slug` | `CollectionDetailPage` | Yes | Collection detail (`money`, `play`, `ai`, plus legacy slugs) |
| `/products/:slug` | `ProductDetailPage` | Yes | Tool / product detail page |
| `/pass` | `PassPage` | Yes | Kinvai Pass ($39/year) overview |
| `/search` | `SearchPage` | Yes | Full-page search results |
| `/saved` | `SavedPage` | No (`noindex`) | Guest/account wishlist |
| `/cart-redirect` | `CartRedirectPage` | No (`noindex`) | Legacy cart URL redirect |
| `/checkout` | `CheckoutPage` | No (`noindex`) | Protected USD checkout (Razorpay + PayPal) |
| `/checkout/success` | `CheckoutSuccessPage` | No (`noindex`) | Post-payment confirmation |
| `/checkout/cancelled` | `CheckoutCancelledPage` | No (`noindex`) | Cancelled checkout recovery |
| `/account` | `AccountPage` | No (`noindex`) | Protected Library, Saved, Orders, Profile tabs |
| `/auth/callback` | `AuthCallbackPage` | No (`noindex`) | Supabase PKCE OAuth callback |
| `/about` | `AboutPage` | Yes | Arkvoid Inc. / Kinvai story |
| `/how-it-works` | `HowItWorksPage` | Yes | Private tool & licence overview |
| `/support` | `SupportPage` | Yes | Support & contact (`heyarkvoid@gmail.com`) |
| `/licence` | `LicencePage` | Yes | Personal licence terms |
| `/legal/privacy` | `PrivacyPage` | Yes | Privacy policy |
| `/legal/terms` | `TermsPage` | Yes | Terms of service |
| `/legal/refunds` | `RefundsPage` | Yes | Refund policy |
| `/admin/*` | `AdminShellPage` | No (`noindex`) | Private owner dashboard shell |
| `/design` | `DesignPage` | No (`noindex`) | Living Kinvai Precision design spec |
| `*` | `NotFoundPage` | No (`noindex`) | Designed 404 recovery page |

## 3. Server Routes (`server/routes/*`)

| Method & Path | Module | Rate Limit / Body Limit | Auth |
| --- | --- | --- | --- |
| `GET /healthz` | `health.ts` | Open | Public |
| `GET /api/status` | `health.ts` | Global `/api` (120/min) | Public (booleans & counts only) |
| `GET /robots.txt` | `seo.ts` | Open | Public |
| `GET /sitemap.xml` | `seo.ts` | Open | Public |
| `GET /api/auth/status` | `auth.ts` | Global `/api` | Public |
| `GET /api/auth/google/url` | `auth.ts` | Global `/api` | Public |
| `GET /api/auth/google/callback` | `auth.ts` | Global `/api` | OAuth state verified |
| `GET /api/auth/session` | `auth.ts` | Global `/api` | Signed cookie / Bearer |
| `POST /api/auth/logout` | `auth.ts` | 20/min, `16kb` JSON | Same-origin / XHR check |
| `POST /api/payments/quote` | `payments.ts` | 30/min, `64kb` JSON | Public (server prices only) |
| `POST /api/payments/razorpay/create-order` | `payments.ts` | 15/min, `64kb` JSON | Server-computed USD total |
| `POST /api/payments/razorpay/verify` | `payments.ts` | 20/min, `64kb` JSON | HMAC-SHA256 verification |
| `POST /api/payments/paypal/create-order` | `payments.ts` | 15/min, `64kb` JSON | Server-computed USD total |
| `POST /api/payments/paypal/capture` | `payments.ts` | 20/min, `64kb` JSON | PayPal v2 API capture |
| `POST /api/webhooks/razorpay` | `webhooks.ts` | 60/min, `1mb` raw body | Stubbed (501) for Prompt 6 |
| `POST /api/webhooks/paypal` | `webhooks.ts` | 60/min, `1mb` raw body | Stubbed (501) for Prompt 6 |
| `GET /api/download/:productId` | `downloads.ts` | Global `/api` | Supabase Bearer JWT + active entitlement |
| `POST /api/admin/image/generate` | `adminImage.ts` | 20/min IP + 6/min admin, `10mb` JSON | `requireAdmin` (404 stealth) |
| `POST /api/newsletter` | `forms.ts` | 5/min, `32kb` JSON | Honeypot + Zod |
| `POST /api/contact` | `forms.ts` | 5/min, `32kb` JSON | Stubbed (501) |

## 4. Client Providers (`src/lib/*`)

- `ThemeProvider` (`src/lib/theme/ThemeProvider.tsx`) — Light-only theme (`#F5F5F3` canvas), updates `<meta name="theme-color">`.
- `LanguageProvider` (`src/lib/i18n/LanguageProvider.tsx`) — Locale state (`en`, `de`, `hi`, `fr`, `es`, `ja`), currently English Kinvai Precision copy with graceful English fallback until Prompt 5 localization.
- `MotionProvider` (`src/lib/motion/index.tsx`) — Wraps `motion` `<MotionConfig reducedMotion="user">` and exposes shared compositor-only primitives.
- `ToastProvider` (`src/components/primitives/Toast.tsx`) — Accessible toast queue with optional Undo action.
- `AuthProvider` (`src/lib/auth/AuthProvider.tsx`) — Supabase PKCE session management (`persistSession: true`, `autoRefreshToken: true`), defensive `profiles` query, and unified `isProfileAdmin()` (`is_admin === true || role === 'admin'`).
- `CartProvider` (`src/lib/cart/CartProvider.tsx`) — Backed by `cartStore` (`kinvai.cart.v2`, `useSyncExternalStore`), `wishlistStore` (`kinvai.wishlist.v2`), owned-entitlement checks, `CartSheet` state, `CommandSearch` state, `SignInSheet` state, and compositor cart-flight overlay.

## 5. Data Layer (`src/lib/data/*`, `src/lib/catalog/*`)

- `src/lib/data/repository.ts` — Queries Supabase (`collections`, `products`, `product_media`, `product_relations`, `product_rating_stats`, `reviews`, `entitlements`, `orders`, `order_items`, `product_files`, `site_settings`, `search_products` RPC) using named columns only, falling back to local seed data (`isPreviewData: true`) when Supabase is unconfigured or empty and `allowSeedFallback` is true.
- `src/lib/data/types.ts` — Zod schemas for all domain models.
- `src/lib/data/format.ts` — `formatUsd` / `formatPrice` whole-dollar formatting (`$12`, no `.00`), byte & date helpers.
- `src/lib/catalog/toolsSpec.ts` — Canonical Kinvai Precision catalogue metadata for the 12 tools, 3 collections (`money`, `play`, `ai`), bundles, and Kinvai Pass ($39/yr).
- `/supabase/probe.sql` — Read-only schema introspection queries run manually by the owner to confirm live Supabase tables, functions, RLS policies, buckets, and product counts.

## 6. Media Pipeline (`src/lib/media/*`, `server/services/gemini.ts`)

- `src/lib/media/imagePipeline.ts` — Client-side `<canvas>` WebP encoder generating `480.webp`, `960.webp`, and `1600.webp` at quality `0.82` without upscaling.
- Public bucket `product-media` stores objects under `products/{productId}/{mediaId}/{width}.webp`.
- Private bucket `product-files` stores downloadable binaries served exclusively through `GET /api/download/:productId` via 120-second signed URLs after entitlement verification.
- `server/services/gemini.ts` — Server-side `@google/genai` image generation behind `requireAdmin`.

## 7. Environment Variables (`.env.example`)

| Variable | Scope | Required in Prod | Purpose |
| --- | --- | --- | --- |
| `SUPABASE_URL` | Server + Public | Yes | Supabase project URL |
| `SUPABASE_ANON_KEY` | Server + Public | Recommended | Browser anon/publishable key (`SUPABASE_PUBLISHABLE_KEY` accepted as fallback) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only | Yes | Privileged server DB/Storage/Auth calls |
| `SITE_URL` | Server + Public | Yes | Canonical public URL (`https://kinvai.arkvoid.com`) |
| `GEMINI_API_KEY` | Server-only | Optional | Admin cover image generation |
| `GEMINI_IMAGE_MODEL` | Server-only | Optional | Default `gemini-3.1-flash-image` |
| `RAZORPAY_KEY_ID` | Server-only | Optional | Razorpay USD order creation |
| `RAZORPAY_KEY_SECRET` | Server-only | Optional | Razorpay order & signature verification |
| `RAZORPAY_WEBHOOK_SECRET` | Server-only | Optional | Razorpay webhook HMAC verification |
| `PAYPAL_CLIENT_ID` | Server-only | Optional | PayPal v2 REST client ID |
| `PAYPAL_CLIENT_SECRET` | Server-only | Optional | PayPal v2 REST client secret |
| `PAYPAL_ENV` | Server-only | Optional | `sandbox` (default) or `live` |
| `PAYPAL_WEBHOOK_ID` | Server-only | Optional | PayPal webhook signature verification |
| `RESEND_API_KEY` | Server-only | Optional | Transactional email API key |
| `EMAIL_FROM` | Server-only | Optional | Verified sender address |
