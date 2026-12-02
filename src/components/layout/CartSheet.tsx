import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, ShoppingBag, Sparkles, Trash2 } from 'lucide-react';
import { useCart, type CartItem } from '../../lib/cart/CartProvider';
import {
  getToolsForCollection,
  KINVAI_PASS_SPEC,
  PRECISION_COLLECTIONS,
  resolveToolSpec,
} from '../../lib/catalog/toolsSpec';
import { formatUsd } from '../../lib/data/format';
import { AppIcon, Button, ChevronLink, Sheet, useToast } from '../primitives';

/**
 * Pure helper computing real bundle completion opportunity for items currently in the bag.
 */
function computeBundleHint(items: CartItem[]) {
  if (items.length === 0) return null;

  for (const col of PRECISION_COLLECTIONS) {
    const colTools = getToolsForCollection(col.slug);
    const matched = items.filter((item) => {
      const spec = resolveToolSpec(item.slug) ?? resolveToolSpec(item.productId);
      return spec?.collection === col.slug;
    });

    if (matched.length > 0 && matched.length < colTools.length) {
      const fullIndividualCents = colTools.reduce((sum, t) => sum + t.priceCents, 0);
      const savingCents = fullIndividualCents - col.bundlePriceCents;
      if (savingCents > 0) {
        return {
          collectionSlug: col.slug,
          bundleName: col.bundleName,
          bundlePriceCents: col.bundlePriceCents,
          remainingCount: colTools.length - matched.length,
          savingCents,
        };
      }
    }
  }
  return null;
}

