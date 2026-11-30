import { useState, type MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { Check, Eye, FolderCheck, Heart, Plus } from 'lucide-react';
import { useCart } from '../../lib/cart/CartProvider';
import { useLanguage } from '../../lib/i18n/LanguageProvider';
import type { Collection, Product } from '../../lib/data/types';
import { getProductCoverTransitionName } from '../../lib/product/productHelpers';
import { highlightMatchSegments } from '../../lib/search/searchHelpers';
import { IconButton, PriceTag, ProductCover, Skeleton, useToast } from '../primitives';
import { ProductQuickView } from './ProductQuickView';

export type ProductCardVariant = 'standard' | 'wide' | 'compact' | 'feature';

export interface ProductCardProps {
  product: Product;
  collection?: Collection | null;
  isPreviewData?: boolean;
  variant?: ProductCardVariant;
  highlightQuery?: string;
  priority?: boolean;
  enableViewTransition?: boolean;
  className?: string;
}

function HighlightedText({ text, query }: { text: string; query?: string }) {
  if (!query || !query.trim()) return <>{text}</>;
  const segments = highlightMatchSegments(text, query);
  return (
    <>
      {segments.map((seg, i) =>
        seg.match ? (
          <mark
            key={i}
            className="bg-brand-soft text-brand-ink rounded-[4px] px-0.5 font-semibold"
          >
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </>
  );
}

/**
 * Industrial-Luxury Editorial ProductCard across Home, Store, Editions, Search, and Saved views.
 * Gallery white plinth, crisp Carbon Obsidian primary action with Signal Vermilion hover patina.
 */
export function ProductCard({
  product,
  collection,
  variant = 'standard',
  highlightQuery,
  priority = false,
  enableViewTransition = true,
  className = '',
}: ProductCardProps) {
  const {
    addToCart,
    removeFromCart,
    isInCart,
    isOwnedProduct,
    isSaved,
    toggleSaved,
    setCartOpen,
  } = useCart();
  const { t } = useLanguage();
  const { toast } = useToast();
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const saved = isSaved(product.id);
  const inCart = isInCart(product.id);
  const owned = isOwnedProduct(product.id);

  const formatsLine = product.file_formats.slice(0, 3).join(' · ');
  const featureIncludes = product.includes.slice(0, 3);
  const productHref = `/products/${product.slug}`;
  const coverTransitionStyle = enableViewTransition
    ? { viewTransitionName: getProductCoverTransitionName(product.slug) }
    : undefined;

  const handleSave = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    const next = toggleSaved(product.id);
    toast({
      title: next ? `Saved ${product.name}` : 'Removed from saved',
      undoLabel: 'Undo',
      onUndo: () => toggleSaved(product.id),
    });
  };

  const handleAdd = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (inCart) {
      setCartOpen(true);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    addToCart(product, false, {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
    toast({
      title: `Added ${product.name}`,
      description: '1 licence · Lifetime access',
      tone: 'success',
      undoLabel: 'Undo',
      onUndo: () => removeFromCart(product.id),
    });
  };

  const renderActions = (compactMode = false) => (
    <div
      className={`relative z-10 flex items-center gap-2 ${
        compactMode ? 'flex-wrap' : 'w-full'
      }`}
    >
      {owned ? (
        <Link
          to="/account"
          viewTransition
          onClick={(e) => e.stopPropagation()}
          className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-success-bg text-success border border-success/25 font-medium hover:opacity-90 transition-opacity kv-press ${
            compactMode
              ? 'min-h-[36px] px-3 text-xs'
              : 'min-h-[40px] px-4 text-[13px] flex-1'
          }`}
        >
          <FolderCheck size={14} strokeWidth={1.85} aria-hidden="true" />
          <span className="truncate">{t('card.inLibrary')}</span>
        </Link>
      ) : (
        <button
          type="button"
          onClick={handleAdd}
          className={`inline-flex items-center justify-center gap-1.5 rounded-full font-medium transition-colors kv-press cursor-pointer focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 ${
            inCart
              ? 'bg-stone text-ink border border-line-strong hover:border-ink/35'
              : 'bg-ink text-white border border-ink hover:bg-brand hover:border-brand'
          } ${
            compactMode
              ? 'min-h-[36px] px-3 text-xs'
              : 'min-h-[40px] px-4 text-[13px] flex-1'
          }`}
        >
          {inCart ? (
            <>
              <Check size={14} strokeWidth={2.2} className="text-success shrink-0" aria-hidden="true" />
              <span className="truncate">{t('card.inBag')}</span>
            </>
          ) : (
            <>
              <Plus size={14} strokeWidth={2.2} className="shrink-0" aria-hidden="true" />
              <span className="truncate">{t('card.addToBag')}</span>
            </>
          )}
        </button>
      )}

      <Link
        to={productHref}
        viewTransition
        onClick={(e) => e.stopPropagation()}
        className={`inline-flex items-center justify-center rounded-full bg-transparent text-ink border border-line-strong hover:bg-stone font-medium transition-colors kv-press shrink-0 focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 ${
          compactMode
            ? 'min-h-[36px] px-3.5 text-xs'
            : 'min-h-[40px] px-4 text-[13px]'
        }`}
      >
        {t('card.details')}
      </Link>
    </div>
  );

  /* -------------------- COMPACT VARIANT -------------------- */
  if (variant === 'compact') {
    return (
      <article
        className={`group/card relative flex items-center gap-3.5 rounded-[14px] bg-surface border border-line hover:border-line-strong p-3 transition-colors duration-200 kv-bento-tile ${className}`}
        data-variant="compact"
      >
        <div
          className="w-[76px] sm:w-[88px] shrink-0 overflow-hidden rounded-[10px]"
          style={coverTransitionStyle}
        >
          <ProductCover
            product={product}
            collection={collection}
            ratio="4/3"
            size="sm"
            priority={priority}
            className="rounded-[10px]"
          />
        </div>

        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              {collection && (
                <span className="block font-mono text-[10px] uppercase tracking-[0.06em] text-ink-3 truncate">
                  {collection.name}
                </span>
              )}
              <h3 className="text-sm sm:text-[15px] font-display font-semibold text-ink leading-snug line-clamp-2 mt-0.5">
                <Link
                  to={productHref}
                  viewTransition
                  className="inline relative after:content-[''] after:absolute after:inset-0 after:z-0 focus-visible:outline-2 focus-visible:outline-brand rounded-[4px]"
                >
                  <HighlightedText text={product.name} query={highlightQuery} />
                </Link>
              </h3>
            </div>

            <div className="relative z-10 shrink-0">
              <IconButton
                label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                icon={
                  <Heart
                    size={15}
                    strokeWidth={1.75}
                    className={saved ? 'fill-brand text-brand' : ''}
                  />
                }
                size="sm"
                onClick={handleSave}
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <PriceTag cents={product.price_cents} size="sm" />
            {renderActions(true)}
          </div>
        </div>
      </article>
    );
  }

  /* -------------------- FEATURE VARIANT -------------------- */
  if (variant === 'feature') {
    return (
      <article
        className={`group/card relative rounded-[18px] bg-surface border border-line p-5 sm:p-7 lg:p-8 kv-bento-tile ${className}`}
        data-variant="feature"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-10 items-center">
          <div className="md:col-span-6 relative overflow-hidden rounded-[12px] bg-stone">
            <div
              className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover/card:scale-[1.03]"
              style={coverTransitionStyle}
            >
              <ProductCover
                product={product}
                collection={collection}
                ratio="4/3"
                size="lg"
                priority={priority}
                className="rounded-[12px]"
              />
            </div>

            <div className="absolute top-3.5 right-3.5 z-10">
              <IconButton
                label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                icon={
                  <Heart
                    size={16}
                    strokeWidth={1.75}
                    className={saved ? 'fill-brand text-brand' : ''}
                  />
                }
                size="sm"
                onClick={handleSave}
                className="bg-surface/90 backdrop-blur-md border-line"
              />
            </div>
          </div>

          <div className="md:col-span-6 flex flex-col justify-between gap-5">
            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-3 flex-wrap text-xs text-ink-3 font-medium">
                <span className="font-mono text-[11px] uppercase tracking-[0.06em]">
                  {collection?.name || 'Kinvai Edition'}
                  {formatsLine ? ` · ${formatsLine}` : ''}
                </span>
                <PriceTag cents={product.price_cents} size="lg" />
              </div>

              <h3 className="type-h2 font-display font-semibold text-ink leading-tight line-clamp-2">
                <Link
                  to={productHref}
                  viewTransition
                  className="inline relative after:content-[''] after:absolute after:inset-0 after:z-0 focus-visible:outline-2 focus-visible:outline-brand rounded-[4px] group-hover/card:text-brand transition-colors"
                >
                  <HighlightedText text={product.name} query={highlightQuery} />
                </Link>
              </h3>

              {product.tagline && (
                <p className="text-[15px] text-ink-2 line-clamp-2 leading-relaxed">
                  <HighlightedText text={product.tagline} query={highlightQuery} />
                </p>
              )}
            </div>

            {featureIncludes.length > 0 && (
              <div className="rounded-[16px] bg-page border border-line p-4">
                <span className="block type-label text-ink-3 mb-2">Included in archive</span>
                <ul className="flex flex-col gap-1.5">
                  {featureIncludes.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-[13.5px] text-ink-soft">
                      <Check
                        size={14}
                        strokeWidth={2.2}
                        className="text-brand mt-1 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="line-clamp-1">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-1 max-w-sm">{renderActions(false)}</div>
          </div>
        </div>
      </article>
    );
  }

  /* -------------------- WIDE VARIANT -------------------- */
  if (variant === 'wide') {
    return (
      <article
        className={`group/card relative flex flex-col justify-between h-full rounded-[22px] bg-surface border border-line p-4 sm:p-5 kv-bento-tile ${className}`}
        data-variant="wide"
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center h-full">
          <div className="sm:col-span-6 relative overflow-hidden rounded-[16px] bg-stone">
            <div
              className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover/card:scale-[1.03]"
              style={coverTransitionStyle}
            >
              <ProductCover
                product={product}
                collection={collection}
                ratio="4/3"
                size="md"
                priority={priority}
                className="rounded-[16px]"
              />
            </div>

            <div className="absolute top-3 right-3 z-10">
              <IconButton
                label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                icon={
                  <Heart
                    size={16}
                    strokeWidth={1.75}
                    className={saved ? 'fill-brand text-brand' : ''}
                  />
                }
                size="sm"
                onClick={handleSave}
                className="bg-surface/90 backdrop-blur-md border-line"
              />
            </div>
          </div>

          <div className="sm:col-span-6 flex flex-col justify-between gap-4 h-full py-1">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2 text-xs text-ink-3 font-medium">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] truncate">
                  {collection?.name || 'Digital Edition'}
                  {formatsLine ? ` · ${formatsLine}` : ''}
                </span>
                <PriceTag cents={product.price_cents} size="md" className="shrink-0" />
              </div>

              <h3 className="text-lg sm:text-xl font-display font-semibold text-ink leading-snug line-clamp-2">
                <Link
                  to={productHref}
                  viewTransition
                  className="inline relative after:content-[''] after:absolute after:inset-0 after:z-0 focus-visible:outline-2 focus-visible:outline-brand rounded-[4px] group-hover/card:text-brand transition-colors"
                >
                  <HighlightedText text={product.name} query={highlightQuery} />
                </Link>
              </h3>

              {product.tagline && (
                <p className="text-sm text-ink-2 line-clamp-2 leading-relaxed">
                  <HighlightedText text={product.tagline} query={highlightQuery} />
                </p>
              )}
            </div>

            <div className="pt-1">{renderActions(false)}</div>
          </div>
        </div>
      </article>
    );
  }

  /* -------------------- STANDARD EDITORIAL GALLERY CARD -------------------- */
  return (
    <article
      className={`group/card relative flex flex-col h-full justify-between rounded-[16px] bg-surface border border-line hover:border-line-strong overflow-hidden kv-bento-tile ${className}`}
      data-variant="standard"
    >
      {/* Visual Stage */}
      <div className="relative overflow-hidden bg-page p-2.5 pb-0">
        <div
          className="overflow-hidden rounded-[11px] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none [@media(hover:hover)_and_(pointer:fine)]:group-hover/card:scale-[1.03]"
          style={coverTransitionStyle}
        >
          <ProductCover
            product={product}
            collection={collection}
            ratio="4/3"
            size="md"
            priority={priority}
            className="rounded-[11px]"
          />
        </div>

        <div className="absolute top-4 right-4 z-10 flex items-center gap-1.5">
          <IconButton
            label={`Quick inspect ${product.name}`}
            icon={<Eye size={15} strokeWidth={1.75} />}
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setQuickViewOpen(true);
            }}
            className="bg-surface/92 backdrop-blur-md border-line opacity-100 sm:opacity-0 sm:group-hover/card:opacity-100 focus-visible:opacity-100 transition-opacity"
          />
          <IconButton
            label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
            icon={
              <Heart
                size={15}
                strokeWidth={1.75}
                className={saved ? 'fill-brand text-brand' : ''}
              />
            }
            size="sm"
            onClick={handleSave}
            className="bg-surface/92 backdrop-blur-md border-line"
          />
        </div>
      </div>

      {/* Product Typography & Actions */}
      <div className="p-5 flex flex-col justify-between gap-4 flex-1">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between gap-2 text-[10.5px] font-mono uppercase tracking-[0.08em] text-ink-2">
            <span className="truncate">
              {collection?.name || 'Kinvai'}
              {formatsLine ? ` · ${formatsLine}` : ''}
            </span>
            <span className="text-brand shrink-0">{product.sku}</span>
          </div>

          <div className="flex items-baseline justify-between gap-3 mt-1">
            <h3 className="text-[21px] sm:text-[22px] font-display font-semibold tracking-[-0.015em] text-ink leading-[1.15] line-clamp-2">
              <Link
                to={productHref}
                viewTransition
                className="inline relative after:content-[''] after:absolute after:inset-0 after:z-0 focus-visible:outline-2 focus-visible:outline-brand rounded-[4px] group-hover/card:text-brand transition-colors"
              >
                <HighlightedText text={product.name} query={highlightQuery} />
              </Link>
            </h3>
            <PriceTag cents={product.price_cents} size="sm" className="shrink-0" />
          </div>

          {product.tagline && (
            <p className="text-[13px] text-ink-2 line-clamp-2 leading-relaxed mt-0.5">
              <HighlightedText text={product.tagline} query={highlightQuery} />
            </p>
          )}
        </div>

        <div className="pt-1">{renderActions(false)}</div>
      </div>

      <ProductQuickView
        open={quickViewOpen}
        product={product}
        collection={collection}
        onClose={() => setQuickViewOpen(false)}
      />
    </article>
  );
}

export function ProductCardSkeleton({
  variant = 'standard',
  className = '',
}: {
  variant?: ProductCardVariant;
  className?: string;
}) {
  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-3.5 rounded-[18px] bg-surface border border-line p-3 ${className}`}>
        <Skeleton className="w-[76px] sm:w-[88px] aspect-[4/3] shrink-0" rounded="md" />
        <div className="flex-1 flex flex-col gap-2">
          <Skeleton className="h-3 w-20" rounded="sm" />
          <Skeleton className="h-4 w-3/4" rounded="sm" />
          <div className="flex items-center justify-between pt-1">
            <Skeleton className="h-5 w-14" rounded="sm" />
            <Skeleton className="h-9 w-28" rounded="pill" />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'feature') {
    return (
      <div className={`rounded-[24px] bg-surface border border-line p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center ${className}`}>
        <Skeleton className="md:col-span-6 aspect-[4/3] w-full" rounded="lg" />
        <div className="md:col-span-6 flex flex-col gap-3">
          <Skeleton className="h-4 w-32" rounded="sm" />
          <Skeleton className="h-8 w-3/4" rounded="md" />
          <Skeleton className="h-4 w-5/6" rounded="sm" />
          <Skeleton className="h-24 w-full mt-2" rounded="md" />
          <div className="flex gap-2 pt-2">
            <Skeleton className="h-10 flex-1" rounded="pill" />
            <Skeleton className="h-10 w-24" rounded="pill" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col rounded-[22px] bg-surface border border-line overflow-hidden ${className}`}>
      <div className="p-2.5 pb-0">
        <Skeleton className="w-full aspect-[4/3]" rounded="md" />
      </div>
      <div className="p-5 flex flex-col gap-3">
        <Skeleton className="h-3 w-1/2" rounded="sm" />
        <div className="flex items-center justify-between gap-2">
          <Skeleton className="h-5 w-3/5" rounded="sm" />
          <Skeleton className="h-5 w-12" rounded="sm" />
        </div>
        <Skeleton className="h-3.5 w-4/5" rounded="sm" />
        <div className="pt-2 flex gap-2">
          <Skeleton className="h-10 flex-1" rounded="pill" />
          <Skeleton className="h-10 w-20" rounded="pill" />
        </div>
      </div>
    </div>
  );
}
