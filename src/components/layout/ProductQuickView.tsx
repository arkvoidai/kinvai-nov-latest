import { useEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Check, Download, FolderCheck, Plus, ShieldCheck, X } from 'lucide-react';
import { useCart } from '../../lib/cart/CartProvider';
import { formatPrice } from '../../lib/data/format';
import type { Collection, Product } from '../../lib/data/types';
import { KINVAI_EASE, useReducedMotion } from '../../lib/motion';
import { Button, ProductCover, useToast } from '../primitives';

export interface ProductQuickViewProps {
  open: boolean;
  product: Product;
  collection?: Collection | null;
  onClose: () => void;
}

/**
 * Quiet Luxury Quick-Inspect Modal:
 * Allows shoppers to inspect included deliverables, formats, and licence terms
 * and immediately Buy Now or Add to Bag without leaving their browsing position.
 */
export function ProductQuickView({
  open,
  product,
  collection,
  onClose,
}: ProductQuickViewProps) {
  const navigate = useNavigate();
  const reduced = useReducedMotion();
  const titleId = useId();
  const { addToCart, buyNow, removeFromCart, isInCart, isOwnedProduct, setCartOpen } = useCart();
  const { toast } = useToast();

  const inCart = isInCart(product.id);
  const owned = isOwnedProduct(product.id);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (typeof document === 'undefined') return null;

  const handleAdd = () => {
    if (inCart) {
      onClose();
      setCartOpen(true);
      return;
    }
    addToCart(product, false);
    toast({
      title: `Added ${product.name}`,
      description: '1 licence · Lifetime access',
      tone: 'success',
      undoLabel: 'Undo',
      onUndo: () => removeFromCart(product.id),
    });
  };

  const handleBuyNow = () => {
    buyNow(product, false);
    onClose();
    navigate('/checkout');
  };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[var(--z-dialog)] flex items-center justify-center p-4 sm:p-6"
          role="presentation"
        >
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#111111]/35 backdrop-blur-sm"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.99 }}
            transition={{ duration: reduced ? 0.01 : 0.24, ease: KINVAI_EASE }}
            className="relative z-10 w-full max-w-[820px] max-h-[90dvh] overflow-y-auto rounded-[20px] bg-surface border border-line shadow-[var(--shadow-float)]"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick inspect"
              className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-surface/95 border border-line text-ink-2 hover:text-ink hover:border-ink/30 inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={16} strokeWidth={1.9} aria-hidden="true" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-12">
              {/* Left Cover Stage */}
              <div className="md:col-span-6 bg-page p-5 sm:p-6 flex flex-col justify-between gap-4 border-b md:border-b-0 md:border-r border-line">
                <div className="overflow-hidden rounded-[10px] border border-line bg-stone">
                  <ProductCover
                    product={product}
                    collection={collection}
                    ratio="4/3"
                    size="md"
                    priority
                    className="rounded-none"
                  />
                </div>

                <div className="flex flex-col gap-2 text-[12px] text-ink-2 pt-2 border-t border-line">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono uppercase tracking-[0.09em]">Formats</span>
                    <span className="font-mono text-ink">
                      {product.file_formats.join(' · ') || 'Digital Files'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono uppercase tracking-[0.09em]">Delivery</span>
                    <span className="inline-flex items-center gap-1 text-success font-medium">
                      <Download size={12} strokeWidth={2} aria-hidden="true" />
                      Instant private link
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono uppercase tracking-[0.09em]">Checkout</span>
                    <span className="inline-flex items-center gap-1 text-ink">
                      <ShieldCheck size={12} strokeWidth={2} aria-hidden="true" />
                      Razorpay · PayPal USD
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Deliverables & Instant Buy Module */}
              <div className="md:col-span-6 p-6 sm:p-7 flex flex-col justify-between gap-5">
                <div className="flex flex-col gap-2.5 pr-8">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-brand">
                    {collection?.name || 'Kinvai Edition'} · {product.sku}
                  </span>
                  <h2
                    id={titleId}
                    className="font-display text-[28px] sm:text-[32px] font-semibold tracking-[-0.02em] leading-[1.08] text-ink"
                  >
                    {product.name}
                  </h2>
                  {product.tagline && (
                    <p className="text-[14px] text-ink-2 leading-relaxed">{product.tagline}</p>
                  )}
                </div>

                {product.includes.length > 0 && (
                  <div className="pt-4 border-t border-line flex flex-col gap-2">
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-2">
                      Included in this edition
                    </span>
                    <ul className="flex flex-col gap-1.5">
                      {product.includes.slice(0, 4).map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-[13.5px] text-ink">
                          <Check
                            size={14}
                            strokeWidth={2.2}
                            className="text-brand mt-1 shrink-0"
                            aria-hidden="true"
                          />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="pt-4 border-t border-line flex flex-col gap-3">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="font-display text-[32px] font-semibold text-ink tabular-nums leading-none">
                      {formatPrice(product.price_cents)}
                    </span>
                    <span className="text-[12px] text-ink-2">USD · 1 Lifetime Licence</span>
                  </div>

                  {owned ? (
                    <Button variant="primary" size="md" fullWidth to="/account" onClick={onClose}>
                      <FolderCheck size={16} strokeWidth={1.9} aria-hidden="true" />
                      <span>Open in Your Library</span>
                    </Button>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      <Button variant="primary" size="md" fullWidth onClick={handleBuyNow}>
                        <span>Buy Now</span>
                        <ArrowRight size={15} strokeWidth={2} aria-hidden="true" />
                      </Button>
                      <button
                        type="button"
                        onClick={handleAdd}
                        className="w-full min-h-[42px] px-4 rounded-full bg-surface text-ink border border-line-strong hover:bg-stone text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer kv-press"
                      >
                        {inCart ? (
                          <>
                            <Check size={14} strokeWidth={2.2} className="text-success" />
                            <span>View in Bag</span>
                          </>
                        ) : (
                          <>
                            <Plus size={14} strokeWidth={2.2} />
                            <span>Add to Bag</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}

                  <Link
                    to={`/products/${product.slug}`}
                    viewTransition
                    onClick={onClose}
                    className="group inline-flex items-center justify-center gap-1 pt-1 text-[13px] font-medium text-brand hover:text-brand-deep transition-colors"
                  >
                    <span>Open full dossier & specs</span>
                    <ArrowUpRight size={14} strokeWidth={2} className="kv-arrow-icon" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