export function CartSheet() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const {
    items,
    cartOpen,
    setCartOpen,
    removeFromCart,
    addToCart,
    subtotalCents,
    catalogueProducts,
    catalogueIsPreview,
    isOwnedProduct,
  } = useCart();

  const bundleHint = useMemo(() => computeBundleHint(items), [items]);
  const showPassUpsell = subtotalCents > KINVAI_PASS_SPEC.priceCents;
  const passDeltaCents = Math.max(0, subtotalCents - KINVAI_PASS_SPEC.priceCents);

  const handleRemove = (item: CartItem) => {
    removeFromCart(item.productId);
    toast({
      title: `Removed ${item.name}`,
      description: 'Removed from your bag.',
      undoLabel: 'Undo',
      onUndo: () => {
        if (item.product && !isOwnedProduct(item.product.id)) {
          addToCart(item.product, item.isPreviewData);
        }
      },
    });
  };

  const quickSuggestions = useMemo(
    () => catalogueProducts.filter((p) => !isOwnedProduct(p.id)).slice(0, 3),
    [catalogueProducts, isOwnedProduct]
  );

  return (
    <Sheet
      open={cartOpen}
      onClose={() => setCartOpen(false)}
      title="Bag"
      description={items.length > 0 ? '1 licence. Yours for life.' : undefined}
      widthClass="md:w-[440px]"
    >
      <div className="flex flex-col h-full">
        {items.length === 0 ? (
          <div className="flex-1 px-5 py-10 flex flex-col items-center text-center gap-4">
            <span className="w-12 h-12 rounded-full bg-sunken text-ink-2 inline-flex items-center justify-center">
              <ShoppingBag size={20} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <div className="space-y-1">
              <p className="text-base font-semibold text-ink">Your bag is empty.</p>
              <p className="text-sm text-ink-2 max-w-[30ch]">
                Pay once per tool. Run locally with lifetime access.
              </p>
            </div>

            {quickSuggestions.length > 0 && (
              <div className="w-full pt-4 space-y-2 text-left">
                <p className="type-label text-ink-2 px-1">Start here</p>
                {quickSuggestions.map((prod) => (
                  <div
                    key={prod.id}
                    className="flex items-center gap-3 p-2.5 rounded-[14px] bg-canvas border border-hairline"
                  >
                    <AppIcon slug={prod.slug} size={40} />
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/products/${prod.slug}`}
                        viewTransition
                        onClick={() => setCartOpen(false)}
                        className="text-sm font-medium text-ink hover:underline block truncate"
                      >
                        {prod.name}
                      </Link>
                      <span className="font-mono text-xs tabular-nums text-ink-2">
                        {formatUsd(prod.price_cents)}
                      </span>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        const added = addToCart(prod, catalogueIsPreview);
                        if (added) {
                          toast({
                            title: `Added ${prod.name}`,
                            description: '1 licence. Yours for life.',
                            undoLabel: 'Undo',
                            onUndo: () => removeFromCart(prod.id),
                          });
                        }
                      }}
                    >
                      Add
                    </Button>
                  </div>
                ))}
              </div>
            )}

            <div className="w-full pt-2">
              <Button
                variant="primary"
                size="md"
                fullWidth
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
              >
                Browse tools
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
              {items.map((item) => {
                const spec = resolveToolSpec(item.slug) ?? resolveToolSpec(item.productId);
                return (
                  <div
                    key={item.productId}
                    className="flex items-start gap-3.5 p-3 rounded-[14px] bg-canvas border border-hairline"
                  >
                    <AppIcon slug={spec?.slug ?? item.slug} size={56} />
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={item.slug ? `/products/${item.slug}` : '/shop'}
                          viewTransition
                          onClick={() => setCartOpen(false)}
                          className="text-[15px] font-semibold text-ink hover:underline truncate"
                        >
                          {item.name}
                        </Link>
                        <span className="font-mono text-sm font-medium tabular-nums text-ink shrink-0">
                          {formatUsd(item.priceCents)}
                        </span>
                      </div>
                      <p className="text-xs text-ink-2 line-clamp-1">
                        {spec?.headline || item.tagline || 'Private digital licence'}
                      </p>
                      <div className="flex items-center justify-between pt-1.5">
                        <span className="font-mono text-[11px] text-ink-2">
                          1 licence · Lifetime
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemove(item)}
                          aria-label={`Remove ${item.name}`}
                          className="inline-flex items-center gap-1 text-xs text-ink-2 hover:text-error min-h-[32px] px-2 -mr-2 rounded-[10px] transition-colors cursor-pointer"
                        >
                          <Trash2 size={13} strokeWidth={1.8} aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Kinvai Pass upsell when bag subtotal > $39 (real server-matched prices) */}
              {showPassUpsell && (
                <div className="rounded-[14px] bg-surface border border-hairline p-4 space-y-2">
                  <div className="flex items-center gap-2 text-ink">
                    <Sparkles size={15} strokeWidth={1.9} className="text-accent-deep shrink-0" aria-hidden="true" />
                    <p className="text-sm font-semibold">
                      Kinvai Pass is {formatUsd(KINVAI_PASS_SPEC.priceCents)}/yr.
                    </p>
                  </div>
                  <p className="text-xs text-ink-2 leading-relaxed">
                    Your bag totals {formatUsd(subtotalCents)}. Pass gives you all 12 tools today
                    and saves {formatUsd(passDeltaCents)} on this order.
                  </p>
                  <ChevronLink
                    to="/pass"
                    size="sm"
                    onClick={() => setCartOpen(false)}
                  >
                    Compare Kinvai Pass
                  </ChevronLink>
                </div>
              )}

              {/* Bundle completion hint with real saving */}
              {!showPassUpsell && bundleHint && (
                <div className="rounded-[14px] bg-surface border border-hairline p-4 space-y-1.5">
                  <div className="flex items-center gap-2 text-ink">
                    <Layers size={15} strokeWidth={1.9} className="text-ink-2 shrink-0" aria-hidden="true" />
                    <p className="text-sm font-semibold">{bundleHint.bundleName}</p>
                  </div>
                  <p className="text-xs text-ink-2 leading-relaxed">
                    Get all tools in this collection for {formatUsd(bundleHint.bundlePriceCents)}{' '}
                    and save {formatUsd(bundleHint.savingCents)} vs buying individually.
                  </p>
                  <ChevronLink
                    to={`/collections/${bundleHint.collectionSlug}`}
                    size="sm"
                    onClick={() => setCartOpen(false)}
                  >
                    View bundle
                  </ChevronLink>
                </div>
              )}
            </div>

            {/* Footer Summary */}
            <div className="px-5 pt-4 pb-[calc(1.25rem+env(safe-area-inset-bottom,0px))] border-t border-hairline bg-surface space-y-4">
              <div className="flex items-center justify-between text-xs text-ink-2">
                <span>1 licence. Yours for life.</span>
                <span className="font-mono uppercase tracking-[0.06em]">USD</span>
              </div>

              <div className="border-t border-dashed border-hairline-strong pt-3 flex items-baseline justify-between">
                <span className="text-sm font-medium text-ink">Subtotal</span>
                <span className="font-mono text-xl font-semibold tabular-nums text-ink">
                  {formatUsd(subtotalCents)}
                </span>
              </div>

              <div className="flex flex-col gap-2">
                <Button
                  variant="primary"
                  size="lg"
                  fullWidth
                  onClick={() => {
                    setCartOpen(false);
                    navigate('/checkout');
                  }}
                >
                  Checkout
                </Button>
                <Button
                  variant="secondary"
                  size="md"
                  fullWidth
                  onClick={() => setCartOpen(false)}
                >
                  Keep browsing
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </Sheet>
  );
}
