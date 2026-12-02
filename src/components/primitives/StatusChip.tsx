import type { ReactNode } from 'react';

export type StatusChipTone = 'new' | 'soon' | 'live' | 'neutral' | 'product';

export interface StatusChipProps {
  children: ReactNode;
  tone?: StatusChipTone;
  className?: string;
}

const TONE_CLASSES: Record<StatusChipTone, string> = {
  new: 'bg-success-bg text-success border-success/20',
  soon: 'bg-warning-bg text-warning border-warning/20',
  live: 'bg-surface text-ink border-hairline',
  neutral: 'bg-sunken text-ink-2 border-hairline',
  product: 'bg-[var(--p-soft,var(--sunken))] text-[var(--p-ink,var(--ink))] border-hairline',
};

export function StatusChip({ children, tone = 'neutral', className = '' }: StatusChipProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-[10px] border font-mono text-[11px] font-medium tracking-[0.04em] uppercase whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
