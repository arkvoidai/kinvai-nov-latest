import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getPublicServerConfig } from './config.ts';

export function isPreviewEnvironment(req: Request): boolean {
  const host = (req.headers.host || '').toLowerCase();
  const appUrl = (process.env.APP_URL || '').toLowerCase();
  return (
    process.env.NODE_ENV !== 'production' ||
    host.includes('localhost') ||
    host.includes('127.0.0.1') ||
    host.includes('.run.app') ||
    appUrl.includes('.run.app')
  );
}

/**
 * Generates and propagates an opaque request ID for structured error logs without exposing secrets.
 */
export function requestIdMiddleware(req: Request, res: Response, next: NextFunction): void {
  const incoming = req.headers['x-request-id'];
  const requestId =
    typeof incoming === 'string' && /^[a-zA-Z0-9._-]{8,64}$/.test(incoming.trim())
      ? incoming.trim()
      : crypto.randomUUID();
  res.locals.requestId = requestId;
  res.setHeader('X-Request-Id', requestId);
  next();
}

/**
 * Builds Content-Security-Policy-Report-Only header covering self, Supabase, PayPal, and Razorpay hosts.
 */
export function buildCspReportOnlyHeader(supabaseUrl: string, includeFrameAncestors: boolean): string {
  let supabaseOrigin = '';
  let supabaseWs = '';
  if (supabaseUrl) {
    try {
      const parsed = new URL(supabaseUrl);
      supabaseOrigin = parsed.origin;
      supabaseWs = `${parsed.protocol === 'https:' ? 'wss:' : 'ws:'}//${parsed.host}`;
    } catch {
      supabaseOrigin = '';
    }
  }

  const connectSrc = [
    "'self'",
    supabaseOrigin,
    supabaseWs,
    'https://api.razorpay.com',
    'https://lumberjack.razorpay.com',
    'https://www.paypal.com',
    'https://www.sandbox.paypal.com',
    'https://api-m.paypal.com',
    'https://api-m.sandbox.paypal.com',
  ].filter(Boolean);

  const scriptSrc = [
    "'self'",
    "'unsafe-inline'",
    'https://checkout.razorpay.com',
    'https://www.paypal.com',
    'https://www.sandbox.paypal.com',
  ];

  const frameSrc = [
    "'self'",
    'https://api.razorpay.com',
    'https://checkout.razorpay.com',
    'https://www.paypal.com',
    'https://www.sandbox.paypal.com',
  ];

  const imgSrc = [
    "'self'",
    'data:',
    'blob:',
    supabaseOrigin,
    'https://lh3.googleusercontent.com',
    'https://www.paypalobjects.com',
  ].filter(Boolean);

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc.join(' ')}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    `img-src ${imgSrc.join(' ')}`,
    `connect-src ${connectSrc.join(' ')}`,
    `frame-src ${frameSrc.join(' ')}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://www.paypal.com https://www.sandbox.paypal.com",
  ];

  if (includeFrameAncestors) {
    directives.push("frame-ancestors 'self'");
  }

  return directives.join('; ');
}

export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction): void {
  const pub = getPublicServerConfig();
  const preview = isPreviewEnvironment(req);

  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(self)');
  res.setHeader(
    'Content-Security-Policy-Report-Only',
    buildCspReportOnlyHeader(pub.supabaseUrl, !preview)
  );

  if (process.env.NODE_ENV === 'production' && !preview) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    res.setHeader('Content-Security-Policy', "frame-ancestors 'self'");
  }

  next();
}

function getAllowedCorsOrigins(req: Request): Set<string> {
  const pub = getPublicServerConfig();
  const allowed = new Set<string>();

  for (const candidate of [pub.siteUrl, pub.appUrl]) {
    if (!candidate) continue;
    try {
      allowed.add(new URL(candidate).origin);
    } catch {
      // ignore invalid
    }
  }

  const host =
    (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.headers.host || '';
  const proto =
    (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'http';
  if (host) {
    allowed.add(`${proto}://${host}`);
    allowed.add(`https://${host}`);
    allowed.add(`http://${host}`);
  }

  return allowed;
}

/**
 * Closed CORS policy for /api routes:
 * - Same-origin or allowlisted origins receive explicit Access-Control-Allow-Origin.
 * - Unlisted browser origins on preflight or mutating requests receive 403.
 */
export function closedCorsMiddleware(req: Request, res: Response, next: NextFunction): void {
  res.setHeader('Vary', 'Origin');
  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }

  const allowed = getAllowedCorsOrigins(req);
  if (allowed.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
    return;
  }

  if (req.method === 'OPTIONS' || req.method !== 'GET') {
    res.status(403).json({
      error: 'Origin not allowed.',
      requestId: res.locals.requestId,
    });
    return;
  }

  next();
}

export function centralErrorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const requestId = typeof res.locals.requestId === 'string' ? res.locals.requestId : 'unknown';

  // Detect malformed JSON / payload too large from express.json()
  const statusLike =
    typeof err === 'object' && err !== null && 'status' in err
      ? Number((err as { status?: unknown }).status)
      : 500;
  const status = statusLike >= 400 && statusLike < 500 ? statusLike : 500;

  const message = err instanceof Error ? err.message : 'Unknown error';
  console.error(
    JSON.stringify({
      level: 'error',
      service: 'kinvai',
      requestId,
      method: req.method,
      path: req.path,
      status,
      message,
    })
  );

  if (res.headersSent) return;

  if (status === 413) {
    res.status(413).json({ error: 'Request body too large.', requestId });
    return;
  }
  if (status === 400) {
    res.status(400).json({ error: 'Invalid request payload.', requestId });
    return;
  }

  res.status(500).json({ error: 'Internal server error.', requestId });
}
