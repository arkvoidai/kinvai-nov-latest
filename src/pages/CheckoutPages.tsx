import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, CreditCard, Lock, ShieldCheck, Trash2, UserCheck, XCircle } from 'lucide-react';
import { Breadcrumb, Button, IconButton, Input, PriceTag, ProductCover, TagPill, Tile } from '../components/primitives';
import { useAuth } from '../lib/auth/AuthProvider';
import { useCart } from '../lib/cart/CartProvider';
import { getPublicConfig } from '../lib/config';
import { usePageMeta } from '../lib/seo/usePageMeta';

interface VerifiedQuoteItem {
  id: string;
  slug: string;
  sku: string;
  name: string;
  priceCents: number;
  currency: 'USD';
}

interface VerifiedQuote {
  currency: 'USD';
  subtotalCents: number;
  items: VerifiedQuoteItem[];
  providers: {
    razorpay: boolean;
    paypal: boolean;
  };
}

export function CartRedirectPage() {
  const navigate = useNavigate();
  const { setCartOpen } = useCart();

  usePageMeta({ title: 'Bag — Kinvai', noindex: true });

  useEffect(() => {
    setCartOpen(true);
    navigate('/shop', { replace: true });
  }, [navigate, setCartOpen]);

  return null;
}

export function CheckoutPage() {
  usePageMeta({
    title: 'Checkout — Kinvai',
    description: 'Secure server-verified checkout.',
    noindex: true,
  });

  const { user, profile, getAccessToken } = useAuth();
  const { items, subtotalCents, removeFromCart, collections, openSignInSheet } = useCart();
  const { flags } = getPublicConfig();

  const [buyerEmail, setBuyerEmail] = useState('');
  const [quote, setQuote] = useState<VerifiedQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [providerLoading, setProviderLoading] = useState<'razorpay' | 'paypal' | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'info' | 'error' | 'success';
    text: string;
  } | null>(null);

  const collectionsById = useMemo(
    () => new Map(collections.map((c) => [c.id, c])),
    [collections]
  );

  useEffect(() => {
    if (user?.email && !buyerEmail) {
      setBuyerEmail(user.email);
    }
  }, [user?.email, buyerEmail]);

  const productIds = useMemo(() => items.map((i) => i.productId), [items]);
  const productIdsKey = productIds.join(',');

  // Fetch authoritative server-side USD pricing quote whenever bag changes
  useEffect(() => {
    if (productIds.length === 0) {
      setQuote(null);
      return;
    }

    let active = true;
    setQuoteLoading(true);
    fetch('/api/payments/quote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productIds }),
    })
      .then(async (res) => {
        if (!active) return;
        if (res.ok) {
          const data = (await res.json()) as VerifiedQuote;
          setQuote(data);
        }
      })
      .catch(() => {
        // Keep client fallback subtotal display if network hiccups
      })
      .finally(() => {
        if (active) setQuoteLoading(false);
      });

    return () => {
      active = false;
    };
  }, [productIdsKey]); // eslint-disable-line react-hooks/exhaustive-deps

  const verifiedTotalCents = quote ? quote.subtotalCents : subtotalCents;
  const razorpayReady = quote?.providers.razorpay ?? flags.razorpay;
  const paypalReady = quote?.providers.paypal ?? flags.paypal;

  const startPayment = async (provider: 'razorpay' | 'paypal') => {
    setStatusMessage(null);
    const trimmedEmail = (user?.email || buyerEmail).trim();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setStatusMessage({
        tone: 'error',
        text: 'Enter a valid email address or sign in with Google so we can deliver your receipt and download links.',
      });
      return;
    }

    setProviderLoading(provider);
    try {
      const token = await getAccessToken();
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const endpoint =
        provider === 'razorpay'
          ? '/api/payments/razorpay/create-order'
          : '/api/payments/paypal/create-order';

      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers,
        body: JSON.stringify({
          productIds,
          buyerEmail: trimmedEmail,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        code?: string;
        approvalUrl?: string;
        orderId?: string;
        keyId?: string;
      };

      if (!res.ok) {
        setStatusMessage({
          tone: data.code === 'GATEWAY_NOT_CONFIGURED' ? 'info' : 'error',
          text:
            data.error ||
            'Could not initiate checkout right now. Please try again or write to heyarkvoid@gmail.com.',
        });
        return;
      }

      if (provider === 'paypal' && data.approvalUrl) {
        window.location.href = data.approvalUrl;
        return;
      }

      if (provider === 'razorpay' && data.orderId) {
        setStatusMessage({
          tone: 'success',
          text: `Verified Razorpay order ${data.orderId} created on the server. Complete payment in the Razorpay checkout modal.`,
        });
      }
    } catch {
      setStatusMessage({
        tone: 'error',
        text: 'Network error while reaching the payment server. Please try again.',
      });
    } finally {
      setProviderLoading(null);
    }
  };

  return (
    <div className="kv-container py-8 md:py-12 flex flex-col gap-8 max-w-5xl">
      <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Store', to: '/shop' }, { label: 'Checkout' }]} />

      <div className="flex flex-col gap-2">
        <p className="text-xs font-semibold uppercase tracking-[0.06em] text-brand">
          Secure Checkout
        </p>
        <h1 className="type-h1 text-ink">Review your bag.</h1>
        <p className="text-sm text-ink-2">
          All prices are verified server-side in USD. Every system includes lifetime re-downloads.
        </p>
      </div>

      {/* Google Account Sync Banner */}
      {user ? (
        <div className="rounded-[20px] bg-surface border border-line px-5 py-3.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-full bg-success-bg text-success inline-flex items-center justify-center shrink-0">
              <UserCheck size={17} strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-medium text-ink truncate">
                Signed in as {profile?.display_name || user.email}
              </p>
              <p className="text-xs text-ink-2 truncate">
                Purchased files will unlock straight inside your Kinvai library.
              </p>
            </div>
          </div>
          <TagPill tone="success">Google connected</TagPill>
        </div>
      ) : (
        <div className="rounded-[20px] bg-surface border border-line px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-ink">
              Sign in with Google for automatic library sync
            </p>
            <p className="text-xs text-ink-2 mt-0.5">
              Connect your Google account so your receipts and downloads stay available on every device.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => openSignInSheet('/checkout')}
            className="shrink-0"
          >
            Continue with Google
          </Button>
        </div>
      )}

      {items.length === 0 ? (
        <Tile variant="white" radius="xl" padding="lg" className="text-center flex flex-col items-center gap-4 py-12">
          <p className="type-h3 font-semibold text-ink">Your bag is empty.</p>
          <p className="text-sm text-ink-2 max-w-[36ch]">
            Browse the Kinvai Store to add downloadable systems to your bag.
          </p>
          <div className="mt-2">
            <Button variant="primary" size="lg" to="/shop">
              Explore the Store
            </Button>
          </div>
        </Tile>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Order Items */}
          <Tile variant="white" radius="xl" padding="lg" className="lg:col-span-7 flex flex-col gap-5">
            <div className="flex items-center justify-between">
              <span className="type-label text-ink-3">Bag Summary ({items.length})</span>
              {quote && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-success">
                  <ShieldCheck size={14} strokeWidth={2} />
                  <span>Prices verified</span>
                </span>
              )}
            </div>

            <ul className="divide-y divide-line">
              {items.map((item) => {
                const col = item.collectionId ? collectionsById.get(item.collectionId) ?? null : null;
                const serverItem = quote?.items.find((q) => q.id === item.productId);
                const displayPrice = serverItem ? serverItem.priceCents : item.priceCents;

                return (
                  <li key={item.productId} className="py-4 first:pt-0 flex items-center gap-4">
                    <div className="w-16 shrink-0 rounded-[10px] overflow-hidden border border-line">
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
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-display font-semibold text-sm sm:text-[15px] text-ink truncate">
                        {item.name}
                      </p>
                      <p className="text-xs text-ink-3 mt-0.5">
                        {item.sku} · 1 lifetime licence
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <PriceTag cents={displayPrice} size="sm" />
                      <IconButton
                        label={`Remove ${item.name}`}
                        icon={<Trash2 size={15} strokeWidth={1.75} />}
                        variant="ghost"
                        size="sm"
                        onClick={() => removeFromCart(item.productId)}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="pt-4 border-t border-line flex items-center justify-between">
              <div>
                <span className="font-medium text-ink block">Total (USD)</span>
                <span className="text-xs text-ink-3">Instant digital delivery · No shipping fees</span>
              </div>
              <PriceTag cents={verifiedTotalCents} size="lg" />
            </div>
          </Tile>

          {/* Right: Payment Module */}
          <Tile variant="white" radius="xl" padding="lg" className="lg:col-span-5 flex flex-col gap-5">
            <div className="flex items-center gap-2.5 text-ink">
              <Lock size={17} strokeWidth={1.85} className="text-brand" aria-hidden="true" />
              <span className="font-display font-semibold text-base">Complete Purchase</span>
            </div>

            {!user && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="checkout-email" className="text-xs font-medium text-ink-2">
                  Delivery email for receipt &amp; downloads
                </label>
                <Input
                  id="checkout-email"
                  type="email"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="you@domain.com"
                  autoComplete="email"
                />
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-1">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                loading={providerLoading === 'razorpay'}
                disabled={quoteLoading || providerLoading !== null}
                onClick={() => void startPayment('razorpay')}
                icon={<CreditCard size={17} strokeWidth={1.85} />}
              >
                Pay with Razorpay
              </Button>

              <Button
                variant="secondary"
                size="lg"
                fullWidth
                loading={providerLoading === 'paypal'}
                disabled={quoteLoading || providerLoading !== null}
                onClick={() => void startPayment('paypal')}
              >
                Pay with PayPal
              </Button>
            </div>

            {statusMessage && (
              <div
                role={statusMessage.tone === 'error' ? 'alert' : 'status'}
                className={`rounded-[14px] px-4 py-3 text-xs leading-relaxed ${
                  statusMessage.tone === 'error'
                    ? 'bg-error-bg text-error'
                    : statusMessage.tone === 'success'
                      ? 'bg-success-bg text-success'
                      : 'bg-stone text-ink-2'
                }`}
              >
                {statusMessage.text}
              </div>
            )}

            <div className="pt-4 border-t border-line flex flex-col gap-1.5 text-[11.5px] text-ink-3">
              <div className="flex items-center justify-between">
                <span>Razorpay gateway</span>
                <span className="font-mono text-ink-2">
                  {razorpayReady ? 'Active' : 'Awaiting API keys'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>PayPal gateway</span>
                <span className="font-mono text-ink-2">
                  {paypalReady ? 'Active' : 'Awaiting API keys'}
                </span>
              </div>
              <p className="mt-2 leading-relaxed">
                Payment verification, order records, and signed expiring downloads are processed
                exclusively on the server.
              </p>
            </div>
          </Tile>
        </div>
      )}
    </div>
  );
}

export function CheckoutSuccessPage() {
  usePageMeta({ title: 'Order Confirmed — Kinvai', noindex: true });

  return (
    <div className="kv-container py-12 md:py-16 max-w-2xl">
      <Tile variant="white" radius="xl" padding="lg" className="flex flex-col items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-success-bg text-success inline-flex items-center justify-center">
          <CheckCircle2 size={24} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <TagPill tone="success">Order verified</TagPill>
        <h1 className="type-h2 font-semibold text-ink">Your files are ready.</h1>
        <p className="type-body text-ink-2">
          Your purchase has been recorded and your digital licences are now available in your
          account library.
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Button variant="primary" to="/account?tab=library">
            Open my library
          </Button>
          <Button variant="secondary" to="/shop">
            Continue shopping
          </Button>
        </div>
      </Tile>
    </div>
  );
}

export function CheckoutCancelledPage() {
  usePageMeta({ title: 'Checkout Cancelled — Kinvai', noindex: true });

  return (
    <div className="kv-container py-12 md:py-16 max-w-2xl">
      <Tile variant="white" radius="xl" padding="lg" className="flex flex-col items-start gap-4">
        <div className="w-12 h-12 rounded-full bg-stone text-ink inline-flex items-center justify-center">
          <XCircle size={24} strokeWidth={1.75} aria-hidden="true" />
        </div>
        <TagPill>Payment cancelled</TagPill>
        <h1 className="type-h2 font-semibold text-ink">No charge was made.</h1>
        <p className="type-body text-ink-2">
          Your bag is still saved whenever you want to return. If something went wrong, write to{' '}
          <a href="mailto:heyarkvoid@gmail.com" className="text-brand hover:underline">
            heyarkvoid@gmail.com
          </a>
          .
        </p>
        <div className="mt-2 flex flex-wrap gap-3">
          <Button variant="primary" to="/checkout">
            Return to checkout
          </Button>
          <Button variant="secondary" to="/shop">
            Continue shopping
          </Button>
        </div>
      </Tile>
    </div>
  );
}
