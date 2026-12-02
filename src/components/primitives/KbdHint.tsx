import type { ReactNode } from 'react';

export interface KbdHintProps {
  children: ReactNode;
  className?: string;
}

export function KbdHint({ children, className = '' }: KbdHintProps) {
  return (
    <kbd
      className={`inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-[6px] bg-sunken border border-hairline font-mono text-[11px] font-medium text-ink-2 leading-none select-none ${className}`.trim()}
    >
      {children}
    </kbd>
  );
}
