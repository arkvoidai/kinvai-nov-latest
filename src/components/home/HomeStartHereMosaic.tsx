import { useRef, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { useCart } from '../../lib/cart/CartProvider';
import { formatPrice } from '../../lib/data/format';
import type { Collection, Product } from '../../lib/data/types';
import { selectMosaicProducts } from '../../lib/home/homeHelpers';
import { useLanguage } from '../../lib/i18n/LanguageProvider';
import { ProductCover, useToast } from '../primitives';

export interface HomeStartHereMosaicProps {
  featured: Product[];
  allProducts: Product[];
  collectionsById: Map<string, Collection>;
}

/**
 * Section 2 — Quiet Luxury Horizontal Exhibition Shelf:
 * Swipeable edge-to-edge card shelf on mobile, refined chevron glide controls on desktop.
 * Crisp #FFFFFF surfaces framed in #EAE7E1 borders with #6D001A discipline callouts.
 */
export function HomeStartHereMosaic({
  featured,
  allProducts,
  collectionsById,
}: HomeStartHereMosaicProps) {
  const { addToCart, removeFromCart, isInCart, isOwnedProduct, setCartOpen } = useCart();
  const { t } = useLanguage();
  const { toast } = useToast();
  const railRef = useRef<HTMLDivElement>(null);

  const items = selectMosaicProducts(featured, allProducts, 6);
  if (items.length === 0) return null;

  const scrollRail = (direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const distance = Math.min(el.clientWidth * 0.8, 440);
    el.scrollBy({ left: direction * distance, behavior: 'smooth' });
  };

  const handleQuickAdd = (prod: Product, e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOwnedProduct(prod.id)) {
      toast({
        title: 'Already in your library',
        description: 'Open Account to download your files anytime.',
      });
      return;
    }
    if (isInCart(prod.id)) {
      setCartOpen(true);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart(prod, false, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    toast({
      title: `Added ${prod.name}`,
      description: '1 licence · Lifetime access',
      tone: 'success',
      undoLabel: 'Undo',
      onUndo: () => removeFromCart(prod.id),
    });
  };

  return (
    <section aria-labelledby="home-latest-heading" className="flex flex-col gap-6 sm:gap-8 overflow-x-clip">
      {/* Editorial Two-Tone Shelf Headline + Desktop Glide Controls */}
      <div className="kv-container flex items-end justify-between gap-4">
        <h2
          id="home-latest-heading"
          className="font-display font-semibold text-[30px] sm:text-[40px] lg:text-[46px] tracking-[-0.02em] leading-[1.06] text-ink max-w-[26ch]"
        >
          {t('home.latestEyebrow')}.{' '}
          <span className="italic font-medium text-ink-2">{t('home.latestTitle')}</span>
        </h2>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => scrollRail(-1)}
            aria-label="Scroll editions left"
            className="w-10 h-10 rounded-full bg-surface border border-line hover:border-brand/40 text-ink-2 hover:text-brand inline-flex items-center justify-center transition-colors cursor-pointer kv-press"
          >
            <ChevronLeft size={18} strokeWidth={1.8} />
          </button>
          <button
            type="button"
            onClick={() => scrollRail(1)}
            aria-label="Scroll editions right"
            className="w-10 h-10 rounded-full bg-surface border border-line hover:border-brand/40 text-ink-2 hover:text-brand inline-flex items-center justify-center transition-colors cursor-pointer kv-press"
          >
            <ChevronRight size={18} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      {/* Horizontal Edge-Aligned Exhibition Rail */}
      <div
        ref={railRef}
        className="flex items-stretch gap-4 sm:gap-6 overflow-x-auto kv-scroll-snap px-5 sm:px-8 lg:px-[max(44px,calc((100vw-1320px)/2+44px))] pb-4 pt-1"
      >
        {items.map((prod, idx) => {
          const col = prod.collection_id ? collectionsById.get(prod.collection_id) ?? null : null;
          const inCart = isInCart(prod.id);

          return (
            <article
              key={prod.id}
              className="group snap-start shrink-0 w-[82vw] max-w-[350px] sm:w-[372px] lg:w-[400px] rounded-[18px] bg-surface border border-line hover:border-line-strong shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-float)] hover:-translate-y-0.5 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] overflow-hidden flex flex-col justify-between"
            >
              {/* Top Editorial Copy Header */}
              <div className="p-6 sm:p-7 pb-5 flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.1em] text-brand">
                    {col?.name || 'Kinvai Edition'}
                  </span>
                  <span className="font-mono text-[10.5px] text-ink-2">
                    {prod.file_formats.slice(0, 2).join(' · ')}
                  </span>
                </div>

                <Link
                  to={`/products/${prod.slug}`}
                  viewTransition
                  className="font-display text-[25px] sm:text-[27px] font-semibold tracking-[-0.015em] leading-[1.1] text-ink group-hover:text-brand transition-colors line-clamp-2 mt-0.5"
                >
                  {prod.name}
                </Link>

                {prod.tagline && (
                  <p className="text-[13.5px] text-ink-2 line-clamp-2 leading-relaxed mt-0.5">
                    {prod.tagline}
                  </p>
                )}

                <div className="flex items-center justify-between gap-3 pt-3.5 mt-1 border-t border-line/70">
                  <span className="text-[15px] font-semibold text-ink tabular-nums">
                    {formatPrice(prod.price_cents)}
                  </span>

                  <button
                    type="button"
                    onClick={(e) => handleQuickAdd(prod, e)}
                    className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[12.5px] font-medium transition-colors cursor-pointer kv-press ${
                      inCart
                        ? 'bg-stone text-ink border border-line-strong'
                        : 'bg-ink text-white hover:bg-brand'
                    }`}
                  >
                    {inCart ? (
                      <>
                        <Check size={13} strokeWidth={2.2} className="text-success" />
                        <span>{t('card.inBag')}</span>
                      </>
                    ) : (
                      <>
                        <Plus size={13} strokeWidth={2.2} />
                        <span>{t('card.addToBag')}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Bottom Full-Bleed Studio Photograph */}
              <Link
                to={`/products/${prod.slug}`}
                viewTransition
                tabIndex={-1}
                aria-hidden="true"
                className="block overflow-hidden bg-stone border-t border-line/60"
              >
                <div className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]">
                  <ProductCover
                    product={prod}
                    collection={col}
                    ratio="4/3"
                    size="md"
                    priority={idx < 3}
                    className="rounded-none"
                  />
                </div>
              </Link>
            </article>
          );
        })}
      </div>
    </section>
  );
}
