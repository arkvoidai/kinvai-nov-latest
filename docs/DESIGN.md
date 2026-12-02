# Kinvai — Design Law ("Kinvai Precision")

> Owner: Arkvoid Inc. (`kinvai.arkvoid.com`) · Founder: Manish Talukdar
> Aesthetic reference: Apple hardware restraint meets Linear precision engineering.
> Theme: **Light only.** No dark mode, no serif italics, no sci-fi glow, no wellness beige.

---

## 1. Colour System

| Token | Hex / Value | Role |
| --- | --- | --- |
| `--canvas` | `#F5F5F3` | Primary page canvas |
| `--surface` | `#FFFFFF` | Cards, drawers, modals, inputs |
| `--surface-2` | `#FAFAF8` | Subtle secondary surface & footer watermark |
| `--sunken` | `#EDEDEA` | Recessed controls, badges, code chips |
| `--hairline` | `#E4E3DF` | 1px dividers, card borders, sticky bar rule |
| `--hairline-strong` | `#D3D2CD` | Hover & active border contrast |
| `--ink` | `#1D1D1F` | Primary text, primary buttons, floating mobile pill |
| `--ink-2` | `#5F5E5A` | Secondary text, labels, metadata (AA 5.95:1 on canvas) |
| `--ink-3` | `#8E8C87` | Placeholders, decorative hints only (never body text) |
| `--accent` | `#FF5B1F` | Brand mark dot, progress hairline, focus ring (non-text) |
| `--accent-deep` | `#C93A0A` | Accent text & inline links (AA 4.70:1 on canvas, 5.13:1 on white) |
| `--success` | `#1B7A4B` | Paid, verified, active states |
| `--warning` | `#9A6200` | Pending, caution states |
| `--error` | `#C0262D` | Validation & failure states |

### Frosted Surfaces & Elevation

- Sticky frosted bars: `background: rgba(245, 245, 243, 0.72); backdrop-filter: saturate(180%) blur(20px);`
- `--shadow-1`: `0 1px 2px rgba(29, 29, 31, 0.04), 0 4px 14px rgba(29, 29, 31, 0.04)`
- `--shadow-pop`: `0 16px 40px rgba(29, 29, 31, 0.12), 0 2px 8px rgba(29, 29, 31, 0.06)`

### 12 Product Colour Scopes (`[data-product="<slug>"]`)

Each tool owns three scoped CSS variables: `--p` (icon fill / accent), `--p-soft` (surface tint), and `--p-ink` (AA >= 4.5:1 text colour on white, canvas, and `--p-soft`). See `/docs/COLOR.md` for full computed contrast proof.

---

## 2. Typography

Self-hosted variable fonts via `@fontsource-variable/geist` and `@fontsource-variable/geist-mono`. Zero Google Fonts network requests.

| Scale | Font | Size | Weight | Line Height | Tracking |
| --- | --- | --- | --- | --- | --- |
| Display | Geist Variable | `clamp(2.5rem, 1.5rem + 4.2vw, 4.75rem)` | 650 (clause contrast 400 + 650) | `1.02` | `-0.035em` |
| H1 | Geist Variable | `clamp(2rem, 1.4rem + 2.4vw, 3.25rem)` | 650 | `1.06` | `-0.03em` |
| H2 | Geist Variable | `clamp(1.625rem, 1.25rem + 1.5vw, 2.375rem)` | 600 | `1.12` | `-0.025em` |
| H3 | Geist Variable | `clamp(1.1875rem, 1.05rem + 0.5vw, 1.4375rem)` | 600 | `1.24` | `-0.015em` |
| Body | Geist Variable | `1rem` (`16px`) | 400 | `1.55` | `-0.005em` |
| Small | Geist Variable | `0.875rem` (`14px`) | 400 / 500 | `1.45` | `0` |
| Label / Mono | Geist Mono Variable | `0.6875rem` (`11px`) | 500 | `1.2` | `0.06em` |

**Weight contrast rule**: Section headlines pair a calm 400 lead clause with a 650 key clause (`SectionHeader`). Zero serif fonts. Zero decorative italic words. All prices and counters use `font-variant-numeric: tabular-nums`.

---

## 3. Radii & Layout Rhythm

| Token | Value | Usage |
| --- | --- | --- |
| `--r-sm` | `10px` | Inputs, kbd hints, compact chips |
| `--r-md` | `14px` | Secondary panels, select fields, list rows |
| `--r-lg` | `20px` | Hover menus, sheets, dialogs, secondary cards |
| `--r-xl` | `28px` | Feature cards, SpotlightCard (`24px` on `<768px`) |
| `--r-pill` | `9999px` | Primary/secondary buttons, floating mobile pill, filter chips |

- Primary content container: `max-width: 1200px` (wide showcase container: `1440px`).
- Header height variable: `--header-h` (`52px` mobile, `56px` desktop).
- `html { scroll-padding-top: calc(var(--header-h) + 16px); }` guarantees sticky bars never cover anchor headings.
- All interactive controls meet >= `44px` minimum touch target on phones.

---

## 4. Components & Linear Details

- **Buttons**: Pill-shaped. Primary = `--ink` fill + `--canvas` text (`md` 44px, `lg` 52px / 17px 600). Secondary = `--surface` fill + 1px `--hairline` border.
- **SpotlightCard**: Subtle pointer-follow radial light on fine pointers only (`transform` / CSS variables), 1px inner top highlight (`inset 0 1px 0 rgba(255,255,255,0.8)`).
- **ChevronLink**: Inline text link (`Learn more`) tinted by `var(--p-ink, var(--accent-deep))` with a chevron translating `2px` on hover.
- **AppIcon**: Rounded square (`border-radius: 22.37%`) rendering a stored product image when present, or the tool's `--p` colour with a crisp Lucide glyph.
- **GridBackdrop**: Subtle hairline coordinate grid fading radially to transparent.
- **KbdHint**: Recessed `--sunken` keycap in Geist Mono (`⌘K`, `/`, `Esc`).

---

## 5. Motion Discipline

- Animate **`transform` and `opacity` only**. Never animate layout geometry (`width`, `height`, `top`, `margin`).
- Spring navigation indicators (`stiffness: 420, damping: 34`) for sliding tabs and mobile bottom bar.
- Hover-intent menus open after `80ms` and close after `120ms`.
- Scroll-linked hero reveal uses native CSS `@supports (animation-timeline: view())` with instant static fallback.
- Strictly honor `prefers-reduced-motion: reduce`. Never show more than 3 looping animations simultaneously.

---

## 6. Voice & Pricing Law

- **Voice**: Short, concrete, verbs first, numbers over adjectives, sentence case. No exclamation marks. Headlines <= 6 words ending with a period; subheads <= 22 words; buttons <= 3 words.
- **Banned words**: `unlock`, `supercharge`, `powerful`, `seamless`, `ultimate`, `game-changing`, `revolutionary`, `10x`, and never `"studio"`.
- **Pricing**: Integer USD cents displayed without trailing `.00` (`$12`). Individual tools `$9`–`$19`, collection bundles up to `$34`, Kinvai Pass `$39` per year. Browser never decides a price.
- **Truthfulness**: Zero fake reviews, counts, discounts, countdowns, or testimonials.
