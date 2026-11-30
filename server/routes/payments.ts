import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { getPublicServerConfig, getServerSecrets } from '../lib/config.ts';
import { getSupabaseAdmin } from '../services/supabaseAdmin.ts';

export const paymentsRouter = Router();

/**
 * Authoritative server-side USD pricing catalog (cents) for Kinvai digital products.
 * Never trusts client-supplied prices; checks Supabase first when configured.
 */
const AUTHORITATIVE_CATALOG: Record<string, { name: string; sku: string; priceCents: number }> = {
  'prod-marketplace-launch-system': { name: 'Marketplace Launch System', sku: 'KV-RTS-001', priceCents: 4900 },
  'prod-product-listing-conversion-kit': { name: 'Product Listing Conversion Kit', sku: 'KV-RTS-002', priceCents: 3400 },
  'prod-seller-operations-command-center': { name: 'Seller Operations Command Center', sku: 'KV-RTS-003', priceCents: 5900 },
  'prod-product-research-intelligence-workbook': { name: 'Product Research Intelligence Workbook', sku: 'KV-RTS-004', priceCents: 3900 },
  'prod-pricing-margin-and-profit-calculator': { name: 'Pricing Margin and Profit Calculator', sku: 'KV-RTS-005', priceCents: 2900 },
  'prod-customer-support-response-library': { name: 'Customer Support Response Library', sku: 'KV-RTS-006', priceCents: 2400 },
  'prod-inventory-and-sku-control-system': { name: 'Inventory and SKU Control System', sku: 'KV-RTS-007', priceCents: 4400 },
  'prod-youtube-documentary-production-blueprint': { name: 'YouTube Documentary Production Blueprint', sku: 'KV-MTT-001', priceCents: 4900 },
  'prod-short-form-storyboarding-library': { name: 'Short-Form Storyboarding Library', sku: 'KV-MTT-002', priceCents: 2900 },
  'prod-creator-brand-identity-system': { name: 'Creator Brand Identity System', sku: 'KV-MTT-003', priceCents: 4500 },
  'prod-podcast-launch-and-production-kit': { name: 'Podcast Launch and Production Kit', sku: 'KV-MTT-004', priceCents: 3400 },
  'prod-editorial-content-calendar': { name: 'Editorial Content Calendar', sku: 'KV-MTT-005', priceCents: 2400 },
  'prod-cinematic-motion-graphics-pack': { name: 'Cinematic Motion Graphics Pack', sku: 'KV-MTT-006', priceCents: 5400 },
  'prod-cultivation-universe-builder': { name: 'Cultivation Universe Builder', sku: 'KV-BTW-001', priceCents: 3900 },
  'prod-fantasy-kingdom-atlas': { name: 'Fantasy Kingdom Atlas', sku: 'KV-BTW-002', priceCents: 3400 },
  'prod-rpg-campaign-design-toolkit': { name: 'RPG Campaign Design Toolkit', sku: 'KV-BTW-003', priceCents: 2900 },
  'prod-fictional-city-worldbuilding-collection': { name: 'Fictional City Worldbuilding Collection', sku: 'KV-BTW-004', priceCents: 3200 },
  'prod-premium-ecommerce-ui-kit': { name: 'Premium E-commerce UI Kit', sku: 'KV-STI-001', priceCents: 6900 },
  'prod-landing-page-section-library': { name: 'Landing Page Section Library', sku: 'KV-STI-002', priceCents: 4900 },
  'prod-icon-and-illustration-collection': { name: 'Icon and Illustration Collection', sku: 'KV-STI-003', priceCents: 3900 },
};

interface ResolvedLineItem {
  productId: string;
  name: string;
  sku: string;
  priceCents: number;
}

const QuoteBodySchema = z.object({
  productIds: z.array(z.string().trim().min(1).max(120)).min(1).max(24),
});

const CreateOrderSchema = z.object({
  productIds: z.array(z.string().trim().min(1).max(120)).min(1).max(24),
  customerEmail: z.string().trim().email().max(254),
});

const RazorpayVerifySchema = z.object({
  razorpay_order_id: z.string().trim().min(1),
  razorpay_payment_id: z.string().trim().min(1),
  razorpay_signature: z.string().trim().min(1),
});

const PayPalCaptureSchema = z.object({
  orderId: z.string().trim().min(1).max(128),
});

