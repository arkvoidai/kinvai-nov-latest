import type { HTMLAttributes } from 'react';

export interface GridBackdropProps extends HTMLAttributes<HTMLDivElement> {
  fade?: 'radial' | 'bottom' | 'none';
}

const FADE_MASK: Record<NonNullable<GridBackdropProps['fade']>, string | undefined> = {
  radial: 'radial-gradient(ellipse 75% 65% at 50% 35%, #000 35%, transparent 100%)',
  bottom: 'linear-gradient(to bottom, #000 45%, transparent 100%)',
  none: undefined,
};

/**
 * Subtle hairline grid fading out cleanly behind Precision hero and spec surfaces.
 */
export function GridBackdrop({ fade = 'radial', className = '', style, ...rest }: GridBackdropProps) {
  const mask = FADE_MASK[fade];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 kv-grid-bg ${className}`.trim()}
      style={{
        ...(mask ? { maskImage: mask, WebkitMaskImage: mask } : {}),
        ...style,
      }}
      {...rest}
    />
  );
}
