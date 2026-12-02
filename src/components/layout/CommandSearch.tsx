import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { CornerDownLeft, Search, X } from 'lucide-react';
import { useCart } from '../../lib/cart/CartProvider';
import { isSupabaseConfigured } from '../../lib/config';
import { searchProducts } from '../../lib/data/repository';
import type { Product } from '../../lib/data/types';
import { useReducedMotion } from '../../lib/motion';
import {
  clearRecentSearches,
  filterSearchActions,
  filterSearchPages,
  pushRecentSearch,
  readRecentSearches,
  searchLocalCollections,
  searchLocalTools,
} from '../../lib/search/searchHelpers';
import { KbdHint } from '../primitives';
import { CommandSearchResults, type PaletteOption } from './CommandSearchResults';

/**
 * Global Command Search palette (Cmd/Ctrl+K or "/").
 * 640px centered modal on desktop; full-height sheet on phones.
 */
export function CommandSearch() {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const { commandSearchOpen, setCommandSearchOpen, setCartOpen } = useCart();

  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [recent, setRecent] = useState<string[]>([]);
  const [remoteProducts, setRemoteProducts] = useState<Product[]>([]);
  const [remoteLoading, setRemoteLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  const closePalette = useCallback(() => {
    setCommandSearchOpen(false);
  }, [setCommandSearchOpen]);

  useEffect(() => {
    const onGlobalKey = (e: globalThis.KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandSearchOpen(!commandSearchOpen);
        return;
      }
      if (e.key === '/' && !commandSearchOpen) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName?.toLowerCase();
        if (
          tag === 'input' ||
          tag === 'textarea' ||
          tag === 'select' ||
          target?.isContentEditable
        ) {
          return;
        }
        e.preventDefault();
        setCommandSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [commandSearchOpen, setCommandSearchOpen]);

  useEffect(() => {
    if (!commandSearchOpen) return;
    setRecent(readRecentSearches());
    setActiveIndex(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 30);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(id);
      document.body.style.overflow = prevOverflow;
    };
  }, [commandSearchOpen]);

  useEffect(() => {
    if (!commandSearchOpen) return;
    const trimmed = query.trim();
    if (!trimmed || !isSupabaseConfigured()) {
      setRemoteProducts([]);
      setRemoteLoading(false);
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setRemoteLoading(true);
      try {
        const res = await searchProducts(trimmed, 6, controller.signal);
        if (!controller.signal.aborted) {
          setRemoteProducts(res.data.slice(0, 6));
        }
      } catch {
        if (!controller.signal.aborted) setRemoteProducts([]);
      } finally {
        if (!controller.signal.aborted) setRemoteLoading(false);
      }
    }, 120);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [commandSearchOpen, query]);

  const navigateWithQuery = useCallback(
    (to: string) => {
      if (query.trim()) {
        setRecent(pushRecentSearch(query.trim()));
      }
      closePalette();
      navigate(to);
    },
    [query, closePalette, navigate]
  );

  const options = useMemo<PaletteOption[]>(() => {
    const list: PaletteOption[] = [];

    if (query.trim() && remoteProducts.length > 0) {
      for (const prod of remoteProducts) {
        list.push({
          id: `remote-${prod.id}`,
          group: 'Tools',
          title: prod.name,
          subtitle: prod.tagline || prod.short_description || 'Private Kinvai tool',
          priceCents: prod.price_cents,
          iconSlug: prod.slug,
          onSelect: () => navigateWithQuery(`/products/${prod.slug}`),
        });
      }
    } else {
      const matchedTools = searchLocalTools(query, query.trim() ? 6 : 4);
      for (const tool of matchedTools) {
        list.push({
          id: `tool-${tool.slug}`,
          group: 'Tools',
          title: tool.name,
          subtitle: tool.headline,
          priceCents: tool.priceCents,
          iconSlug: tool.slug,
          onSelect: () => navigateWithQuery(`/products/${tool.fallbackSlug}`),
        });
      }
    }

    for (const col of searchLocalCollections(query)) {
      list.push({
        id: `col-${col.slug}`,
        group: 'Collections',
        title: col.name,
        subtitle: col.headline,
        onSelect: () => navigateWithQuery(`/collections/${col.slug}`),
      });
    }

    for (const page of filterSearchPages(query)) {
      list.push({
        id: page.id,
        group: 'Pages',
        title: page.title,
        subtitle: page.description,
        onSelect: () => navigateWithQuery(page.to),
      });
    }

    for (const act of filterSearchActions(query)) {
      list.push({
        id: act.id,
        group: 'Actions',
        title: act.title,
        subtitle: act.description,
        onSelect: () => {
          closePalette();
          if (act.action === 'open-bag') setCartOpen(true);
          else if (act.action === 'open-pass') navigate('/pass');
          else if (act.action === 'open-saved') navigate('/saved');
          else if (act.action === 'open-account') navigate('/account');
          else if (act.action === 'open-design') navigate('/design');
        },
      });
    }

    return list;
  }, [query, remoteProducts, navigateWithQuery, closePalette, setCartOpen, navigate]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, options.length]);

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      closePalette();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (options.length > 0) setActiveIndex((prev) => (prev + 1) % options.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (options.length > 0) {
        setActiveIndex((prev) => (prev - 1 + options.length) % options.length);
      }
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (options[activeIndex]) {
        options[activeIndex].onSelect();
      } else if (query.trim()) {
        navigateWithQuery(`/search?q=${encodeURIComponent(query.trim())}`);
      }
    }
  };

  return (
    <AnimatePresence>
      {commandSearchOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Search Kinvai"
          className="fixed inset-0 z-[var(--z-dialog)] flex items-start justify-center md:pt-[10vh] md:px-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.15 }}
            onClick={closePalette}
            className="fixed inset-0 bg-ink/35 backdrop-blur-xs"
          />

          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.985 }}
            transition={{ duration: reduced ? 0.01 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 w-full h-dvh md:h-auto md:max-h-[76dvh] md:max-w-[640px] bg-surface md:rounded-[20px] border-hairline md:border shadow-[var(--shadow-pop)] flex flex-col overflow-hidden"
          >
            <div className="flex items-center gap-3 px-4 h-[58px] border-b border-hairline shrink-0">
              <Search size={18} strokeWidth={1.9} className="text-ink-2 shrink-0" aria-hidden="true" />
              <input
                ref={inputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search tools, collections, pages, or actions"
                aria-label="Search tools, collections, pages, or actions"
                className="flex-1 min-w-0 bg-transparent text-[15.5px] text-ink placeholder:text-ink-3 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear query"
                  className="w-9 h-9 rounded-full inline-flex items-center justify-center text-ink-2 hover:text-ink hover:bg-sunken transition-colors cursor-pointer"
                >
                  <X size={16} strokeWidth={1.9} aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={closePalette}
                aria-label="Close search"
                className="inline-flex items-center justify-center min-h-[36px] px-2 rounded-[10px] hover:bg-sunken transition-colors cursor-pointer"
              >
                <KbdHint>Esc</KbdHint>
              </button>
            </div>

            <div className="sr-only" aria-live="polite" aria-atomic="true">
              {remoteLoading
                ? 'Searching...'
                : `${options.length} ${options.length === 1 ? 'result' : 'results'} available.`}
            </div>

            <CommandSearchResults
              query={query}
              recent={recent}
              options={options}
              activeIndex={activeIndex}
              onSelectQuery={setQuery}
              onClearRecent={() => {
                clearRecentSearches();
                setRecent([]);
              }}
              onHoverIndex={setActiveIndex}
            />

            <div className="hidden md:flex items-center justify-between px-4 py-2.5 border-t border-hairline bg-surface-2 text-xs text-ink-2 shrink-0">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <KbdHint>↑↓</KbdHint> Move
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <KbdHint>
                    <CornerDownLeft size={11} aria-hidden="true" />
                  </KbdHint>{' '}
                  Open
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <KbdHint>Esc</KbdHint> Close
                </span>
              </div>
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => navigateWithQuery(`/search?q=${encodeURIComponent(query.trim())}`)}
                  className="font-medium text-accent-deep hover:underline cursor-pointer"
                >
                  See all results for “{query.trim()}”
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
