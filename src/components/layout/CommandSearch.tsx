import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useCart } from '../../lib/cart/CartProvider';
import { searchProducts } from '../../lib/data/repository';
import { SEED_COLLECTIONS } from '../../lib/data/seed';
import type { Collection, Product } from '../../lib/data/types';
import { KINVAI_EASE, useReducedMotion } from '../../lib/motion';
import { highlightMatchSegments, pushRecentSearch } from '../../lib/search/searchHelpers';
import { PriceTag, ProductCover, Spinner } from '../primitives';

interface NavigableItem {
  key: string;
  to: string;
}

const APPLE_QUICK_LINKS = [
  { label: 'Explore the Store', to: '/shop' },
  { label: 'Marketplace Launch System', to: '/products/marketplace-launch-system' },
  { label: 'Pricing & Profit Calculator', to: '/products/pricing-margin-and-profit-calculator' },
  { label: 'Premium E-commerce UI Kit', to: '/products/premium-ecommerce-ui-kit' },
  { label: 'YouTube Documentary Blueprint', to: '/products/youtube-documentary-production-blueprint' },
] as const;

function HighlightedText({ text, query }: { text: string; query: string }) {
  const segments = highlightMatchSegments(text, query);
  return (
    <>
      {segments.map((seg, i) =>
        seg.match ? (
          <span key={`${i}-${seg.text}`} className="text-ink font-semibold">
            {seg.text}
          </span>
        ) : (
          <span key={`${i}-${seg.text}`}>{seg.text}</span>
        )
      )}
    </>
  );
}

/**
 * Apple.com-Grade Full-Width Slide-Down Search Curtain:
 * - Zero cluttered boxes, zero noisy labels, zero keyboard-hint clutter.
 * - Opens cleanly from the top with frosted pure white backdrop, oversized borderless input,
 *   serene Quick Links when empty, and instant visual matches when typing.
 */
