import type { ReactNode } from 'react';

export interface TagPillProps {
  children: ReactNode;
  inverted?: boolean;
  tone?: 'default' | 'brand' | 'success' | 'warning' | 'error';
  className?: string;
}

const TONE_CLASSES: Record<NonNullable<TagPillProps['tone']>, string> = {
  default: 'text-ink-2',
  brand: 'text-brand',
  success: 'text-success bg-success-bg px-2.5 py-0.5 rounded-md',
  warning: 'text-warning bg-warning-bg px-2.5 py-0.5 rounded-md',
  error: 'text-error bg-error-bg px-2.5 py-0.5 rounded-md',
};

/**
 * Restrained typographic eyebrow / semantic status indicator (zero decorative pill spam).
 */
export function TagPill({
  children,
  inverted = false,
  tone = 'default',
  className = '',
}: TagPillProps) {
  const toneClass = inverted ? 'text-ink-on-dark-muted' : TONE_CLASSES[tone];

  return (
    <span
      className={`inline-flex items-center gap-1.5 type-label whitespace-nowrap shrink-0 ${toneClass} ${className}`}
    >
      {children}
    </span>
  );
}
