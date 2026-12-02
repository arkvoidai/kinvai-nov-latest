import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.ts';
import { isAdminProfile } from './lib/adminAuth.ts';
import { assertServerConfig, getPublicServerConfig, validateServerEnv } from './lib/config.ts';

describe('server HTTP contract & hardening', () => {
  it('GET /healthz returns ok status, version, commit, and security headers', async () => {
    const app = await createApp({ disableVite: true });
    const res = await request(app).get('/healthz');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('kinvai');
    expect(typeof res.body.version).toBe('string');
    expect(typeof res.body.commit).toBe('string');
    expect(typeof res.body.timestamp).toBe('string');

    expect(res.headers['x-request-id']).toBeTruthy();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['referrer-policy']).toBe('strict-origin-when-cross-origin');
    expect(res.headers['permissions-policy']).toContain('camera=()');
    expect(res.headers['content-security-policy-report-only']).toContain("default-src 'self'");
    expect(res.headers['content-security-policy-report-only']).toContain('https://api.razorpay.com');
    expect(res.headers['content-security-policy-report-only']).toContain('https://www.paypal.com');
  });

  it('GET /api/status returns required telemetry fields without leaking secrets', async () => {
    const app = await createApp({ disableVite: true });
    const res = await request(app).get('/api/status');

    expect(res.status).toBe(200);
    expect(typeof res.body.version).toBe('string');
    expect(typeof res.body.commit).toBe('string');
    expect(typeof res.body.supabaseReachable).toBe('boolean');
    expect(typeof res.body.publishedProductCount).toBe('number');
    expect(typeof res.body.providers?.razorpay).toBe('boolean');
    expect(typeof res.body.providers?.paypal).toBe('boolean');
    expect(typeof res.body.seedFallbackActive).toBe('boolean');
    expect(res.body).not.toHaveProperty('supabaseServiceRoleKey');
  });

  it('GET /robots.txt disallows private routes and declares Sitemap', async () => {
    const app = await createApp({ disableVite: true });
    const res = await request(app).get('/robots.txt');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/plain');
    expect(res.text).toContain('Disallow: /admin');
    expect(res.text).toContain('Disallow: /account');
    expect(res.text).toContain('Disallow: /checkout');
    expect(res.text).toContain('Sitemap:');
  });

  it('GET /sitemap.xml returns valid XML urlset', async () => {
    const app = await createApp({ disableVite: true });
    const res = await request(app).get('/sitemap.xml');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('application/xml');
    expect(res.text).toContain('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">');
    expect(res.text).toContain('/shop</loc>');
  });

  it('unknown /api/* route returns clean JSON 404 with requestId and no stack trace', async () => {
    const app = await createApp({ disableVite: true });
    const res = await request(app).get('/api/does-not-exist');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('API endpoint not found.');
    expect(typeof res.body.requestId).toBe('string');
    expect(res.body).not.toHaveProperty('stack');
  });

  it('rate limiter enforces 429 once threshold is exceeded', async () => {
    const app = await createApp({ disableVite: true, apiRateLimitMax: 3 });

    const r1 = await request(app).get('/api/status');
    const r2 = await request(app).get('/api/status');
    const r3 = await request(app).get('/api/status');
    const r4 = await request(app).get('/api/status');

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r3.status).toBe(200);
    expect(r4.status).toBe(429);
    expect(r4.body.error).toContain('Too many requests');
  });

  it('closed CORS rejects unlisted cross-origin POST requests', async () => {
    const app = await createApp({ disableVite: true });
    const res = await request(app)
      .post('/api/payments/quote')
      .set('Origin', 'https://untrusted.example')
      .send({ productIds: ['tool-runway'] });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('Origin not allowed.');
  });
});

describe('server config validation & admin predicate', () => {
  it('allows empty optional credentials in development', () => {
    const result = validateServerEnv({ NODE_ENV: 'development' });
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('refuses to start in production without SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, and SITE_URL', () => {
    const result = validateServerEnv({ NODE_ENV: 'production' });
    expect(result.ok).toBe(false);
    expect(result.errors.some((e) => e.includes('SUPABASE_URL'))).toBe(true);
    expect(result.errors.some((e) => e.includes('SUPABASE_SERVICE_ROLE_KEY'))).toBe(true);
    expect(result.errors.some((e) => e.includes('SITE_URL'))).toBe(true);
    expect(() => assertServerConfig({ NODE_ENV: 'production' })).toThrow();
  });

  it('accepts valid production config and supports SUPABASE_ANON_KEY', () => {
    const env = {
      NODE_ENV: 'production',
      SITE_URL: 'https://kinvai.arkvoid.com',
      SUPABASE_URL: 'https://example.supabase.co',
      SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.valid-anon-token',
      SUPABASE_SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.valid-service-token',
    };
    const result = validateServerEnv(env);
    expect(result.ok).toBe(true);

    const pub = getPublicServerConfig(env);
    expect(pub.supabaseAnonKey).toBe(env.SUPABASE_ANON_KEY);
    expect(pub.supabasePublishableKey).toBe(env.SUPABASE_ANON_KEY);
    expect(pub.flags.supabaseAuth).toBe(true);
  });

  it('rejects malformed URLs in config validation', () => {
    const result = validateServerEnv({
      NODE_ENV: 'development',
      SUPABASE_URL: 'not-a-valid-url',
    });
    expect(result.ok).toBe(false);
  });

  it('admin helper accepts profiles.is_admin = true or profiles.role = admin', () => {
    expect(isAdminProfile({ is_admin: true })).toBe(true);
    expect(isAdminProfile({ role: 'admin' })).toBe(true);
    expect(isAdminProfile({ role: 'ADMIN' })).toBe(true);
    expect(isAdminProfile({ is_admin: false, role: 'customer' })).toBe(false);
    expect(isAdminProfile(null)).toBe(false);
  });
});
