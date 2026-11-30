import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useCart } from '../../lib/cart/CartProvider';
import { SEED_COLLECTIONS } from '../../lib/data/seed';

export function CategoryPillRow() {
  const { pathname } = useLocation();
  const { collections } = useCart();

  const shouldShow =
    pathname === '/shop' ||
    pathname === '/collections' ||
    pathname.startsWith('/collections/');

  const displayCollections = useMemo(
    () => (collections.length > 0 ? collections : SEED_COLLECTIONS).slice(0, 4),
    [collections]
  );

  if (!shouldShow) return null;

  const isAllActive = pathname === '/shop' || pathname === '/collections';

  return (
    <div className="hidden lg:block border-t border-line py-2">
      <nav
        aria-label="Collection quick filter"
        className="flex items-center justify-center gap-6 text-[12.5px] font-medium overflow-x-auto kv-scroll-snap"
      >
        <Link
          to="/shop"
          viewTransition
          aria-current={isAllActive ? 'page' : undefined}
          className={`py-1 whitespace-nowrap transition-colors ${
            isAllActive
              ? 'text-ink font-semibold'
              : 'text-ink-2 hover:text-ink'
          }`}
        >
          All Systems
        </Link>

        {displayCollections.map((col) => {
          const isActive = pathname === `/collections/${col.slug}`;
          return (
            <Link
              key={col.slug}
              to={`/collections/${col.slug}`}
              viewTransition
              aria-current={isActive ? 'page' : undefined}
              className={`py-1 whitespace-nowrap transition-colors ${
                isActive
                  ? 'text-ink font-semibold'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              {col.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
