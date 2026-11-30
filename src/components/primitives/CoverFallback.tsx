import type { Collection, CollectionAccent, Product } from '../../lib/data/types';
import type { ProductImageRatio } from './ProductImage';

export type CoverSize = 'sm' | 'md' | 'lg';

export interface CoverFallbackProps {
  product: Pick<Product, 'name' | 'sku' | 'file_formats'>;
  collection?: Pick<Collection, 'name' | 'accent'> | null;
  accent?: CollectionAccent | null;
  ratio?: ProductImageRatio;
  size?: CoverSize;
  overlaySafe?: boolean;
  className?: string;
}

const RATIO_CLASS: Record<ProductImageRatio, string> = {
  '4/5': 'aspect-[4/5]',
  '4/3': 'aspect-[4/3]',
  '1/1': 'aspect-square',
  '16/9': 'aspect-video',
};

const SPECIMEN_BG: Record<CollectionAccent, string> = {
  apricot: 'bg-peach-muted',
  butter: 'bg-butter-muted',
  lilac: 'bg-lilac-muted',
  rose: 'bg-rose-muted',
  cocoa: 'bg-stone',
};

function extractAnchorGlyph(sku: string, name: string): string {
  const match = sku.match(/(\d+)$/);
  if (match) {
    const num = parseInt(match[1], 10);
    if (Number.isFinite(num)) {
      return num < 10 ? `0${num}` : String(num);
    }
  }
  return name.trim().charAt(0).toUpperCase() || 'K';
}

function getTitleSizeClass(name: string, size: CoverSize): string {
  const len = name.trim().length;
  if (size === 'sm') {
    if (len <= 22) return 'text-[18px] leading-[1.12]';
    return 'text-[15px] leading-[1.16]';
  }
  if (size === 'lg') {
    if (len <= 24) return 'text-[32px] sm:text-[40px] leading-[1.06]';
    return 'text-[26px] sm:text-[32px] leading-[1.08]';
  }
  if (len <= 24) return 'text-[22px] sm:text-[25px] leading-[1.1]';
  return 'text-[19px] sm:text-[21px] leading-[1.14]';
}

/**
 * Apple-grade architectural studio specimen cover for secondary products without custom photography.
 * Precision hairline frame, subtle tonal depth, crisp typographic hierarchy, zero visual clutter.
 */
export function CoverFallback({
  product,
  collection,
  accent,
  ratio = '4/5',
  size = 'md',
  overlaySafe = false,
  className = '',
}: CoverFallbackProps) {
  const resolvedAccent: CollectionAccent = accent ?? collection?.accent ?? 'cocoa';
  const bgClass = SPECIMEN_BG[resolvedAccent];
  const anchorGlyph = extractAnchorGlyph(product.sku, product.name);
  const titleSizeClass = getTitleSizeClass(product.name, size);
  const formats = product.file_formats.slice(0, 3).join(' · ') || 'Digital System';
  const padClass = overlaySafe
    ? size === 'sm'
      ? 'px-4 pb-4 pt-12'
      : 'px-6 pb-6 pt-14'
    : size === 'sm'
      ? 'p-4'
      : size === 'lg'
        ? 'p-8 sm:p-10'
        : 'p-6';

  return (
    <div
      className={`relative w-full ${RATIO_CLASS[ratio]} ${bgClass} rounded-[20px] border border-line overflow-hidden select-none flex flex-col justify-between text-left ${padClass} ${className}`}
      data-cover-fallback="true"
      data-cover-variant={resolvedAccent}
    >
      {/* Subtle architectural hairline inner frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-3 rounded-[14px] border border-ink/[0.06]"
      />

      {/* Sculptural recessed edition numeral */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-5 bottom-4 font-display font-bold tracking-[-0.06em] leading-none text-ink/[0.05] tabular-nums ${
          size === 'sm' ? 'text-[76px]' : size === 'lg' ? 'text-[170px]' : 'text-[120px]'
        }`}
      >
        {anchorGlyph}
      </span>

      {/* Top specimen identifier */}
      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-[0.09em] text-ink-2 tabular-nums">
          {product.sku}
        </span>
        {collection?.name && (
          <span className="text-[11px] font-medium text-ink-3 truncate">
            {collection.name}
          </span>
        )}
      </div>

      {/* Center-weighted architectural specimen title */}
      <div className="relative z-10 my-auto py-4 flex flex-col gap-3">
        <div className="w-8 h-[1.5px] bg-ink/25" aria-hidden="true" />
        <p
          className={`font-display font-semibold tracking-[-0.03em] text-ink line-clamp-3 text-balance max-w-[16ch] ${titleSizeClass}`}
        >
          {product.name}
        </p>
      </div>

      {/* Quiet bottom format metadata */}
      <div className="relative z-10 flex items-center justify-between gap-2 pt-2 border-t border-ink/[0.08]">
        <span className="font-mono text-[10px] uppercase tracking-[0.07em] text-ink-2 truncate">
          {formats}
        </span>
        <span className="text-[11px] font-medium text-ink-3 shrink-0">Kinvai</span>
      </div>
    </div>
  );
}
