import type { HTMLAttributes, ReactNode } from 'react';

export type TileVariant =
  | 'white'
  | 'tint-peach'
  | 'tint-butter'
  | 'tint-lilac'
  | 'tint-rose'
  | 'stone'
  | 'ink'
  | 'image';

export interface TileProps extends HTMLAttributes<HTMLDivElement> {
  variant?: TileVariant;
  radius?: 'md' | 'lg' | 'xl';
  padding?: 'none' | 'sm' | 'md' | 'lg';
  elevated?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<TileVariant, string> = {
  white: 'bg-surface text-ink border border-line shadow-[var(--shadow-card)]',
  'tint-peach': 'bg-peach-muted text-ink border border-line',
  'tint-butter': 'bg-butter-muted text-ink border border-line',
  'tint-lilac': 'bg-lilac-muted text-ink border border-line',
  'tint-rose': 'bg-rose-muted text-ink border border-line',
  stone: 'bg-stone text-ink border border-line',
  ink: 'bg-[#101417] text-ink-on-dark border border-white/10',
  image: 'bg-stone text-ink border border-line overflow-hidden relative',
};

const RADIUS_CLASSES: Record<NonNullable<TileProps['radius']>, string> = {
  md: 'rounded-[16px]',
  lg: 'rounded-[22px]',
  xl: 'rounded-[28px]',
};

const PADDING_CLASSES: Record<NonNullable<TileProps['padding']>, string> = {
  none: 'p-0',
  sm: 'p-4 md:p-5',
  md: 'p-5 md:p-7',
  lg: 'p-6 md:p-9',
};

export function Tile({
  variant = 'white',
  radius = 'lg',
  padding = 'md',
  elevated = false,
  className = '',
  children,
  ...rest
}: TileProps) {
  return (
    <div
      className={`${VARIANT_CLASSES[variant]} ${RADIUS_CLASSES[radius]} ${PADDING_CLASSES[padding]} ${
        elevated ? '!shadow-[var(--shadow-float)]' : ''
      } ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}