async function resolveAuthoritativeItems(productIds: string[]): Promise<ResolvedLineItem[]> {
  const uniqueIds = Array.from(new Set(productIds));
  const resolved = new Map<string, ResolvedLineItem>();

  const supabaseAdmin = getSupabaseAdmin();
  if (supabaseAdmin) {
    try {
      const { data } = await supabaseAdmin
        .from('products')
        .select('id, name, sku, price_cents, status')
        .in('id', uniqueIds)
        .eq('status', 'published');

      if (Array.isArray(data)) {
        for (const row of data) {
          if (
            typeof row.id === 'string' &&
            typeof row.name === 'string' &&
            typeof row.price_cents === 'number' &&
            row.price_cents >= 0
          ) {
            resolved.set(row.id, {
              productId: row.id,
              name: row.name,
              sku: typeof row.sku === 'string' ? row.sku : '',
              priceCents: row.price_cents,
            });
          }
        }
      }
    } catch {
      // Fall through to authoritative catalog map below
    }
  }

  for (const id of uniqueIds) {
    if (!resolved.has(id) && AUTHORITATIVE_CATALOG[id]) {
      const entry = AUTHORITATIVE_CATALOG[id];
      resolved.set(id, {
        productId: id,
        name: entry.name,
        sku: entry.sku,
        priceCents: entry.priceCents,
      });
    }
  }

  return uniqueIds
    .map((id) => resolved.get(id))
    .filter((item): item is ResolvedLineItem => Boolean(item));
}

async function getPayPalAccessToken(): Promise<string> {
  const secrets = getServerSecrets();
  const baseUrl =
    secrets.paypalEnv === 'live'
      ? 'https://api-m.paypal.com'
      : 'https://api-m.sandbox.paypal.com';

  const auth = Buffer.from(`${secrets.paypalClientId}:${secrets.paypalClientSecret}`).toString(
    'base64'
  );
  const res = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!res.ok) {
    throw new Error('Could not authenticate with PayPal.');
  }

  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error('PayPal did not return an access token.');
  }
  return data.access_token;
}

/**
 * POST /api/payments/quote
 * Computes authoritative server-verified USD totals for the items in a shopper's cart.
 */
paymentsRouter.post('/quote', async (req: Request, res: Response) => {
  const parsed = QuoteBodySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Select at least one valid product to calculate a quote.' });
    return;
  }

  const items = await resolveAuthoritativeItems(parsed.data.productIds);
  if (items.length === 0) {
    res.status(404).json({ error: 'None of the requested products are currently available.' });
    return;
  }

  const subtotalCents = items.reduce((sum, item) => sum + item.priceCents, 0);
  const pub = getPublicServerConfig();

  res.json({
    currency: 'USD',
    items,
    subtotalCents,
    providers: {
      razorpay: pub.flags.razorpay,
      paypal: pub.flags.paypal,
    },
  });
});

/**
 * POST /api/payments/razorpay/create-order
 * Creates a server-verified Razorpay order in USD cents.
 */
