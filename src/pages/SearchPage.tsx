import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { ProductCard, ProductCardSkeleton } from '../components/layout/ProductCard';
import { Button } from '../components/primitives';
import { ShopErrorTile } from '../components/shop/ShopErrorTile';
import { useCart } from '../lib/cart/CartProvider';
import { searchProducts } from '../lib/data/repository';
import { SEED_COLLECTIONS } from '../lib/data/seed';
import type { Collection, Product } from '../lib/data/types';
import { orderCanonicalCollections } from '../lib/home/homeHelpers';
import { TileIn } from '../lib/motion';
import { pushRecentSearch } from '../lib/search/searchHelpers';
import { usePageMeta } from '../lib/seo/usePageMeta';

const QUICK_LINKS = [
  { label: 'Explore Store', to: '/shop' },
  { label: 'Run the Shop', to: '/collections/run-the-shop' },
  { label: 'Make the Thing', to: '/collections/make-the-thing' },
  { label: 'Build the World', to: '/collections/build-the-world' },
  { label: 'Ship the Interface', to: '/collections/ship-the-interface' },
] as const;

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = (searchParams.get('q') || '').trim();
  const [inputValue, setInputValue] = useState(q);

  const { collections: liveCollections, catalogueProducts } = useCart();

  const [results, setResults] = useState<Product[]>([]);
  const [isPreviewData, setIsPreviewData] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  usePageMeta({
    title: q ? `Search “${q}” — Kinvai` : 'Search — Kinvai',
    description: 'Search Kinvai digital products.',
  });

  useEffect(() => {
    setInputValue(q);
  }, [q]);

  const orderedCollections: Collection[] = useMemo(() => {
    const src = liveCollections.length > 0 ? liveCollections : SEED_COLLECTIONS;
    return orderCanonicalCollections(src);
  }, [liveCollections]);

  const collectionsById = useMemo(
    () => new Map(orderedCollections.map((c) => [c.id, c])),
    [orderedCollections]
  );

  useEffect(() => {
    if (!q) {
      setResults([]);
      setError(undefined);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(undefined);
    pushRecentSearch(q);

    searchProducts(q, 24, controller.signal)
      .then((res) => {
        if (controller.signal.aborted) return;
        setResults(res.data);
        setIsPreviewData(res.isPreviewData);
        setError(res.error);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setResults([]);
        setError(err instanceof Error ? err.message : 'Search failed.');
        setLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [q, retryToken]);

  const runSearch = (nextQuery: string) => {
    const clean = nextQuery.trim();
    setInputValue(clean);
    if (clean) {
      setSearchParams({ q: clean }, { preventScrollReset: true });
    } else {
      setSearchParams({}, { preventScrollReset: true });
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    runSearch(inputValue);
  };

  const featuredProducts = useMemo(() => catalogueProducts.slice(0, 6), [catalogueProducts]);

  return (
    <div className="kv-container py-10 sm:py-16 lg:py-20 flex flex-col gap-12">
      {/* Ultra-Minimal Apple Search Stage */}
      <section className="max-w-3xl mx-auto w-full flex flex-col gap-6">
        <form onSubmit={handleSubmit} role="search">
          <div className="flex items-center gap-3.5 pb-4 border-b border-line-strong focus-within:border-brand transition-colors">
            <Search size={22} strokeWidth={1.75} className="text-ink-2 shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Search kinvai.com"
              aria-label="Search Kinvai"
              className="flex-1 min-w-0 bg-transparent font-display text-[30px] sm:text-[38px] font-semibold tracking-[-0.02em] text-ink placeholder:text-ink-3/70 focus:outline-none"
            />
            {inputValue && (
              <button
                type="button"
                onClick={() => runSearch('')}
                aria-label="Clear search"
                className="w-9 h-9 rounded-full bg-stone/80 hover:bg-stone text-ink-2 hover:text-ink inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                <X size={16} strokeWidth={2} aria-hidden="true" />
              </button>
            )}
          </div>
        </form>

        {q && !loading && !error && (
          <p className="text-sm text-ink-2 tabular-nums" aria-live="polite">
            {results.length} {results.length === 1 ? 'result' : 'results'} for “{q}”
          </p>
        )}

        {!q && (
          <div className="flex flex-col gap-1.5 pt-2">
            <p className="text-xs font-medium text-ink-3 mb-1">Quick Links</p>
            {QUICK_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                viewTransition
                className="group inline-flex items-center gap-2.5 py-2 text-[15px] font-medium text-ink-2 hover:text-ink transition-colors w-fit"
              >
                <ArrowRight
                  size={14}
                  strokeWidth={2}
                  className="text-ink-3 group-hover:text-brand group-hover:translate-x-0.5 transition-all"
                  aria-hidden="true"
                />
                <span>{item.label}</span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Results / Curated Showcase */}
      {error ? (
        <ShopErrorTile
          title="Search couldn't complete."
          retrying={loading}
          onRetry={() => setRetryToken((tok) => tok + 1)}
        />
      ) : loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <ProductCardSkeleton key={n} variant="standard" />
          ))}
        </div>
      ) : !q ? (
        featuredProducts.length > 0 && (
          <section className="flex flex-col gap-6 pt-4">
            <h2 className="type-h3 text-ink">Popular Editions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((prod, idx) => (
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
          </section>
        )
      ) : results.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((prod, idx) => (
            <TileIn key={prod.id} index={idx}>
              <ProductCard
                product={prod}
                collection={
                  prod.collection_id ? collectionsById.get(prod.collection_id) ?? null : null
                }
                isPreviewData={isPreviewData}
                variant="standard"
                highlightQuery={q}
              />
            </TileIn>
          ))}
        </div>
      ) : (
        <div className="max-w-xl mx-auto text-center py-8 flex flex-col items-center gap-4">
          <h2 className="type-h3 text-ink">No results for “{q}”.</h2>
          <p className="text-sm text-ink-2">
            Try a different term or browse all 20 editions in the store.
          </p>
          <div className="flex items-center gap-3 pt-2">
            <Button variant="primary" to="/shop">
              Explore Store
            </Button>
            <Button variant="secondary" onClick={() => runSearch('')}>
              Clear
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
