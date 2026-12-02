import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';

export interface ChevronLinkProps {
  to?: string;
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  size?: 'sm' | 'md';
  className?: string;
}

/**
 * Apple-style inline action link tinted by var(--p-ink, var(--accent-deep)).
 * Chevron translates 2px on hover (transform only).
 */
export function ChevronLink({
  to,
  href,
  onClick,
  children,
  size = 'md',
  className = '',
}: ChevronLinkProps) {
  const sizeClass = size === 'sm' ? 'text-sm' : 'text-[15px]';
  const classes = `group inline-flex items-center gap-1 font-medium text-[var(--p-ink,var(--accent-deep))] hover:opacity-85 transition-opacity min-h-[44px] md:min-h-0 ${sizeClass} ${className}`.trim();

  const inner = (
    <>
      <span>{children}</span>
      <ChevronRight
        size={size === 'sm' ? 15 : 16}
        strokeWidth={2}
        aria-hidden="true"
        className="kv-arrow-icon transition-transform duration-200 group-hover:translate-x-[2px]"
      />
    </>
  );

  if (to) {
    return (
      <Link to={to} viewTransition className={classes}>
        {inner}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes}>
        {inner}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={`${classes} cursor-pointer`}>
      {inner}
    </button>
  );
}
