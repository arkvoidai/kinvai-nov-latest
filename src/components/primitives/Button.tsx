import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Spinner } from './Spinner';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'icon-round' | 'arrow-round';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  to?: string;
  fullWidth?: boolean;
  icon?: ReactNode;
  inverted?: boolean;
}

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap shrink-0 select-none kv-press cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-accent focus-visible:outline-offset-2';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'rounded-full bg-ink text-canvas font-semibold border border-ink hover:bg-ink-soft hover:border-ink-soft',
  secondary:
    'rounded-full bg-surface text-ink border border-hairline hover:bg-sunken hover:border-hairline-strong',
  quiet:
    'rounded-full bg-transparent text-ink-2 hover:text-ink hover:bg-sunken border border-transparent',
  'icon-round':
    'rounded-full bg-surface text-ink border border-hairline hover:bg-sunken hover:border-hairline-strong p-0',
  'arrow-round':
    'kv-arrow-trigger rounded-full bg-surface text-ink border border-hairline hover:bg-ink hover:text-canvas hover:border-ink p-0',
};

const INVERTED_VARIANT_CLASSES: Partial<Record<ButtonVariant, string>> = {
  primary:
    'rounded-full bg-canvas text-ink font-semibold border border-canvas hover:bg-surface',
  secondary:
    'rounded-full bg-white/10 text-canvas border border-white/20 hover:bg-white/15 hover:border-white/35',
  quiet:
    'rounded-full bg-transparent text-canvas/80 hover:text-canvas border border-transparent',
  'arrow-round':
    'kv-arrow-trigger rounded-full bg-white/12 text-canvas border border-white/20 hover:bg-canvas hover:text-ink p-0',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-4 text-[13.5px]',
  md: 'min-h-[44px] px-5 text-[15px]',
  lg: 'min-h-[52px] px-7 text-[17px] font-semibold tracking-[-0.01em]',
};

const ROUND_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'w-9 h-9 min-w-[36px] min-h-[36px]',
  md: 'w-11 h-11 min-w-[44px] min-h-[44px]',
  lg: 'w-12 h-12 min-w-[48px] min-h-[48px]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    to,
    fullWidth = false,
    icon,
    inverted = false,
    className = '',
    children,
    type = 'button',
    ...rest
  },
  ref
) {
  const isRound = variant === 'icon-round' || variant === 'arrow-round';
  const variantClass =
    (inverted && INVERTED_VARIANT_CLASSES[variant]) || VARIANT_CLASSES[variant];
  const sizeClass = isRound ? ROUND_SIZE_CLASSES[size] : SIZE_CLASSES[size];
  const widthClass = fullWidth ? 'w-full' : '';
  const combined = `${BASE_CLASSES} ${variantClass} ${sizeClass} ${widthClass} ${className}`.trim();

  const content = loading ? (
    <>
      <Spinner size="sm" label="Loading" />
      {!isRound && children && <span>{children}</span>}
    </>
  ) : variant === 'arrow-round' ? (
    <ArrowUpRight className="kv-arrow-icon" size={18} strokeWidth={1.75} aria-hidden="true" />
  ) : (
    <>
      {icon}
      {children}
    </>
  );

  if (to && !disabled && !loading) {
    return (
      <Link
        to={to}
        viewTransition
        className={combined}
        aria-label={rest['aria-label']}
        title={rest.title}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={combined}
      {...rest}
    >
      {content}
    </button>
  );
});
