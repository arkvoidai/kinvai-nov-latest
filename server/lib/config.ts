export interface ServerPublicConfig {
  siteUrl: string;
  appUrl: string;
  supabaseUrl: string;
  supabasePublishableKey: string;
  flags: {
    razorpay: boolean;
    paypal: boolean;
    googleOAuth: boolean;
    supabaseAuth: boolean;
    allowSeedFallback: boolean;
  };
}

export interface ServerSecrets {
  supabaseUrl: string;
  supabaseServiceRoleKey: string;
  googleClientId: string;
  googleClientSecret: string;
  geminiApiKey: string;
  geminiImageModel: string;
  razorpayKeyId: string;
  razorpayKeySecret: string;
  razorpayWebhookSecret: string;
  paypalClientId: string;
  paypalClientSecret: string;
  paypalWebhookId: string;
  paypalEnv: 'sandbox' | 'live';
}

function parseBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value === '') return fallback;
  return value.toLowerCase() === 'true' || value === '1';
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function isValidSupabaseConfig(url: string, key: string): boolean {
  if (!url || !key) return false;
  if (!isValidHttpUrl(url)) return false;
  // A valid Supabase anon/publishable key is a JWT or sb_publishable_ token, never a URL
  if (/^https?:\/\//i.test(key) || key.length < 20) return false;
  return true;
}

export function getPublicServerConfig(): ServerPublicConfig {
  const rawSiteUrl = (process.env.SITE_URL || '').trim().replace(/\/+$/, '');
  const siteUrl = isValidHttpUrl(rawSiteUrl) ? rawSiteUrl : 'https://kinvai.arkvoid.com';
  const rawAppUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  const appUrl = isValidHttpUrl(rawAppUrl) ? rawAppUrl : '';

  const rawSupabaseUrl = (process.env.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const rawSupabaseKey = (process.env.SUPABASE_PUBLISHABLE_KEY || '').trim();
  const supabaseValid = isValidSupabaseConfig(rawSupabaseUrl, rawSupabaseKey);
  const supabaseUrl = supabaseValid ? rawSupabaseUrl : '';
  const supabasePublishableKey = supabaseValid ? rawSupabaseKey : '';

  const razorpayConfigured = Boolean(
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );
  const paypalConfigured = Boolean(
    process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET
  );
  const googleOAuthConfigured = Boolean(
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
  );
  const supabaseAuthConfigured = supabaseValid;
  const allowSeedFallback = supabaseValid
    ? parseBool(process.env.ALLOW_SEED_FALLBACK, true)
    : true;

  return {
    siteUrl,
    appUrl,
    supabaseUrl,
    supabasePublishableKey,
    flags: {
      razorpay: razorpayConfigured,
      paypal: paypalConfigured,
      googleOAuth: googleOAuthConfigured,
      supabaseAuth: supabaseAuthConfigured,
      allowSeedFallback,
    },
  };
}

export function getServerSecrets(): ServerSecrets {
  return {
    supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
    supabaseServiceRoleKey: (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim(),
    googleClientId: (process.env.GOOGLE_CLIENT_ID || '').trim(),
    googleClientSecret: (process.env.GOOGLE_CLIENT_SECRET || '').trim(),
    geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
    geminiImageModel: (process.env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image').trim(),
    razorpayKeyId: (process.env.RAZORPAY_KEY_ID || '').trim(),
    razorpayKeySecret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
    razorpayWebhookSecret: (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim(),
    paypalClientId: (process.env.PAYPAL_CLIENT_ID || '').trim(),
    paypalClientSecret: (process.env.PAYPAL_CLIENT_SECRET || '').trim(),
    paypalWebhookId: (process.env.PAYPAL_WEBHOOK_ID || '').trim(),
    paypalEnv: process.env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox',
  };
}

export function serializePublicConfigScript(config: ServerPublicConfig): string {
  const safeJson = JSON.stringify(config)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
  return `<script>window.__KINVAI__ = ${safeJson};</script>`;
}
