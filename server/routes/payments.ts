import crypto from 'node:crypto';
import express, { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { getPublicServerConfig, getServerSecrets } from '../lib/config.ts';
import { AUTHORITATIVE_CATALOG } from '../lib/paymentCatalog.ts';
import { createRateLimitMiddleware } from '../lib/rateLimit.ts';
import { getSupabaseAdmin } from '../services/supabaseAdmin.ts';

export const paymentsRouter = Router();

paymentsRouter.use(express.json({ limit: '64kb' }));

const quoteLimiter = createRateLimitMiddleware({
  windowMs: 60_000,
  maxRequests: 30,
  keyPrefix: 'pay-quote',
});

const orderCreateLimiter = createRateLimitMiddleware({
  windowMs: 60_000,
  maxRequests: 15,
  keyPrefix: 'pay-create',
});

const paymentVerifyLimiter = createRateLimitMiddleware({
  windowMs: 60_000,
  maxRequests: 20,
  keyPrefix: 'pay-verify',
});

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

paymentsRouter.post('/quote', quoteLimiter, async (req: Request, res: Response) => {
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

paymentsRouter.post(
  '/razorpay/create-order',
  orderCreateLimiter,
  async (req: Request, res: Response) => {
    const secrets = getServerSecrets();
    if (!secrets.razorpayKeyId || !secrets.razorpayKeySecret) {
      res.status(503).json({
        error: 'Razorpay credentials are not configured yet.',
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

      const rpData = (await rpRes.json()) as {
        id?: string;
        error?: { description?: string };
      };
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
    } catch {
      res.status(502).json({ error: 'Unable to reach Razorpay right now. Try again.' });
    }
  }
);

paymentsRouter.post('/razorpay/verify', paymentVerifyLimiter, (req: Request, res: Response) => {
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

paymentsRouter.post(
  '/paypal/create-order',
  orderCreateLimiter,
  async (req: Request, res: Response) => {
    const secrets = getServerSecrets();
    if (!secrets.paypalClientId || !secrets.paypalClientSecret) {
      res.status(503).json({
        error: 'PayPal credentials are not configured yet.',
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

    const pub = getPublicServerConfig();
    const appOrigin = (pub.appUrl || pub.siteUrl).replace(/\/+$/, '');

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
              description: `Kinvai (${items.length} ${items.length === 1 ? 'licence' : 'licences'})`,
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
    } catch {
      res.status(502).json({ error: 'Unable to reach PayPal right now. Try again.' });
    }
  }
);

paymentsRouter.post(
  '/paypal/capture',
  paymentVerifyLimiter,
  async (req: Request, res: Response) => {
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
    } catch {
      res.status(502).json({ error: 'Unable to verify PayPal payment right now.' });
    }
  }
);
