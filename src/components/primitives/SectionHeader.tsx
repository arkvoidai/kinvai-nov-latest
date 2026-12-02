import type { ReactNode } from 'react';

export interface SectionHeaderProps {
  eyebrow?: string;
  leadClause?: string;
  keyClause: string;
  subtitle?: string;
  action?: ReactNode;
  align?: 'left' | 'center';
  as?: 'h1' | 'h2' | 'h3';
  size?: 'display' | 'h1' | 'h2';
  className?: string;
}

const SIZE_CLASS = {
  display: 'type-display',
  h1: 'type-h1',
  h2: 'type-h2',
};

/**
 * Kinvai Precision section header using weight contrast (400 lead + 650 key clause).
 * Zero serif italics.
 */
export function SectionHeader({
  eyebrow,
  leadClause,
  keyClause,
  subtitle,
  action,
  align = 'left',
  as = 'h2',
  size = 'h2',
  className = '',
}: SectionHeaderProps) {
  const Heading = as;
  const centered = align === 'center';

  return (
    <div
      className={`flex flex-col gap-3 ${
        centered
          ? 'items-center text-center max-w-2xl mx-auto'
          : 'md:flex-row md:items-end md:justify-between'
      } ${className}`.trim()}
    >
      <div className={centered ? 'space-y-2.5' : 'space-y-2 max-w-2xl'}>
        {eyebrow && <p className="type-label text-ink-2">{eyebrow}</p>}
        <Heading className={`${SIZE_CLASS[size]} text-ink`}>
          {leadClause ? (
            <>
              <span className="font-normal text-ink-2">{leadClause} </span>
              <span className="font-[650] text-ink">{keyClause}</span>
            </>
          ) : (
            <span className="font-[650] text-ink">{keyClause}</span>
          )}
        </Heading>
        {subtitle && (
          <p className="text-[15.5px] leading-relaxed text-ink-2 max-w-[54ch]">{subtitle}</p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
