import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { useCart, type CartItem } from '../../lib/cart/CartProvider';
import {
  Button,
  IconButton,
  PriceTag,
  ProductCover,
  Sheet,
  useToast,
} from '../primitives';

/**
 * Apple Bag Slide-over Drawer (440px desktop) / Bottom Sheet (mobile).
 * Every catalog item can be added, removed, and sent straight to checkout.
 */
export function CartSheet() {
  const navigate = useNavigate();
  const {
    items,
    cartOpen,
    setCartOpen,
    removeFromCart,
    addToCart,
    isOwnedProduct,
    subtotalCents,
    collections,
    catalogueProducts,
  } = useCart();
  const { toast } = useToast();

  const collectionsById = useMemo(
    () => new Map(collections.map((c) => [c.id, c])),
    [collections]
  );

  const emptySuggestions = useMemo(() => {
    if (catalogueProducts.length === 0) return [];
    const featured = catalogueProducts.filter((p) => p.is_featured && !isOwnedProduct(p.id));
    const pool = featured.length >= 3 ? featured : catalogueProducts.filter((p) => !isOwnedProduct(p.id));
    return pool.slice(0, 3);
  }, [catalogueProducts, isOwnedProduct]);

  const handleRemove = (item: CartItem) => {
    removeFromCart(item.productId);
    toast({
      title: `Removed ${item.name}`,
      undoLabel: item.product ? 'Undo' : undefined,
      onUndo: item.product
        ? () => {
            addToCart(item.product!, false);
          }
        : undefined,
    });
  };

  const handleCheckout = () => {
    if (items.length === 0) return;
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <Sheet
      open={cartOpen}
      onClose={() => setCartOpen(false)}
      title={items.length > 0 ? `Your Bag (${items.length})` : 'Your Bag'}
      description="1 licence per system · Yours for life"
      widthClass="md:max-w-[440px]"
      footer={
        items.length > 0 ? (
          <div className="flex flex-col gap-3.5">
            <div className="flex items-center justify-between text-sm text-ink-2">
              <span>Digital delivery</span>
              <span className="font-mono text-xs uppercase tracking-[0.06em] text-ink">
                Instant
              </span>
            </div>

            <div className="border-t border-line pt-3.5 flex items-center justify-between">
              <span className="text-sm font-medium text-ink">Subtotal (USD)</span>
              <PriceTag cents={subtotalCents} size="lg" />
            </div>

            <p className="text-xs text-ink-3">
              Instant download · Lifetime access · Verified via Razorpay &amp; PayPal
            </p>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              onClick={handleCheckout}
            >
              Check Out
            </Button>

            <Link
              to="/shop"
              viewTransition
              onClick={() => setCartOpen(false)}
              className="text-center text-sm font-medium text-brand hover:text-brand-deep py-1 transition-colors"
            >
              Continue shopping
            </Link>
          </div>
        ) : undefined
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col gap-6 py-4">
          <div className="flex flex-col items-center text-center px-2 pt-4">
            <div className="w-14 h-14 rounded-full bg-stone flex items-center justify-center mb-4 text-ink">
              <ShoppingBag size={22} strokeWidth={1.75} aria-hidden="true" />
            </div>
            <p className="text-lg font-display font-semibold text-ink tracking-tight">
              Your bag is empty.
            </p>
            <p className="text-sm text-ink-2 mt-1.5 max-w-[30ch]">
              Every Kinvai system includes lifetime access and instant downloadable files.
            </p>
            <div className="mt-5">
              <Button variant="primary" to="/shop" onClick={() => setCartOpen(false)}>
                Explore the Store
              </Button>
            </div>
          </div>

          {emptySuggestions.length > 0 && (
            <div className="pt-5 border-t border-line flex flex-col gap-3">
              <span className="type-label text-ink-3">Popular starting points</span>
              <ul className="flex flex-col gap-2.5">
                {emptySuggestions.map((prod) => {
                  const col = prod.collection_id ? collectionsById.get(prod.collection_id) ?? null : null;
                  return (
                    <li
                      key={prod.id}
                      className="flex items-center gap-3 p-2.5 rounded-[16px] bg-page border border-line"
                    >
                      <Link
                        to={`/products/${prod.slug}`}
                        viewTransition
                        onClick={() => setCartOpen(false)}
                        className="w-14 shrink-0 block"
                      >
                        <ProductCover
                          product={prod}
                          collection={col}
                          ratio="4/3"
                          size="sm"
                          className="rounded-[10px]"
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={`/products/${prod.slug}`}
                          viewTransition
                          onClick={() => setCartOpen(false)}
                          className="block text-sm font-display font-semibold text-ink truncate hover:text-brand transition-colors"
                        >
                          {prod.name}
                        </Link>
                        <div className="mt-0.5 flex items-center gap-2">
                          <PriceTag cents={prod.price_cents} size="sm" />
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Add ${prod.name} to bag`}
                        onClick={(e) => {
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
                        }}
                        className="w-9 h-9 rounded-full bg-brand text-white hover:bg-brand-deep transition-colors inline-flex items-center justify-center shrink-0 cursor-pointer kv-press"
                      >
                        <Plus size={16} strokeWidth={2.2} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-line">
          {items.map((item) => {
            const col = item.collectionId ? collectionsById.get(item.collectionId) ?? null : null;
            return (
              <li
                key={item.productId}
                className="py-4 first:pt-0 flex items-start gap-3.5"
              >
                <Link
                  to={item.slug ? `/products/${item.slug}` : '/shop'}
                  viewTransition
                  onClick={() => setCartOpen(false)}
                  className="w-16 shrink-0 block"
                >
                  <ProductCover
                    product={{
                      name: item.name,
                      slug: item.slug,
                      sku: item.sku || 'KV',
                      file_formats: item.fileFormats,
                      cover_path: item.coverPath,
                    }}
                    collection={col}
                    ratio="4/3"
                    size="sm"
                    className="rounded-[10px]"
                  />
                </Link>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={item.slug ? `/products/${item.slug}` : '/shop'}
                      viewTransition
                      onClick={() => setCartOpen(false)}
                      className="font-display font-semibold text-sm text-ink hover:text-brand leading-snug line-clamp-2 transition-colors"
                    >
                      {item.name}
                    </Link>
                    <IconButton
                      label={`Remove ${item.name} from bag`}
                      icon={<Trash2 size={15} strokeWidth={1.75} />}
                      variant="ghost"
                      size="sm"
                      className="-mt-1.5 -mr-1.5"
                      onClick={() => handleRemove(item)}
                    />
                  </div>

                  {item.tagline && (
                    <p className="text-xs text-ink-2 line-clamp-1 mt-0.5">{item.tagline}</p>
                  )}

                  <div className="mt-2.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-ink-3">
                      1 licence · Lifetime
                    </span>
                    <PriceTag cents={item.priceCents} size="sm" />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Sheet>
  );
}
