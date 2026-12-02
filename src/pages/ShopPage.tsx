import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { EmptyCatalogueBanner } from '../components/layout/EmptyCatalogueBanner';
import { ProductCard } from '../components/layout/ProductCard';
import { Breadcrumb, Button, ProductCover, PriceTag } from '../components/primitives';
import { ShopErrorTile } from '../components/shop/ShopErrorTile';
import { ShopFilterBar } from '../components/shop/ShopFilterBar';
import { ShopProductGrid } from '../components/shop/ShopProductGrid';
import { useCart } from '../lib/cart/CartProvider';
import { getProducts } from '../lib/data/repository';
import { SEED_COLLECTIONS } from '../lib/data/seed';
import type { Collection, PaginatedProductsResult, Product } from '../lib/data/types';
import { orderCanonicalCollections } from '../lib/home/homeHelpers';
import { useLanguage } from '../lib/i18n/LanguageProvider';
import { usePageMeta } from '../lib/seo/usePageMeta';
import {
  countActiveFilters,
  extractFacetOptions,
  parseShopFilters,
  priceRangeToCents,
  serializeShopFilters,
  SHOP_PAGE_SIZE,
  toProductQueryParams,
  type ShopFilterState,
} from '../lib/shop/shopFilters';

export function ShopPage() {
  const { t } = useLanguage();
  usePageMeta({
    title: 'Catalog — Kinvai',
    description:
      'Commercial spreadsheets, production blueprints, worldbuilding atlases, and modular UI architectures by Arkvoid Inc.',
  });

  const [searchParams, setSearchParams] = useSearchParams();
  const { collections: liveCollections, catalogueProducts } = useCart();

  const filterState = useMemo(() => parseShopFilters(searchParams), [searchParams]);

  const orderedCollections: Collection[] = useMemo(() => {
    const src = liveCollections.length > 0 ? liveCollections : SEED_COLLECTIONS;
    return orderCanonicalCollections(src);
  }, [liveCollections]);

  const collectionsById = useMemo(
    () => new Map(orderedCollections.map((c) => [c.id, c])),
    [orderedCollections]
  );

  const selectedCollectionObj = useMemo(
    () => orderedCollections.find((c) => c.slug === filterState.collection) ?? null,
    [orderedCollections, filterState.collection]
  );

  const [result, setResult] = useState<PaginatedProductsResult | null>(null);
  const [displayedItems, setDisplayedItems] = useState<Product[]>([]);
  const [loadedUpToPage, setLoadedUpToPage] = useState<number>(filterState.page);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [retryToken, setRetryToken] = useState(0);

  const filterKey = useMemo(() => {
    const { page: _p, ...rest } = filterState;
    return JSON.stringify(rest);
  }, [filterState]);

  // Primary query (1 query for page + exact count when collectionId is known)
  useEffect(() => {
    let active = true;
    setLoading(true);

    const params = toProductQueryParams(filterState, {
      collectionId:
        liveCollections.length > 0 ? selectedCollectionObj?.id : undefined,
      pageSize: SHOP_PAGE_SIZE,
    });

    getProducts(params)
      .then((res) => {
        if (!active) return;
        setResult(res);
        setDisplayedItems(res.items);
        setLoadedUpToPage(res.page);
        setLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        setResult({
          items: [],
          total: 0,
          page: filterState.page,
          pageSize: SHOP_PAGE_SIZE,
          totalPages: 1,
          source: 'empty',
          isPreviewData: false,
          error: err instanceof Error ? err.message : 'Could not load products.',
        });
        setDisplayedItems([]);
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [
    filterState,
    liveCollections.length,
    selectedCollectionObj?.id,
    retryToken,
  ]);

  const applyFilterState = useCallback(
    (next: ShopFilterState) => {
      const nextParams = serializeShopFilters(next);
      setSearchParams(nextParams, { preventScrollReset: true });
    },
    [setSearchParams]
  );

  const handleClearAll = useCallback(() => {
    setSearchParams(new URLSearchParams(), { preventScrollReset: true });
  }, [setSearchParams]);

  const handleLoadMore = async () => {
    if (!result || loadedUpToPage >= result.totalPages || loadingMore) return;
    const nextPage = loadedUpToPage + 1;
    setLoadingMore(true);
    try {
      const params = toProductQueryParams(
        { ...filterState, page: nextPage },
        {
          collectionId:
            liveCollections.length > 0 ? selectedCollectionObj?.id : undefined,
          pageSize: SHOP_PAGE_SIZE,
        }
      );
      const nextRes = await getProducts(params);
      if (!nextRes.error) {
        setDisplayedItems((prev) => {
          const seen = new Set(prev.map((p) => p.id));
          const merged = [...prev];
          for (const item of nextRes.items) {
            if (!seen.has(item.id)) {
              seen.add(item.id);
              merged.push(item);
            }
          }
          return merged;
        });
        setLoadedUpToPage(nextPage);
        setResult(nextRes);
      }
    } finally {
      setLoadingMore(false);
    }
  };

  const buildPageHref = useCallback(
    (pageNum: number) => {
      const sp = serializeShopFilters({ ...filterState, page: pageNum });
      const qs = sp.toString();
      return qs ? `/shop?${qs}` : '/shop';
    },
    [filterState]
  );

  const handlePageSelect = useCallback(
    (pageNum: number) => {
      applyFilterState({ ...filterState, page: pageNum });
    },
    [applyFilterState, filterState]
  );

  // Estimate live count in Mobile Sheet when catalogueProducts is populated
  const estimateDraftCount = useCallback(
    (draft: ShopFilterState): number | null => {
      if (catalogueProducts.length === 0) return null;
      const { priceMin, priceMax } = priceRangeToCents(draft.priceRange);
      const colObj = draft.collection
        ? orderedCollections.find((c) => c.slug === draft.collection)
        : null;

      return catalogueProducts.filter((p) => {
        if (draft.collection && colObj && p.collection_id !== colObj.id) return false;
        if (
          draft.formats.length > 0 &&
          !draft.formats.some((f) =>
            p.file_formats.some((pf) => pf.toLowerCase() === f.toLowerCase())
          )
        ) {
          return false;
        }
        if (
          draft.tags.length > 0 &&
          !draft.tags.some((t) =>
            p.tags.some((pt) => pt.toLowerCase() === t.toLowerCase())
          )
        ) {
          return false;
        }
        if (typeof priceMin === 'number' && p.price_cents < priceMin) return false;
        if (typeof priceMax === 'number' && p.price_cents > priceMax) return false;
        return true;
      }).length;
    },
    [catalogueProducts, orderedCollections]
  );

  const facets = useMemo(
    () => extractFacetOptions(catalogueProducts.length > 0 ? catalogueProducts : displayedItems),
    [catalogueProducts, displayedItems]
  );

  const activeFilterCount = countActiveFilters(filterState);
  const hasFilters = activeFilterCount > 0;
  const totalCount = result?.total ?? 0;

  // Featured spotlight for the Promax-inspired right-hand editorial entrance tile
  const spotlightProduct = useMemo(() => {
    const pool = catalogueProducts.length > 0 ? catalogueProducts : displayedItems;
    return (
      pool.find((p) => p.is_featured) ??
      pool[0] ??
      null
    );
  }, [catalogueProducts, displayedItems]);

  const spotlightCollection = spotlightProduct?.collection_id
    ? collectionsById.get(spotlightProduct.collection_id) ?? null
    : null;

  // Three real product suggestions for empty filter state
  const emptySuggestions = useMemo(() => {
    return catalogueProducts.slice(0, 3);
  }, [catalogueProducts]);

  return (
    <div className="kv-container py-5 sm:py-8 lg:py-10 flex flex-col gap-7 sm:gap-9">
      {/* ==================== QUIET LUXURY CATALOGUE ENTRANCE ==================== */}
      <section aria-labelledby="shop-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 rounded-[20px] bg-surface border border-line shadow-[var(--shadow-card)] p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div className="flex flex-col gap-4">
            <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: t('nav.store') }]} />

            <h1
              id="shop-heading"
              className="font-display text-[clamp(2.25rem,4.6vw,3.5rem)] font-semibold text-ink leading-[1.03] tracking-[-0.025em]"
            >
              {t('shop.title')}{' '}
              <span className="block italic font-normal text-ink-2 mt-1">
                {t('shop.titleAccent')}
              </span>
            </h1>

            <p className="type-body text-ink-2 max-w-[48ch]">{t('shop.subtitle')}</p>
          </div>

          <div className="flex flex-col gap-4 pt-5 border-t border-line">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-ink-2">
              Instant Private Download · Native Editable Files · Lifetime Single Licence · Verified USD Checkout
            </p>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <p className="font-mono text-xs uppercase tracking-[0.08em] text-ink tabular-nums">
                {loading
                  ? 'Loading catalogue…'
                  : `${totalCount} ${totalCount === 1 ? 'edition' : 'editions'}${
                      hasFilters ? ' matching filters' : ' ready to acquire'
                    }`}
              </p>
              <Link
                to="/collections"
                viewTransition
                className="inline-flex items-center gap-1.5 text-sm font-medium text-ink hover:text-brand transition-colors"
              >
                <span>Browse by discipline</span>
                <ArrowUpRight size={15} strokeWidth={1.85} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {/* Right 5 cols: Editorial Spotlight Edition */}
        <div className="lg:col-span-5 rounded-[20px] bg-stone border border-line p-5 sm:p-6 flex flex-col justify-between gap-4">
          {spotlightProduct ? (
            <>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-brand font-medium">
                  Editor&apos;s pick
                </span>
                <PriceTag cents={spotlightProduct.price_cents} size="md" />
              </div>

              <Link
                to={`/products/${spotlightProduct.slug}`}
                viewTransition
                className="group rounded-[14px] bg-surface border border-line p-3.5 flex flex-col gap-3.5 hover:border-ink/30 transition-colors kv-press"
              >
                <ProductCover
                  product={spotlightProduct}
                  collection={spotlightCollection}
                  ratio="4/3"
                  size="sm"
                  priority
                  className="rounded-[10px]"
                />
                <div className="flex items-end justify-between gap-3 px-0.5">
                  <div className="min-w-0 flex-1 flex flex-col gap-1">
                    {spotlightCollection && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-ink-2">
                        {spotlightCollection.name}
                      </span>
                    )}
                    <p className="font-display text-[20px] font-semibold text-ink leading-[1.15] line-clamp-1 group-hover:text-brand transition-colors">
                      {spotlightProduct.name}
                    </p>
                    {spotlightProduct.tagline && (
                      <p className="text-xs text-ink-2 line-clamp-1">
                        {spotlightProduct.tagline}
                      </p>
                    )}
                  </div>
                  <span
                    aria-hidden="true"
                    className="w-9 h-9 rounded-full bg-brand text-white inline-flex items-center justify-center shrink-0 group-hover:bg-brand-deep transition-colors"
                  >
                    <ArrowUpRight size={16} strokeWidth={1.85} className="kv-arrow-icon" />
                  </span>
                </div>
              </Link>

              <div className="flex items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.07em] text-ink-2 px-0.5">
                <span>1 licence · Instant download</span>
                <span>{spotlightProduct.sku}</span>
              </div>
            </>
          ) : (
            <div className="flex flex-col justify-between gap-4 h-full">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-brand font-medium">
                  Four disciplines
                </span>
                <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2">
                  USD · Instant
                </span>
              </div>

              <div className="rounded-[14px] bg-surface border border-line p-5 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="font-display text-xl font-semibold text-ink">Browse by discipline</p>
                  <p className="text-xs text-ink-2 mt-1 leading-relaxed">
                    Every downloadable system is grouped into one of four focused editions.
                  </p>
                </div>

                <div className="flex flex-col divide-y divide-line border-t border-line">
                  {orderedCollections.map((col, idx) => (
                    <Link
                      key={col.slug}
                      to={`/collections/${col.slug}`}
                      viewTransition
                      className="group py-2.5 flex items-center justify-between gap-3 text-ink hover:text-brand transition-colors"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span className="font-mono text-[11px] text-ink-2 pt-0.5 tabular-nums">
                          0{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <span className="block text-sm font-semibold truncate">{col.name}</span>
                          {col.tagline && (
                            <span className="block text-xs text-ink-2 truncate mt-0.5">
                              {col.tagline}
                            </span>
                          )}
                        </div>
                      </div>
                      <ArrowUpRight size={15} strokeWidth={1.75} className="shrink-0 text-ink-2 group-hover:text-ink" />
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ==================== STICKY FILTER BAR (DESKTOP) & RAIL/SHEET (MOBILE) ==================== */}
      <ShopFilterBar
        state={filterState}
        collections={orderedCollections}
        availableFormats={facets.formats}
        availableTags={facets.tags}
        totalCount={totalCount}
        loading={loading}
        onChange={applyFilterState}
        onClearAll={handleClearAll}
        estimateCount={estimateDraftCount}
      />

      {/* ==================== RESULTS / ERROR / EMPTY STATES ==================== */}
      {result?.error ? (
        <ShopErrorTile
          retrying={loading}
          onRetry={() => setRetryToken((t) => t + 1)}
        />
      ) : !loading && displayedItems.length === 0 ? (
        result?.source === 'empty' && !hasFilters ? (
          <EmptyCatalogueBanner />
        ) : (
          <div className="flex flex-col gap-8">
            <div className="rounded-[20px] bg-surface border border-line p-8 sm:p-12 text-center flex flex-col items-center gap-4">
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-brand font-medium">
                No matches
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-ink max-w-[26ch]">
                Nothing matched. Try fewer words or browse a discipline.
              </h2>
              <p className="text-sm text-ink-2 max-w-[44ch]">
                Remove a format or price filter, or reset to explore every published system.
              </p>
              <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                <Button variant="primary" onClick={handleClearAll}>
                  Clear filters
                </Button>
                <Button variant="secondary" to="/collections">
                  Browse disciplines
                </Button>
              </div>
            </div>

            {emptySuggestions.length > 0 && (
              <div className="flex flex-col gap-4">
                <span className="type-label text-ink-2">Suggested systems</span>
                <div className="grid grid-cols-1 min-[340px]:grid-cols-2 lg:grid-cols-3 gap-4">
                  {emptySuggestions.map((prod) => (
                    <ProductCard
                      key={prod.id}
                      product={prod}
                      collection={
                        prod.collection_id ? collectionsById.get(prod.collection_id) ?? null : null
                      }
                      isPreviewData={Boolean(result?.isPreviewData)}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      ) : (
        <ShopProductGrid
          items={displayedItems}
          collectionsById={collectionsById}
          isPreviewData={Boolean(result?.isPreviewData)}
          loading={loading}
          loadingMore={loadingMore}
          gridKey={`${filterKey}-p${filterState.page}`}
          page={filterState.page}
          totalPages={result?.totalPages ?? 1}
          total={totalCount}
          canLoadMore={loadedUpToPage < (result?.totalPages ?? 1)}
          onLoadMore={handleLoadMore}
          buildPageHref={buildPageHref}
          onPageSelect={handlePageSelect}
          enableWideRhythm
        />
      )}
    </div>
  );
}
