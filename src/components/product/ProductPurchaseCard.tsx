import { type MouseEvent, type RefObject } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Check,
  Download,
  FolderCheck,
  Heart,
  Infinity as InfinityIcon,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { getProductDescription } from '../../lib/data/format';
import type { Collection, Product, RatingStats } from '../../lib/data/types';
import { useReducedMotion } from '../../lib/motion';
import { resolvePurchaseState } from '../../lib/product/productHelpers';
import { Accordion, Button, IconButton, PriceTag, RatingStars } from '../primitives';

export interface ProductPurchaseCardProps {
  product: Product;
  collection: Collection | null;
  ratingStats: RatingStats | null;
  isPreviewData: boolean;
  owned: boolean;
  inCart: boolean;
  saved: boolean;
  justAdded: boolean;
  isDesktop: boolean;
  purchaseAnchorRef?: RefObject<HTMLDivElement | null>;
  onAddToCart: (e: MouseEvent<HTMLButtonElement>) => void;
  onBuyNow: () => void;
  onGoToCheckout: () => void;
  onOpenCart: () => void;
  onToggleSave: () => void;
}

function DrawnCheckIcon() {
  const reduced = useReducedMotion();
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 20 20"
      fill="none"
      aria-hidden="true"
      className="text-success shrink-0"
    >
      <motion.path
        d="M4.2 10.6L8.2 14.5L16 6.2"
        stroke="currentColor"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduced ? { pathLength: 1, opacity: 1 } : { pathLength: 0, opacity: 0.4 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: reduced ? 0.01 : 0.42, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}

const ASSURANCE_ROWS = [
  {
    id: 'instant',
    title: 'Instant digital delivery',
    detail: 'Private expiring downloads unlock immediately after confirmation.',
    Icon: Download,
  },
  {
    id: 'lifetime',
    title: 'Single licence, yours for life',
    detail: 'Re-download anytime from your Kinvai library with version updates.',
    Icon: InfinityIcon,
  },
  {
    id: 'secure',
    title: 'Server-verified checkout',
    detail: 'USD pricing verified on the server via Razorpay and PayPal.',
    Icon: ShieldCheck,
  },
] as const;

export function ProductPurchaseCard({
  product,
  collection,
  ratingStats,
  isPreviewData,
  owned,
  inCart,
  saved,
  justAdded,
  isDesktop,
  purchaseAnchorRef,
  onAddToCart,
  onBuyNow,
  onGoToCheckout,
  onOpenCart,
  onToggleSave,
}: ProductPurchaseCardProps) {
  const purchaseState = resolvePurchaseState({
    isPreviewData,
    isOwned: owned,
    isInCart: inCart,
  });
  const description = getProductDescription(product);
  const showRating = Boolean(ratingStats && ratingStats.review_count > 0);
  const includedPreview = product.includes.slice(0, 4);

  return (
    <div className="rounded-[18px] bg-surface border border-line shadow-[var(--shadow-card)] p-6 sm:p-7 lg:p-8 flex flex-col gap-5">
      {/* Unboxed Quiet Luxury metadata header */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-[0.11em] text-brand font-medium">
          {collection?.name || 'Kinvai Edition'}
        </span>
        <span className="font-mono text-[11px] uppercase tracking-[0.07em] text-ink-2 tabular-nums">
          {product.version ? `v${product.version} · ` : ''}
          {product.sku}
        </span>
      </div>

      {/* Title & tagline */}
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-[28px] sm:text-[34px] font-semibold text-ink leading-[1.08] tracking-[-0.02em]">
          {product.name}
        </h1>
        {product.tagline && (
          <p className="text-[15px] text-ink-2 leading-relaxed">{product.tagline}</p>
        )}
        {showRating && ratingStats && (
          <div className="pt-1">
            <RatingStars
              rating={ratingStats.avg_rating}
              count={ratingStats.review_count}
            />
          </div>
        )}
      </div>

      {/* Price block */}
      <div className="flex items-baseline justify-between gap-3 pt-4 border-t border-line">
        <div className="flex items-baseline gap-2.5">
          <PriceTag cents={product.price_cents} size="lg" className="text-[30px] sm:text-[34px]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-ink-2">
            USD · Lifetime licence
          </span>
        </div>
      </div>

      {/* Included deliverables preview right at the point of purchase */}
      {includedPreview.length > 0 && (
        <div className="rounded-[14px] bg-stone border border-line/90 p-4 flex flex-col gap-2.5">
          <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-2">
            What&apos;s inside the archive
          </span>
          <ul className="flex flex-col gap-2">
            {includedPreview.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-[13px] text-ink leading-snug">
                <Check size={14} strokeWidth={2.2} className="text-brand shrink-0 mt-0.5" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          {product.includes.length > 4 && (
            <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-ink-2 pt-0.5">
              + {product.includes.length - 4} more deliverables listed below
            </span>
          )}
        </div>
      )}

      {/* Included formats & requirements */}
      {product.file_formats.length > 0 && (
        <div className="text-xs text-ink-2 flex flex-col gap-1">
          <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-ink-3">
            Formats included
          </span>
          <p className="font-mono text-[12px] text-ink">
            {product.file_formats.join(' · ')}
          </p>
        </div>
      )}

      {product.requirements && (
        <p className="text-xs text-ink-2 leading-relaxed">
          <span className="font-semibold text-ink">Requires: </span>
          {product.requirements}
        </p>
      )}

      {/* Contiguous Purchase Action Cluster */}
      <div ref={purchaseAnchorRef} className="flex flex-col gap-3 pt-1" data-purchase-state={purchaseState}>
        {purchaseState === 'owned' ? (
          <div className="flex flex-col gap-3">
            <div className="rounded-[16px] bg-success-bg border border-success/20 px-4 py-3 flex items-center gap-3">
              <FolderCheck size={18} strokeWidth={1.85} className="text-success shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">In your library</p>
                <p className="text-xs text-ink-2">
                  Your licence is active. Re-download anytime from your account.
                </p>
              </div>
            </div>
            <Button
              variant="primary"
              size="lg"
              fullWidth
              to="/account"
              icon={<Download size={17} strokeWidth={1.85} aria-hidden="true" />}
            >
              Download from your library
            </Button>
          </div>
        ) : (
          <>
            {purchaseState === 'in-cart' ? (
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={onGoToCheckout}
                icon={<ArrowRight size={17} strokeWidth={2} aria-hidden="true" />}
              >
                Proceed to Checkout
              </Button>
            ) : (
              <Button
                variant="primary"
                size="lg"
                fullWidth
                onClick={onBuyNow}
              >
                Buy Now
              </Button>
            )}

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={purchaseState === 'in-cart' && !justAdded ? onOpenCart : onAddToCart}
                data-added={justAdded ? 'true' : 'false'}
                className={`flex-1 min-h-[46px] px-5 rounded-full border font-medium text-sm inline-flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer kv-press focus-visible:outline-2 focus-visible:outline-brand focus-visible:outline-offset-2 ${
                  justAdded
                    ? 'bg-success-bg border-success/35 text-ink'
                    : purchaseState === 'in-cart'
                      ? 'bg-stone border-line-strong text-ink hover:border-ink/30'
                      : 'bg-surface border-line-strong text-ink hover:bg-stone'
                }`}
              >
                {justAdded ? (
                  <>
                    <DrawnCheckIcon />
                    <span>Added to Bag</span>
                  </>
                ) : purchaseState === 'in-cart' ? (
                  <>
                    <Check size={16} strokeWidth={2.2} className="text-success shrink-0" aria-hidden="true" />
                    <span>View in Bag</span>
                  </>
                ) : (
                  <>
                    <Plus size={16} strokeWidth={2} className="shrink-0" aria-hidden="true" />
                    <span>Add to Bag</span>
                  </>
                )}
              </button>

              <IconButton
                label={saved ? `Remove ${product.name} from saved` : `Save ${product.name}`}
                icon={
                  <Heart
                    size={18}
                    strokeWidth={1.75}
                    className={saved ? 'fill-brand text-brand' : ''}
                  />
                }
                size="lg"
                onClick={onToggleSave}
                className="shrink-0"
              />
            </div>
          </>
        )}
      </div>

      {/* Overview description */}
      {!isDesktop && description && (
        <div className="pt-1">
          <Accordion
            defaultOpenIds={['about']}
            items={[
              {
                id: 'about',
                title: 'About this system',
                content: <p>{description}</p>,
              },
            ]}
          />
        </div>
      )}

      {isDesktop && description && (
        <p className="text-[14.5px] text-ink-2 leading-relaxed pt-4 border-t border-line">
          {description}
        </p>
      )}

      {/* Clean Assurance Rows */}
      <div className="pt-4 border-t border-line flex flex-col gap-3">
        {ASSURANCE_ROWS.map(({ id, title, detail, Icon }) => (
          <div key={id} className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-full bg-stone text-ink inline-flex items-center justify-center shrink-0 mt-0.5">
              <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[13.5px] font-medium text-ink leading-snug">{title}</p>
              <p className="text-xs text-ink-2 leading-relaxed mt-0.5">{detail}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
