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
  white: 'bg-surface text-ink border border-hairline shadow-[var(--shadow-1)]',
  'tint-peach': 'bg-peach-muted text-ink border border-hairline',
  'tint-butter': 'bg-butter-muted text-ink border border-hairline',
  'tint-lilac': 'bg-lilac-muted text-ink border border-hairline',
  'tint-rose': 'bg-rose-muted text-ink border border-hairline',
  stone: 'bg-sunken text-ink border border-hairline',
  ink: 'bg-ink text-canvas border border-white/10',
  image: 'bg-sunken text-ink border border-hairline overflow-hidden relative',
};

const RADIUS_CLASSES: Record<NonNullable<TileProps['radius']>, string> = {
  md: 'rounded-[14px]',
  lg: 'rounded-[20px]',
  xl: 'rounded-[24px] md:rounded-[28px]',
};

const PADDING_CLASSES: Record<NonNullable<TileProps['padding']>, string> = {
  none: 'p-0',
  sm: 'p-4 md:p-5',
  md: 'p-5 md:p-7',
  lg: 'p-6 md:p-8',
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
        elevated ? '!shadow-[var(--shadow-pop)]' : ''
      } ${className}`.trim()}
      {...rest}
    >
      {children}
    </div>
  );
}
