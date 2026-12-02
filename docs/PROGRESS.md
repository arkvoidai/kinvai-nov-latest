# Kinvai — Progress Log

## Prompt 1 of 8 — Foundation, Design System, Shell

### Phase 1: Audit, Clean, Harden
- Created `/docs/ARCHITECTURE.md`, `/docs/DEPLOY.md`, `/docs/PROGRESS.md`, and appended Phase 1 hardening & DB assumptions to `/docs/DECISIONS.md`.
- Created `/supabase/probe.sql` with the 5 read-only schema/function/policy/bucket/product-count introspection queries.
- Deleted 12 proven-unused legacy `src/components/home/*` files, `server/routes/media.ts`, and all 11 unreferenced files in `public/assets/aistudio/`.
- Added `"check": "tsc --noEmit && vitest run"` to `package.json`.
- Unified `.env.example` to the 15 canonical env names; refactored `server/lib/config.ts` with Zod validation, boolean startup table, and production fail-fast without `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, or `SITE_URL`.
- Unified defensive admin checking (`server/lib/adminAuth.ts` + `src/lib/auth/authHelpers.ts`) accepting `profiles.is_admin = true` or `profiles.role = 'admin'`.
- Extended `/healthz` and added `GET /api/status`.
- Hardened Express (`server/lib/security.ts`, `server/app.ts`, `server.ts`, all POST routes) with request IDs, `Content-Security-Policy-Report-Only`, production HSTS, closed CORS, per-route body limits, rate limiters on every POST route, stackless central error handler, and graceful `SIGTERM`/`SIGINT` shutdown.
- Added `server/app.test.ts` (`supertest` + config validation + admin helper tests).

### Phase 2: Design System ("Kinvai Precision")
- Created `/docs/DESIGN.md` and `/docs/COLOR.md` with computed WCAG 2.1 AA contrast ratios (>= 4.5:1) for all core tokens and all 12 `[data-product]` scopes (`subscription-autopsy` `--p-ink` tuned to `#C13C1C`, `net-worth-atlas` `--p-ink` tuned to `#157F3C`).
- Added canonical tool & collection catalog spec in `src/lib/catalog/toolsSpec.ts` (3 collections: `money`, `play`, `ai`; 12 tools $9–$19; bundles $29–$34; Kinvai Pass $39/yr).
- Updated `src/styles/tokens.css`, `src/index.css`, `src/main.tsx`, and `index.html` to self-host `@fontsource-variable/geist` and `@fontsource-variable/geist-mono` (zero Google Fonts links), light-only `#F5F5F3` canvas, radii `10/14/20/28/pill`, frosted bar & pop shadows, 12 `[data-product]` scopes, `scroll-padding-top: calc(var(--header-h) + 16px)`, and CSS scroll-driven view animations with reduced-motion guards.
- Added `formatUsd` whole-dollar formatter (`$12`, no `.00`) in `src/lib/data/format.ts` and updated English copy in `src/lib/i18n/LanguageProvider.tsx` to Kinvai Precision voice.
- Refactored core primitives (`Button`, `Logo`, `Tile`, `Chip`, `TagPill`, `PriceTag`) and added 8 new primitives (`SpotlightCard`, `ChevronLink`, `StatusChip`, `KbdHint`, `SectionHeader`, `ProductColourScope`, `GridBackdrop`, `AppIcon`).
- Rebuilt `/design` into modular sections (`DesignPage`, `DesignTokensSection`, `DesignTypeAndContrastSection`, `DesignComponentsSection`, `DesignMotionLab` with live reduced-motion preview toggle).
- Expanded `src/lib/data/repository.test.ts` with `formatUsd` and WCAG AA contrast checks across all 12 tool colour scopes.

### Phase 3: Shell
- Rebuilt `Header.tsx` (desktop 56px frosted bar hiding via `transform` on scroll down, `Tools / Money / Play / AI / Pass / How it works`, 80ms/120ms hover-intent `CollectionNavMenu`, 200px Search `⌘K`, Saved, Bag, Account; mobile 52px bar; language switcher moved out of Header).
- Added `MobileBottomBar.tsx` floating dark pill (`bg-ink`, `rounded-[32px]`, 5 tabs, sliding indicator, safe-area inset, hidden on scroll down and omitted on `/products/:slug`).
- Rebuilt `CommandSearch.tsx` + `CommandSearchResults.tsx` (`⌘K` / `/`, 640px modal / full-height phone sheet, `Tools / Collections / Pages / Actions`, fuzzy scoring + `search_products` RPC when Supabase is configured, arrow/Enter/Esc navigation, recent searches, 4 tool suggestions, `aria-live="polite"` count).
- Rebuilt `CartSheet.tsx` (440px drawer / phone sheet, `AppIcon` 56px, remove + Undo toast, `"1 licence. Yours for life."`, Kinvai Pass upsell when bag > $39, bundle completion savings hint, owned items blocked).
- Rebuilt `Footer.tsx` (canvas ground, newsletter Join form wired to `POST /api/newsletter`, 4 link columns, 3 promises, legal/contact + language selector row, oversized cropped `kinvai.` wordmark).
- Added Language selector to `ProfileTab.tsx` (Account), created `/pass` (`PassPage.tsx`), registered `/pass` in `router.tsx` and `sitemap.xml`, added precision collection/tool slug seed fallbacks in `repository.ts`, updated `Shell.tsx`, `ErrorBoundary.tsx`, and `NotFoundPage.tsx`, and deleted unused `CollectionsMegaPanel.tsx` and `CategoryPillRow.tsx`.
- Fixed `server.ts` dev bind port (`3000` in dev vs `PORT` in production) and verified live HTTP responses (`/healthz`, `/api/status`, `/robots.txt`, `/sitemap.xml`, CSP-Report-Only & security headers).
- Added `src/lib/search/searchHelpers.test.ts`; full `npm run check` passed (13 test files, 82 tests, 0 TypeScript errors).