paymentsRouter.post('/razorpay/create-order', async (req: Request, res: Response) => {
  const secrets = getServerSecrets();
  if (!secrets.razorpayKeyId || !secrets.razorpayKeySecret) {
    res.status(503).json({
      error: 'Razorpay credentials (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET) are not configured yet.',
      code: 'PROVIDER_NOT_CONFIGURED',
    });
    return;
  }

  const parsed = CreateOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a valid email address and at least one product.' });
    return;
  }

  const items = await resolveAuthoritativeItems(parsed.data.productIds);
  if (items.length === 0) {
    res.status(404).json({ error: 'Selected products could not be verified.' });
    return;
  }

  const totalCents = items.reduce((sum, item) => sum + item.priceCents, 0);
  const receipt = `kv_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;

  try {
    const auth = Buffer.from(`${secrets.razorpayKeyId}:${secrets.razorpayKeySecret}`).toString(
      'base64'
    );
    const rpRes = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: totalCents,
        currency: 'USD',
        receipt,
        notes: {
          customer_email: parsed.data.customerEmail,
          product_ids: items.map((i) => i.productId).join(','),
        },
      }),
    });

    const rpData = (await rpRes.json()) as { id?: string; amount?: number; currency?: string; error?: { description?: string } };
    if (!rpRes.ok || !rpData.id) {
      res.status(502).json({
        error: rpData.error?.description || 'Razorpay could not create the payment order.',
      });
      return;
    }

    res.json({
      provider: 'razorpay',
      keyId: secrets.razorpayKeyId,
      orderId: rpData.id,
      amountCents: totalCents,
      currency: 'USD',
      items,
    });
  } catch (err) {
    console.error('[kinvai-payments] Razorpay create-order error:', err);
    res.status(502).json({ error: 'Unable to reach Razorpay right now. Please try again.' });
  }
});

/**
 * POST /api/payments/razorpay/verify
 * Verifies Razorpay HMAC-SHA256 payment signature on the server.
 */
paymentsRouter.post('/razorpay/verify', (req: Request, res: Response) => {
  const secrets = getServerSecrets();
  if (!secrets.razorpayKeySecret) {
    res.status(503).json({ error: 'Razorpay is not configured on this server.' });
    return;
  }

  const parsed = RazorpayVerifySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Missing payment verification fields.' });
    return;
  }

  const expected = crypto
    .createHmac('sha256', secrets.razorpayKeySecret)
    .update(`${parsed.data.razorpay_order_id}|${parsed.data.razorpay_payment_id}`)
    .digest('hex');

  const provided = parsed.data.razorpay_signature.toLowerCase();
  const a = Buffer.from(expected);
  const b = Buffer.from(provided);

  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    res.status(400).json({ error: 'Payment signature verification failed.' });
    return;
  }

  res.json({
    verified: true,
    orderId: parsed.data.razorpay_order_id,
    paymentId: parsed.data.razorpay_payment_id,
  });
});

/**
 * POST /api/payments/paypal/create-order
 * Creates a server-verified PayPal v2 order in USD.
 */
paymentsRouter.post('/paypal/create-order', async (req: Request, res: Response) => {
  const secrets = getServerSecrets();
  if (!secrets.paypalClientId || !secrets.paypalClientSecret) {
    res.status(503).json({
      error: 'PayPal credentials (PAYPAL_CLIENT_ID and PAYPAL_CLIENT_SECRET) are not configured yet.',
      code: 'PROVIDER_NOT_CONFIGURED',
    });
    return;
  }

  const parsed = CreateOrderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Enter a valid email address and at least one product.' });
    return;
  }

  const items = await resolveAuthoritativeItems(parsed.data.productIds);
  if (items.length === 0) {
    res.status(404).json({ error: 'Selected products could not be verified.' });
    return;
  }

  const totalCents = items.reduce((sum, item) => sum + item.priceCents, 0);
  const totalUsd = (totalCents / 100).toFixed(2);
  const baseUrl =
    secrets.paypalEnv === 'live'
      ? 'https://api-m.paypal.com'
      : 'https://api-m.sandbox.paypal.com';

  const appOrigin = (process.env.APP_URL || 'https://kinvai.arkvoid.com').replace(/\/+$/, '');

  try {
    const accessToken = await getPayPalAccessToken();
    const orderRes = await fetch(`${baseUrl}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        intent: 'CAPTURE',
        purchase_units: [
          {
            amount: {
              currency_code: 'USD',
              value: totalUsd,
            },
            description: `Kinvai Digital Systems (${items.length} ${items.length === 1 ? 'licence' : 'licences'})`,
          },
        ],
        application_context: {
          brand_name: 'Kinvai',
          shipping_preference: 'NO_SHIPPING',
          user_action: 'PAY_NOW',
          return_url: `${appOrigin}/checkout/success`,
          cancel_url: `${appOrigin}/checkout/cancelled`,
        },
      }),
    });

    const data = (await orderRes.json()) as {
      id?: string;
      links?: Array<{ rel?: string; href?: string }>;
      message?: string;
    };

    if (!orderRes.ok || !data.id) {
      res.status(502).json({ error: data.message || 'PayPal could not create the order.' });
      return;
    }

    const approveUrl = data.links?.find((l) => l.rel === 'approve')?.href ?? null;
    res.json({
      provider: 'paypal',
      orderId: data.id,
      approveUrl,
      amountCents: totalCents,
      currency: 'USD',
    });
  } catch (err) {
    console.error('[kinvai-payments] PayPal create-order error:', err);
    res.status(502).json({ error: 'Unable to reach PayPal right now. Please try again.' });
  }
});

/**
 * POST /api/payments/paypal/capture
 * Captures a previously approved PayPal order server-side.
 */
paymentsRouter.post('/paypal/capture', async (req: Request, res: Response) => {
  const secrets = getServerSecrets();
  if (!secrets.paypalClientId || !secrets.paypalClientSecret) {
    res.status(503).json({ error: 'PayPal is not configured on this server.' });
    return;
  }

  const parsed = PayPalCaptureSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: 'Missing PayPal order ID.' });
    return;
  }

  const baseUrl =
    secrets.paypalEnv === 'live'
      ? 'https://api-m.paypal.com'
      : 'https://api-m.sandbox.paypal.com';

  try {
    const accessToken = await getPayPalAccessToken();
    const captureRes = await fetch(
      `${baseUrl}/v2/checkout/orders/${encodeURIComponent(parsed.data.orderId)}/capture`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const data = (await captureRes.json()) as { id?: string; status?: string; message?: string };
    if (!captureRes.ok || data.status !== 'COMPLETED') {
      res.status(400).json({ error: data.message || 'PayPal capture did not complete.' });
      return;
    }

    res.json({ verified: true, orderId: data.id, status: data.status });
  } catch (err) {
    console.error('[kinvai-payments] PayPal capture error:', err);
    res.status(502).json({ error: 'Unable to verify PayPal payment right now.' });
  }
});
