import { useMemo, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SEED_COLLECTIONS } from '../../lib/data/seed';
import type { Collection, Product } from '../../lib/data/types';
import {
  filterLibraryProducts,
  orderCanonicalCollections,
} from '../../lib/home/homeHelpers';
import { useLanguage } from '../../lib/i18n/LanguageProvider';
import { TileIn } from '../../lib/motion';
import { EmptyCatalogueBanner } from '../layout/EmptyCatalogueBanner';
import { ProductCard, ProductCardSkeleton } from '../layout/ProductCard';
import { Button } from '../primitives';

export interface HomeLibrarySectionProps {
  collections: Collection[];
  products: Product[];
  collectionsById: Map<string, Collection>;
  isPreviewData: boolean;
  loading: boolean;
}

/**
 * Section 4 — Complete Kinvai Archive Grid
 * Obsidian segmented filter tabs + 3-column gallery plinth grid of immediately shoppable editions.
 */
export function HomeLibrarySection({
  collections,
  products,
  collectionsById,
  loading,
}: HomeLibrarySectionProps) {
  const { t } = useLanguage();
  const [activeSlug, setActiveSlug] = useState<string>('all');

  const orderedCollections = useMemo(() => {
    const src = collections.length > 0 ? collections : SEED_COLLECTIONS;
    return orderCanonicalCollections(src);
  }, [collections]);

  const visibleProducts = useMemo(
    () => filterLibraryProducts(products, activeSlug, orderedCollections, 9),
    [products, activeSlug, orderedCollections]
  );

  return (
    <section aria-labelledby="home-library-heading" className="kv-container flex flex-col gap-8">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div className="flex flex-col gap-2">
          <h2
            id="home-library-heading"
            className="font-display font-semibold text-[30px] sm:text-[40px] lg:text-[46px] tracking-[-0.02em] leading-[1.06] text-ink max-w-[26ch]"
          >
            {t('home.libraryEyebrow')}.{' '}
            <span className="italic font-medium text-ink-2">{t('home.libraryTitle')}</span>
          </h2>
        </div>

        {/* Crisp Architectural Segmented Discipline Filter */}
        <div
          role="tablist"
          aria-label="Filter archive by discipline"
          className="inline-flex items-center gap-1 p-1 rounded-full bg-surface border border-line overflow-x-auto max-w-full kv-scroll-snap"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSlug === 'all'}
            onClick={() => setActiveSlug('all')}
            className={`px-4 h-9 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              activeSlug === 'all'
                ? 'bg-ink text-white'
                : 'text-ink-2 hover:text-ink hover:bg-page'
            }`}
          >
            {t('home.libraryAll')}
          </button>
          {orderedCollections.map((col) => (
            <button
              key={col.slug}
              type="button"
              role="tab"
              aria-selected={activeSlug === col.slug}
              onClick={() => setActiveSlug(col.slug)}
              className={`px-4 h-9 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                activeSlug === col.slug
                  ? 'bg-ink text-white'
                  : 'text-ink-2 hover:text-ink hover:bg-page'
              }`}
            >
              {col.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <ProductCardSkeleton key={n} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyCatalogueBanner />
      ) : visibleProducts.length === 0 ? (
        <div className="rounded-[18px] bg-surface border border-line p-10 text-center flex flex-col items-center gap-4">
          <p className="type-h3 font-semibold text-ink">No editions in this discipline yet.</p>
          <Button variant="secondary" onClick={() => setActiveSlug('all')}>
            Show all editions
          </Button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleProducts.map((prod, idx) => (
              <TileIn key={prod.id} index={idx}>
                <ProductCard
                  product={prod}
                  collection={
                    prod.collection_id ? collectionsById.get(prod.collection_id) ?? null : null
                  }
                />
              </TileIn>
            ))}
          </div>

          <div className="flex justify-center pt-4">
            <Button variant="secondary" size="lg" to="/shop">
              <span>{t('home.libraryViewAll', { count: products.length })}</span>
              <ArrowUpRight size={16} strokeWidth={2} className="kv-arrow-icon" aria-hidden="true" />
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
