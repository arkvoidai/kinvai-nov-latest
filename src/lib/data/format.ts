import type { CollectionAccent, Product } from './types';

const wholeUsdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const fractionalUsdFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Formats integer USD cents cleanly:
 * Whole dollars render without trailing zeros ("$12", "$39"); fractional cents render as "$12.50".
 */
export function formatUsd(cents: number): string {
  const safeCents = Number.isFinite(cents) ? Math.max(0, Math.round(cents)) : 0;
  const dollars = safeCents / 100;
  if (safeCents % 100 === 0) {
    return wholeUsdFormatter.format(dollars);
  }
  return fractionalUsdFormatter.format(dollars);
}

/**
 * Backward-compatible alias for formatUsd.
 */
export const formatPrice = formatUsd;

export type TileTintVariant = 'tint-peach' | 'tint-butter' | 'tint-lilac' | 'tint-rose' | 'stone';

export function accentToTileVariant(accent: CollectionAccent | null | undefined): TileTintVariant {
  switch (accent) {
    case 'apricot':
      return 'tint-peach';
    case 'butter':
      return 'tint-butter';
    case 'lilac':
      return 'tint-lilac';
    case 'rose':
      return 'tint-rose';
    case 'cocoa':
    default:
      return 'stone';
  }
}

export function accentToBgClass(accent: CollectionAccent | null | undefined): string {
  switch (accent) {
    case 'apricot':
      return 'bg-peach';
    case 'butter':
      return 'bg-butter';
    case 'lilac':
      return 'bg-lilac';
    case 'rose':
      return 'bg-rose';
    case 'cocoa':
    default:
      return 'bg-sunken';
  }
}

export function getProductDescription(
  product: Pick<Product, 'description' | 'short_description'>
): string {
  return product.description?.trim() || product.short_description?.trim() || '';
}
