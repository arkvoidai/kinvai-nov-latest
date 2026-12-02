import type { HTMLAttributes, ReactNode } from 'react';

export interface ProductColourScopeProps extends HTMLAttributes<HTMLDivElement> {
  product: string;
  children: ReactNode;
}

/**
 * Scopes --p, --p-soft, and --p-ink via [data-product="<slug>"] defined in tokens.css.
 */
export function ProductColourScope({
  product,
  children,
  className = '',
  ...rest
}: ProductColourScopeProps) {
  return (
    <div data-product={product} className={className} {...rest}>
      {children}
    </div>
  );
}