export function CommandSearch() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const {
    commandSearchOpen,
    setCommandSearchOpen,
    collections,
    cartOpen,
    signInSheetOpen,
  } = useCart();

  const [query, setQuery] = useState('');
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const listboxId = useId();
  const titleId = useId();

  // Global keyboard shortcuts: Cmd/Ctrl+K and "/"
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandSearchOpen(!commandSearchOpen);
        return;
      }

      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !commandSearchOpen &&
        !cartOpen &&
        !signInSheetOpen
      ) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        const isEditable =
          tag === 'input' ||
          tag === 'textarea' ||
          tag === 'select' ||
          Boolean(target?.isContentEditable);
        if (!isEditable) {
          e.preventDefault();
          setCommandSearchOpen(true);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [commandSearchOpen, setCommandSearchOpen, cartOpen, signInSheetOpen]);

  // Focus & body scroll lock
  useEffect(() => {
    if (!commandSearchOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    setActiveIndex(-1);

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 30);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      previousFocusRef.current?.focus();
    };
  }, [commandSearchOpen]);

  // 110ms debounced search
  useEffect(() => {
    if (!commandSearchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setProducts([]);
      setLoading(false);
      setHasSearched(false);
      setActiveIndex(-1);
      return;
    }

    const controller = new AbortController();
    setLoading(true);

    const timer = window.setTimeout(() => {
      searchProducts(trimmed, 6, controller.signal)
        .then((res) => {
          if (controller.signal.aborted) return;
          setProducts(res.data);
          setLoading(false);
          setHasSearched(true);
          setActiveIndex(-1);
        })
        .catch(() => {
          if (controller.signal.aborted) return;
          setProducts([]);
          setLoading(false);
          setHasSearched(true);
        });
    }, 110);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, commandSearchOpen]);

  const effectiveCollections = useMemo<Collection[]>(
    () => (collections.length > 0 ? collections : SEED_COLLECTIONS),
    [collections]
  );

  const collectionsById = useMemo(
    () => new Map(effectiveCollections.map((c) => [c.id, c])),
    [effectiveCollections]
  );

  const flatItems = useMemo<NavigableItem[]>(() => {
    if (!query.trim()) {
      return APPLE_QUICK_LINKS.map((item) => ({ key: item.to, to: item.to }));
    }
    return products.map((p) => ({ key: `prod-${p.id}`, to: `/products/${p.slug}` }));
  }, [query, products]);

  const closeSearch = useCallback(() => {
    setCommandSearchOpen(false);
  }, [setCommandSearchOpen]);

  const goToResult = useCallback(
    (to: string, saveTerm?: string) => {
      const term = (saveTerm ?? query).trim();
      if (term) pushRecentSearch(term);
      setCommandSearchOpen(false);
      navigate(to);
    },
    [navigate, query, setCommandSearchOpen]
  );

  const submitFullSearch = useCallback(() => {
    const term = query.trim();
    setCommandSearchOpen(false);
    if (term) {
      pushRecentSearch(term);
      navigate(`/search?q=${encodeURIComponent(term)}`);
    } else {
      navigate('/search');
    }
  }, [navigate, query, setCommandSearchOpen]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeSearch();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (flatItems.length === 0) return;
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (flatItems.length === 0) return;
      setActiveIndex((prev) => (prev <= 0 ? flatItems.length - 1 : prev - 1));
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && flatItems[activeIndex]) {
        goToResult(flatItems[activeIndex].to);
      } else {
        submitFullSearch();
      }
    }
  };

  if (typeof document === 'undefined') return null;
  const trimmedQuery = query.trim();

  return createPortal(
    <AnimatePresence>
      {commandSearchOpen && (
        <div
          className="fixed inset-0 z-[var(--z-dialog)] flex flex-col"
          role="presentation"
        >
          {/* Quiet Luxury Frosted Blur Veil */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.24 }}
            onClick={closeSearch}
            className="fixed inset-0 bg-[#111111]/24 backdrop-blur-md"
          />

          {/* Full-Width Top Slide-Down Editorial Search Curtain */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onKeyDown={handleKeyDown}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: -24 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: -16 }}
            transition={reduced ? { duration: 0.01 } : { duration: 0.28, ease: KINVAI_EASE }}
            className="relative z-10 w-full bg-surface/98 backdrop-blur-2xl border-b border-line shadow-[0_24px_70px_rgba(17,17,17,0.10)] max-h-[88dvh] flex flex-col"
          >
            <h2 id={titleId} className="sr-only">
              Search Kinvai
            </h2>

            {/* Centered Editorial Width Container */}
            <div className="w-full max-w-[760px] mx-auto px-5 sm:px-8 pt-6 pb-8 sm:pt-10 sm:pb-12 flex flex-col gap-7 overflow-y-auto">
              {/* Oversized Borderless Search Input */}
              <div className="flex items-center gap-3.5 pb-4 border-b border-line focus-within:border-brand transition-colors">
                <Search
                  size={21}
                  strokeWidth={1.75}
                  className="text-ink-2 shrink-0"
                  aria-hidden="true"
                />
                <input
                  ref={inputRef}
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={listboxId}
                  aria-autocomplete="list"
                  placeholder="Search kinvai.com"
                  className="flex-1 min-w-0 bg-transparent font-display text-[26px] sm:text-[32px] font-semibold tracking-[-0.015em] text-ink placeholder:text-ink-3/75 focus:outline-none"
                />
                {loading && <Spinner size="sm" label="Searching" />}
                {query ? (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery('');
                      inputRef.current?.focus();
                    }}
                    aria-label="Clear search"
                    className="w-8 h-8 rounded-full bg-stone/80 hover:bg-stone text-ink-2 hover:text-ink inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <X size={15} strokeWidth={2} aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={closeSearch}
                    aria-label="Close search"
                    className="w-9 h-9 rounded-full hover:bg-stone/80 text-ink-2 hover:text-ink inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <X size={19} strokeWidth={1.75} aria-hidden="true" />
                  </button>
                )}
              </div>

              {/* Clean Results OR Apple-Style Quick Links */}
              <div id={listboxId} role="listbox" aria-label="Search suggestions">
                {!trimmedQuery ? (
                  <div className="flex flex-col gap-2">
                    <p className="text-[12px] font-medium text-ink-3 px-2 mb-1">Quick Links</p>
                    {APPLE_QUICK_LINKS.map((item, idx) => {
                      const active = idx === activeIndex;
                      return (
                        <button
                          key={item.to}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => goToResult(item.to, '')}
                          className={`group flex items-center gap-3 w-full px-2.5 py-2.5 rounded-[12px] text-left text-[15px] font-medium transition-colors cursor-pointer ${
                            active ? 'bg-page text-ink' : 'text-ink-2 hover:bg-page hover:text-ink'
                          }`}
                        >
                          <ArrowRight
                            size={14}
                            strokeWidth={2}
                            className="text-ink-3 group-hover:text-brand group-hover:translate-x-0.5 transition-all shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ) : products.length === 0 && hasSearched && !loading ? (
                  <div className="py-6 px-2 flex flex-col items-start gap-3">
                    <p className="text-[15px] text-ink-2">
                      No results for “<span className="text-ink font-medium">{trimmedQuery}</span>”.
                    </p>
                    <button
                      type="button"
                      onClick={() => goToResult('/shop', '')}
                      className="text-sm font-medium text-brand hover:text-brand-deep transition-colors cursor-pointer"
                    >
                      Explore all editions →
                    </button>
                  </div>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    {products.map((prod, idx) => {
                      const active = idx === activeIndex;
                      const col = prod.collection_id ? collectionsById.get(prod.collection_id) ?? null : null;
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          role="option"
                          aria-selected={active}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => goToResult(`/products/${prod.slug}`)}
                          className={`group flex items-center gap-4 w-full p-2.5 rounded-[14px] text-left transition-colors cursor-pointer ${
                            active ? 'bg-page' : 'hover:bg-page/80'
                          }`}
                        >
                          <div className="w-14 shrink-0 overflow-hidden rounded-[9px] bg-stone">
                            <ProductCover
                              product={prod}
                              collection={col}
                              ratio="4/3"
                              size="sm"
                              className="rounded-[9px]"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="block text-[15px] text-ink-2 group-hover:text-ink truncate">
                              <HighlightedText text={prod.name} query={trimmedQuery} />
                            </span>
                            {col && (
                              <span className="block text-xs text-ink-3 truncate mt-0.5">
                                {col.name}
                              </span>
                            )}
                          </div>
                          <PriceTag cents={prod.price_cents} size="sm" />
                        </button>
                      );
                    })}

                    {products.length > 0 && (
                      <div className="pt-3 mt-1 border-t border-line flex justify-end">
                        <button
                          type="button"
                          onClick={submitFullSearch}
                          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-brand hover:text-brand-deep transition-colors cursor-pointer"
                        >
                          <span>See all results</span>
                          <ArrowRight size={14} strokeWidth={2} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
