import { Router } from 'express';
import { getBuildMetadata, getPublicServerConfig } from '../lib/config.ts';
import { getSupabaseAdmin } from '../services/supabaseAdmin.ts';

export const healthRouter = Router();

healthRouter.get('/healthz', (_req, res) => {
  const pub = getPublicServerConfig();
  const build = getBuildMetadata();
  res.status(200).json({
    status: 'ok',
    service: 'kinvai',
    version: build.version,
    commit: build.commit,
    timestamp: new Date().toISOString(),
    supabaseConfigured: Boolean(pub.supabaseUrl && pub.supabaseAnonKey),
    flags: pub.flags,
  });
});

healthRouter.get('/api/status', async (_req, res) => {
  const pub = getPublicServerConfig();
  const build = getBuildMetadata();
  const supabaseAdmin = getSupabaseAdmin();

  let supabaseReachable = false;
  let publishedProductCount = 0;

  if (supabaseAdmin) {
    try {
      const { count, error } = await supabaseAdmin
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'published');

      if (!error) {
        supabaseReachable = true;
        publishedProductCount = typeof count === 'number' ? count : 0;
      }
    } catch {
      supabaseReachable = false;
    }
  }

  const seedFallbackActive =
    pub.flags.allowSeedFallback && (!supabaseReachable || publishedProductCount === 0);

  res.status(200).json({
    version: build.version,
    commit: build.commit,
    supabaseReachable,
    publishedProductCount,
    providers: {
      razorpay: pub.flags.razorpay,
      paypal: pub.flags.paypal,
    },
    seedFallbackActive,
  });
});
