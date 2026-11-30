import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Collection, Product } from '../../lib/data/types';
import { selectMosaicProducts } from '../../lib/home/homeHelpers';
import { TileIn } from '../../lib/motion';
import { ProductCard, ProductCardSkeleton } from '../layout/ProductCard';
import { Button } from '../primitives';

export interface HomeSelectedEditionsProps {
  featured: Product[];
  allProducts: Product[];
  collectionsById: Map<string, Collection>;
  loading: boolean;
}

const FLAGSHIP_SLUGS = [
  'marketplace-launch-system',
  'youtube-documentary-production-blueprint',
  'premium-ecommerce-ui-kit',
] as const;

/**
 * Act 5 — Curated Flagship Trio (Strictly 3 Selected Editions)
 * Guaranteed 3 distinct disciplines & 3 distinct photographs that never repeat
 * the Hero plate or the 4 Discipline Lookbook plates.
 */
export function HomeSelectedEditions({
  featured,
  allProducts,
  collectionsById,
  loading,
}: HomeSelectedEditionsProps) {
  const trio = useMemo(() => {
    const pool = allProducts.length > 0 ? allProducts : featured;
    const curated: Product[] = [];
    for (const slug of FLAGSHIP_SLUGS) {
      const found = pool.find((p) => p.slug === slug);
      if (found) curated.push(found);
    }
    if (curated.length === 3) return curated;
    return selectMosaicProducts(featured, allProducts, 3);
  }, [featured, allProducts]);

  return (
    <section aria-labelledby="selected-editions-heading" className="kv-container flex flex-col gap-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-line">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand font-medium">
            Selected Editions
          </span>
          <h2
            id="selected-editions-heading"
            className="font-display font-semibold text-[32px] sm:text-[42px] lg:text-[46px] tracking-[-0.02em] leading-[1.06] text-ink"
          >
            Three flagships{' '}
            <span className="italic font-medium text-ink-2">to begin with.</span>
          </h2>
        </div>

        <Link
          to="/shop"
          viewTransition
          className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-brand hover:text-brand-deep transition-colors shrink-0"
        >
          <span>View full archive ({allProducts.length || 20})</span>
          <ArrowUpRight size={15} strokeWidth={2} className="kv-arrow-icon" aria-hidden="true" />
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <ProductCardSkeleton key={n} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {trio.map((prod, idx) => (
            <TileIn key={prod.id} index={idx}>
              <ProductCard
                product={prod}
                collection={
                  prod.collection_id ? collectionsById.get(prod.collection_id) ?? null : null
                }
                priority={idx === 0}
              />
            </TileIn>
          ))}
        </div>
      )}

      <div className="flex justify-center pt-2">
        <Button variant="secondary" size="lg" to="/shop" className="px-8">
          <span>Enter the Complete Store ({allProducts.length || 20} Editions)</span>
          <ArrowUpRight size={16} strokeWidth={1.9} className="kv-arrow-icon" aria-hidden="true" />
        </Button>
      </div>
    </section>
  );
}
