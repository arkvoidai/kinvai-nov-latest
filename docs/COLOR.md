# Kinvai Precision — WCAG 2.1 Colour & Contrast Ledger

Every text/background pair in Kinvai Precision is computed with WCAG 2.1 relative luminance (`src/lib/contrast.ts`) and verified in automated unit tests (`src/lib/data/repository.test.ts`).

## 1. Core Neutral & Semantic Pairs

| Pair | Foreground | Background | Ratio | WCAG Grade | Rule |
| --- | --- | --- | --- | --- | --- |
| Primary ink on canvas | `#1D1D1F` | `#F5F5F3` | `15.42:1` | AAA | All headlines and body copy |
| Primary ink on surface | `#1D1D1F` | `#FFFFFF` | `16.83:1` | AAA | Cards, drawers, modals, inputs |
| Secondary ink on canvas | `#5F5E5A` | `#F5F5F3` | `5.95:1` | AA | Subheads, metadata, captions |
| Secondary ink on surface | `#5F5E5A` | `#FFFFFF` | `6.49:1` | AA | Card descriptions, table headers |
| Tertiary ink on canvas | `#8E8C87` | `#F5F5F3` | `3.08:1` | Large / UI | Decorative hints & placeholders only (never body text) |
| Brand accent on white | `#FF5B1F` | `#FFFFFF` | `3.10:1` | Large / UI | Brand dot, progress bar, focus ring (never small text) |
| Deep accent on canvas | `#C93A0A` | `#F5F5F3` | `4.70:1` | AA | Accent links & labels on canvas |
| Deep accent on surface | `#C93A0A` | `#FFFFFF` | `5.13:1` | AA | Accent links & labels on white |
| Success on canvas | `#1B7A4B` | `#F5F5F3` | `4.89:1` | AA | Verified & active indicators |
| Warning on canvas | `#9A6200` | `#F5F5F3` | `4.67:1` | AA | Pending & caution states |
| Error on canvas | `#C0262D` | `#F5F5F3` | `5.41:1` | AA | Form errors & alerts |
| Canvas on ink (primary CTA) | `#F5F5F3` | `#1D1D1F` | `15.42:1` | AAA | Primary pill buttons & floating mobile bar |

## 2. Twelve Product Scopes (`[data-product="<slug>"]`)

Every product exposes `--p` (icon fill), `--p-soft` (light surface tint), and `--p-ink` (text/link colour). Where `--p` fell below `4.5:1` on `--p-soft` (`subscription-autopsy` and `net-worth-atlas`), `--p-ink` was darkened so **all 12 scopes pass WCAG AA (>= 4.5:1) on `#FFFFFF`, `#F5F5F3`, and their own `--p-soft`**.

| Tool (`data-product`) | `--p` | `--p-soft` | `--p-ink` | `--p-ink` on Canvas | `--p-ink` on Soft | `--p-ink` on White | Grade |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `runway` | `#0D7A5F` | `#E8F4EF` | `#0D7A5F` | `4.85:1` | `4.69:1` | `5.29:1` | AA |
| `subscription-autopsy` | `#C73E1D` | `#FBECE7` | `#C13C1C` | `4.89:1` | `4.64:1` | `5.34:1` | AA |
| `prompt-vault` | `#4F46E5` | `#EEEDFC` | `#4F46E5` | `5.76:1` | `5.44:1` | `6.29:1` | AA |
| `context-meter` | `#0E7490` | `#E6F4F7` | `#0E7490` | `4.91:1` | `4.76:1` | `5.36:1` | AA |
| `loot-odds` | `#B45309` | `#FBF2E3` | `#B45309` | `4.60:1` | `4.52:1` | `5.02:1` | AA |
| `idle-forge` | `#7C3AED` | `#F2ECFC` | `#7C3AED` | `5.22:1` | `4.93:1` | `5.70:1` | AA |
| `founder-split` | `#1D4ED8` | `#E9EFFB` | `#1D4ED8` | `6.14:1` | `5.81:1` | `6.70:1` | AA |
| `freelance-rate-lab` | `#0F766E` | `#E7F4F2` | `#0F766E` | `5.01:1` | `4.85:1` | `5.47:1` | AA |
| `invoice-foundry` | `#334155` | `#EEF1F5` | `#334155` | `9.49:1` | `9.14:1` | `10.35:1` | AAA |
| `net-worth-atlas` | `#15803D` | `#E8F4EC` | `#157F3C` | `4.65:1` | `4.50:1` | `5.08:1` | AA |
| `agent-blueprint` | `#9333EA` | `#F5ECFC` | `#9333EA` | `4.93:1` | `4.69:1` | `5.38:1` | AA |
| `realm-rules` | `#9A3412` | `#F8ECE7` | `#9A3412` | `6.69:1` | `6.31:1` | `7.31:1` | AA / AAA |
