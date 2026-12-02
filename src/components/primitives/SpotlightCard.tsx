import { useCallback, useRef, useState, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';

export interface SpotlightCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  radius?: 'lg' | 'xl';
  tint?: boolean;
}

const PADDING_MAP = {
  none: 'p-0',
  sm: 'p-4 md:p-5',
  md: 'p-5 md:p-6',
  lg: 'p-6 md:p-8',
};

/**
 * Linear-inspired precision card with 1px inner top highlight and fine-pointer radial spotlight.
 * Animates opacity only; disables pointer spotlight on coarse touch pointers and reduced motion.
 */
export function SpotlightCard({
  children,
  padding = 'md',
  radius = 'xl',
  tint = false,
  className = '',
  onMouseMove,
  onMouseEnter,
  onMouseLeave,
  ...rest
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<{ x: number; y: number; visible: boolean }>({
    x: 0,
    y: 0,
    visible: false,
  });

  const handleMove = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      onMouseMove?.(e);
      if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        return;
      }
      const rect = cardRef.current?.getBoundingClientRect();
      if (!rect) return;
      setSpot({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        visible: true,
      });
    },
    [onMouseMove]
  );

  const handleEnter = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      onMouseEnter?.(e);
      if (typeof window !== 'undefined' && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        return;
      }
      setSpot((prev) => ({ ...prev, visible: true }));
    },
    [onMouseEnter]
  );

  const handleLeave = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      onMouseLeave?.(e);
      setSpot((prev) => ({ ...prev, visible: false }));
    },
    [onMouseLeave]
  );

  const radiusClass = radius === 'lg' ? 'rounded-[20px]' : 'rounded-[24px] md:rounded-[28px]';

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMove}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      className={`kv-spotlight-card overflow-hidden ${radiusClass} ${PADDING_MAP[padding]} ${
        tint ? 'bg-[var(--p-soft,var(--surface))]' : 'bg-surface'
      } ${className}`.trim()}
      {...rest}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: spot.visible ? 1 : 0,
          background: `radial-gradient(280px circle at ${spot.x}px ${spot.y}px, color-mix(in srgb, var(--p, #1D1D1F) 8%, transparent), transparent 70%)`,
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
