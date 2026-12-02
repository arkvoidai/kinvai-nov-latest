import { PRECISION_TOOLS } from '../../lib/catalog/toolsSpec';
import { formatUsd } from '../../lib/data/format';
import {
  AppIcon,
  ChevronLink,
  ProductColourScope,
  SectionHeader,
  SpotlightCard,
  StatusChip,
} from '../primitives';

const CORE_SWATCHES = [
  { name: '--canvas', hex: '#F5F5F3', role: 'Page ground' },
  { name: '--surface', hex: '#FFFFFF', role: 'Cards & drawers' },
  { name: '--surface-2', hex: '#FAFAF8', role: 'Subtle surface' },
  { name: '--sunken', hex: '#EDEDEA', role: 'Recessed controls' },
  { name: '--hairline', hex: '#E4E3DF', role: '1px dividers' },
  { name: '--hairline-strong', hex: '#D3D2CD', role: 'Hover borders' },
  { name: '--ink', hex: '#1D1D1F', role: 'Primary text & CTA', dark: true },
  { name: '--ink-2', hex: '#5F5E5A', role: 'Secondary text', dark: true },
  { name: '--ink-3', hex: '#8E8C87', role: 'Hints & placeholders', dark: true },
  { name: '--accent', hex: '#FF5B1F', role: 'Brand dot & ring', dark: true },
  { name: '--accent-deep', hex: '#C93A0A', role: 'AA accent links', dark: true },
  { name: '--success', hex: '#1B7A4B', role: 'Verified / Paid', dark: true },
  { name: '--warning', hex: '#9A6200', role: 'Pending / Soon', dark: true },
  { name: '--error', hex: '#C0262D', role: 'Error / Alert', dark: true },
];

const RADII_SCALE = [
  { token: '--r-sm', value: '10px', usage: 'Inputs, status chips, keycaps' },
  { token: '--r-md', value: '14px', usage: 'List rows, select menus' },
  { token: '--r-lg', value: '20px', usage: 'Hover menus, dialogs, sheets' },
  { token: '--r-xl', value: '28px', usage: 'Feature & spotlight cards (24px mobile)' },
  { token: '--r-pill', value: '9999px', usage: 'Buttons, filter chips, mobile bar' },
];

export function DesignTokensSection() {
  return (
    <section id="tokens" className="space-y-10">
      <SectionHeader
        eyebrow="01 · Tokens"
        leadClause="Restrained neutrals."
        keyClause="Twelve product scopes."
        subtitle="Light-only architecture built on warm stone canvas (#F5F5F3), crisp white surfaces, and 1px hairlines."
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {CORE_SWATCHES.map((swatch) => (
          <div
            key={swatch.name}
            className="rounded-[20px] bg-surface border border-hairline overflow-hidden flex flex-col"
          >
            <div
              className="h-16 w-full border-b border-hairline"
              style={{ backgroundColor: swatch.hex }}
            />
            <div className="p-3 space-y-0.5">
              <p className="font-mono text-[11px] font-medium text-ink truncate">{swatch.name}</p>
              <p className="font-mono text-[11px] text-ink-2">{swatch.hex}</p>
              <p className="text-xs text-ink-2 truncate">{swatch.role}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[20px] bg-surface border border-hairline p-5 md:p-6">
        <p className="type-label text-ink-2 mb-4">Radius Scale (10 / 14 / 20 / 28 / Pill)</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {RADII_SCALE.map((r) => (
            <div key={r.token} className="space-y-2">
              <div
                className="h-14 w-full bg-canvas border border-hairline-strong"
                style={{ borderRadius: r.value }}
              />
              <div>
                <p className="font-mono text-xs font-medium text-ink">
                  {r.token} · {r.value}
                </p>
                <p className="text-xs text-ink-2">{r.usage}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <p className="type-label text-ink-2">12 Product Scopes ([data-product])</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PRECISION_TOOLS.map((tool) => (
            <ProductColourScope key={tool.slug} product={tool.slug}>
              <SpotlightCard padding="sm" radius="lg" className="h-full">
                <div className="flex items-start gap-3.5">
                  <AppIcon slug={tool.slug} size={44} />
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[15px] font-semibold text-ink truncate">{tool.name}</p>
                      <span className="font-mono text-xs tabular-nums text-ink-2">
                        {formatUsd(tool.priceCents)}
                      </span>
                    </div>
                    <p className="text-xs text-ink-2 line-clamp-2">{tool.headline}</p>
                    <div className="flex items-center justify-between pt-2">
                      <StatusChip tone="product">{tool.slug}</StatusChip>
                      <ChevronLink to={`/products/${tool.fallbackSlug}`} size="sm">
                        Learn more
                      </ChevronLink>
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </ProductColourScope>
          ))}
        </div>
      </div>
    </section>
  );
}
