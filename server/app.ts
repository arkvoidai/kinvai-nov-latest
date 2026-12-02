import compression from 'compression';
import express, { type Express } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { getPublicServerConfig, serializePublicConfigScript } from './lib/config.ts';
import { createRateLimitMiddleware } from './lib/rateLimit.ts';
import {
  centralErrorHandler,
  closedCorsMiddleware,
  requestIdMiddleware,
  securityHeadersMiddleware,
} from './lib/security.ts';
import { adminImageRouter } from './routes/adminImage.ts';
import { authRouter } from './routes/auth.ts';
import { downloadsRouter } from './routes/downloads.ts';
import { formsRouter } from './routes/forms.ts';
import { healthRouter } from './routes/health.ts';
import { paymentsRouter } from './routes/payments.ts';
import { seoRouter } from './routes/seo.ts';
import { webhooksRouter } from './routes/webhooks.ts';
import { getSupabaseAdmin } from './services/supabaseAdmin.ts';

export interface CreateAppOptions {
  disableVite?: boolean;
  apiRateLimitMax?: number;
}

const NOINDEX_PREFIXES = [
  '/design',
  '/admin',
  '/account',
  '/checkout',
  '/saved',
  '/cart-redirect',
  '/auth',
];

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildPublicCover1600Url(
  supabaseUrl: string,
  coverPath: string | null | undefined
): string | null {
  if (!supabaseUrl || !coverPath) return null;
  const trimmed = coverPath.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  const normalized = trimmed
    .replace(/^\/+/, '')
    .replace(/\/+$/, '')
    .replace(/\/(480|960|1600)\.webp$/i, '');
  const cleanHost = supabaseUrl.trim().replace(/\/+$/, '');
  return `${cleanHost}/storage/v1/object/public/product-media/${normalized}/1600.webp`;
}

async function resolveRouteOgImage(pathname: string, supabaseUrl: string): Promise<string | null> {
  if (!supabaseUrl) return null;
  const supabaseAdmin = getSupabaseAdmin();
  if (!supabaseAdmin) return null;

  try {
    const productMatch = pathname.match(/^\/products\/([^/]+)\/?$/);
    if (productMatch) {
      const slug = decodeURIComponent(productMatch[1]);
      const { data } = await supabaseAdmin
        .from('products')
        .select('cover_path')
        .eq('slug', slug)
        .eq('status', 'published')
        .maybeSingle();
      return buildPublicCover1600Url(supabaseUrl, data?.cover_path);
    }

    const collectionMatch = pathname.match(/^\/collections\/([^/]+)\/?$/);
    if (collectionMatch) {
      const slug = decodeURIComponent(collectionMatch[1]);
      const { data: col } = await supabaseAdmin
        .from('collections')
        .select('id')
        .eq('slug', slug)
        .eq('is_active', true)
        .maybeSingle();
      if (!col?.id) return null;

      const { data: firstProduct } = await supabaseAdmin
        .from('products')
        .select('cover_path')
        .eq('collection_id', col.id)
        .eq('status', 'published')
        .not('cover_path', 'is', null)
        .order('is_featured', { ascending: false })
        .order('featured_rank', { ascending: true, nullsFirst: false })
        .limit(1)
        .maybeSingle();

      return buildPublicCover1600Url(supabaseUrl, firstProduct?.cover_path);
    }
  } catch {
    return null;
  }

  return null;
}

async function injectHtml(template: string, pathname: string): Promise<string> {
  const pubConfig = getPublicServerConfig();
  const configScript = serializePublicConfigScript(pubConfig);

  const shouldNoindex = NOINDEX_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  const ogImage = shouldNoindex
    ? null
    : await resolveRouteOgImage(pathname, pubConfig.supabaseUrl);

  const canonicalUrl = `${pubConfig.siteUrl}${pathname === '/' ? '' : pathname}`;
  const seoLines = [
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
    shouldNoindex ? '<meta name="robots" content="noindex, nofollow" />' : '',
    ogImage ? `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />` : '',
    ogImage ? `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />` : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  let html = template;
  if (html.includes('<!--__KINVAI_SEO__-->')) {
    html = html.replace('<!--__KINVAI_SEO__-->', seoLines);
  } else {
    html = html.replace('</head>', `    ${seoLines}\n  </head>`);
  }

  if (html.includes('<!--__KINVAI_CONFIG__-->')) {
    html = html.replace('<!--__KINVAI_CONFIG__-->', configScript);
  } else {
    html = html.replace('</head>', `    ${configScript}\n  </head>`);
  }

  return html;
}

export async function createApp(options: CreateAppOptions = {}): Promise<Express> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(requestIdMiddleware);
  app.use(securityHeadersMiddleware);
  app.use(compression());

  // Closed CORS on all API endpoints
  app.use('/api', closedCorsMiddleware);

  // Raw-body parsing MUST be mounted before express.json() for webhook signature verification
  app.use('/api/webhooks', webhooksRouter);

  // Global rate limiting on API routes
  const apiLimiter = createRateLimitMiddleware({
    windowMs: 60_000,
    maxRequests: options.apiRateLimitMax ?? 120,
    keyPrefix: 'api',
  });
  app.use('/api', apiLimiter);

  // Admin image generation route mounts its own 10mb JSON parser & stealth admin check
  app.use('/api/admin/image', adminImageRouter);

  // Default compact JSON parser for remaining routes (each POST router enforces its own tighter limit)
  app.use(express.json({ limit: '256kb' }));

  // Health, status & SEO routes
  app.use(healthRouter);
  app.use(seoRouter);

  // API route modules
  app.use('/api/auth', authRouter);
  app.use('/api/payments', paymentsRouter);
  app.use('/api/download', downloadsRouter);
  app.use('/api/downloads', downloadsRouter);
  app.use('/api/forms', formsRouter);
  app.use('/api', formsRouter);

  // Unknown API routes return clean JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({
      error: 'API endpoint not found.',
      requestId: res.locals.requestId,
    });
  });

  if (!options.disableVite) {
    const rootDir = process.cwd();
    const distDir = path.resolve(rootDir, 'dist');
    const isProd =
      process.env.NODE_ENV === 'production' && fs.existsSync(path.join(distDir, 'index.html'));

    if (!isProd) {
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'custom',
      });

      app.use(vite.middlewares);

      app.get('*', async (req, res, next) => {
        try {
          const url = req.originalUrl;
          const indexPath = path.resolve(rootDir, 'index.html');
          let template = fs.readFileSync(indexPath, 'utf-8');
          template = await vite.transformIndexHtml(url, template);
          const html = await injectHtml(template, req.path);
          res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
        } catch (err) {
          if (err instanceof Error) {
            vite.ssrFixStacktrace(err);
          }
          next(err);
        }
      });
    } else {
      app.use(
        express.static(distDir, {
          index: false,
          maxAge: '7d',
        })
      );

      const distIndexHtml = fs.readFileSync(path.join(distDir, 'index.html'), 'utf-8');
      app.get('*', async (req, res, next) => {
        try {
          const html = await injectHtml(distIndexHtml, req.path);
          res.status(200).set({ 'Content-Type': 'text/html; charset=utf-8' }).end(html);
        } catch (err) {
          next(err);
        }
      });
    }
  }

  // Central error handler without stack traces
  app.use(centralErrorHandler);

  return app;
}
