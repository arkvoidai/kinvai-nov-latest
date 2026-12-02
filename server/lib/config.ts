import { z } from 'zod';

const optionalNonEmpty = z
  .string()
  .optional()
  .transform((v) => (v ?? '').trim());

const optionalUrl = z
  .string()
  .optional()
  .transform((v) => (v ?? '').trim().replace(/\/+$/, ''))
  .refine(
    (v) => {
      if (!v) return true;
      try {
        const parsed = new URL(v);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
      } catch {
        return false;
      }
    },
    { message: 'Must be a valid http(s) URL' }
  );

const emptyToUndefined = (val: unknown) =>
  typeof val === 'string' && val.trim() === '' ? undefined : val;

export const ServerEnvSchema = z.object({
  NODE_ENV: z.preprocess(
    emptyToUndefined,
    z.enum(['development', 'test', 'production']).optional().default('development')
  ),
  PORT: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(65535).optional().default(3000)
  ),
  SITE_URL: optionalUrl,
  APP_URL: optionalUrl,

  SUPABASE_URL: optionalUrl,
  SUPABASE_ANON_KEY: optionalNonEmpty,
  SUPABASE_PUBLISHABLE_KEY: optionalNonEmpty,
  SUPABASE_SERVICE_ROLE_KEY: optionalNonEmpty,

  GEMINI_API_KEY: optionalNonEmpty,
  GEMINI_IMAGE_MODEL: optionalNonEmpty,

  RAZORPAY_KEY_ID: optionalNonEmpty,
  RAZORPAY_KEY_SECRET: optionalNonEmpty,
  RAZORPAY_WEBHOOK_SECRET: optionalNonEmpty,

  PAYPAL_CLIENT_ID: optionalNonEmpty,
  PAYPAL_CLIENT_SECRET: optionalNonEmpty,
  PAYPAL_ENV: z.preprocess(
    emptyToUndefined,
    z.enum(['sandbox', 'live']).optional().default('sandbox')
  ),
  PAYPAL_WEBHOOK_ID: optionalNonEmpty,

  RESEND_API_KEY: optionalNonEmpty,
  EMAIL_FROM: optionalNonEmpty,

  GOOGLE_CLIENT_ID: optionalNonEmpty,
  GOOGLE_CLIENT_SECRET: optionalNonEmpty,

  ALLOW_SEED_FALLBACK: optionalNonEmpty,
  APP_VERSION: optionalNonEmpty,
  GIT_COMMIT: optionalNonEmpty,
  VERCEL_GIT_COMMIT_SHA: optionalNonEmpty,
  K_REVISION: optionalNonEmpty,
});

export type ValidatedServerEnv = z.infer<typeof ServerEnvSchema>;

export interface ServerPublicConfig {
  siteUrl: string;
  appUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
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
  resendApiKey: string;
  emailFrom: string;
}

export interface ConfigValidationResult {
  ok: boolean;
  env?: ValidatedServerEnv;
  errors: string[];
}

export interface ConfigCapabilitySummary {
  supabasePublic: boolean;
  supabaseAdmin: boolean;
  geminiImages: boolean;
  razorpay: boolean;
  razorpayWebhook: boolean;
  paypal: boolean;
  paypalWebhook: boolean;
  email: boolean;
  googleOAuth: boolean;
  seedFallback: boolean;
}

function parseBool(value: string | undefined, fallback: boolean): boolean {
  if (!value) return fallback;
  const lower = value.toLowerCase();
  return lower === 'true' || lower === '1';
}

function isValidSupabaseKey(key: string): boolean {
  if (!key) return false;
  if (/^https?:\/\//i.test(key) || key.length < 20) return false;
  return true;
}

function isValidSupabasePair(url: string, key: string): boolean {
  return Boolean(url && isValidSupabaseKey(key));
}

export function validateServerEnv(
  rawEnv: Record<string, string | undefined> = process.env
): ConfigValidationResult {
  const parsed = ServerEnvSchema.safeParse(rawEnv);
  if (!parsed.success) {
    return {
      ok: false,
      errors: parsed.error.issues.map(
        (issue) => `${issue.path.join('.') || 'env'}: ${issue.message}`
      ),
    };
  }

  const env = parsed.data;
  const errors: string[] = [];

  if (env.NODE_ENV === 'production') {
    if (!env.SUPABASE_URL) {
      errors.push('SUPABASE_URL is required in production.');
    }
    if (!env.SUPABASE_SERVICE_ROLE_KEY) {
      errors.push('SUPABASE_SERVICE_ROLE_KEY is required in production.');
    }
    if (!env.SITE_URL) {
      errors.push('SITE_URL is required in production.');
    }
  }

  if (errors.length > 0) {
    return { ok: false, env, errors };
  }

  return { ok: true, env, errors: [] };
}

export function assertServerConfig(
  rawEnv: Record<string, string | undefined> = process.env
): ValidatedServerEnv {
  const result = validateServerEnv(rawEnv);
  if (!result.ok || !result.env) {
    const details = result.errors.join(' | ');
    throw new Error(`Invalid Kinvai server configuration: ${details}`);
  }
  return result.env;
}

function getSafeEnv(rawEnv: Record<string, string | undefined> = process.env): ValidatedServerEnv {
  const parsed = ServerEnvSchema.safeParse(rawEnv);
  if (parsed.success) return parsed.data;
  return ServerEnvSchema.parse({
    NODE_ENV: rawEnv.NODE_ENV === 'production' || rawEnv.NODE_ENV === 'test' ? rawEnv.NODE_ENV : 'development',
    PORT: rawEnv.PORT,
  });
}

export function getPublicServerConfig(
  rawEnv: Record<string, string | undefined> = process.env
): ServerPublicConfig {
  const env = getSafeEnv(rawEnv);
  const siteUrl = env.SITE_URL || 'https://kinvai.arkvoid.com';
  const appUrl = env.APP_URL || '';

  const resolvedAnonKey = env.SUPABASE_ANON_KEY || env.SUPABASE_PUBLISHABLE_KEY;
  const supabaseValid = isValidSupabasePair(env.SUPABASE_URL, resolvedAnonKey);
  const supabaseUrl = supabaseValid ? env.SUPABASE_URL : '';
  const supabaseAnonKey = supabaseValid ? resolvedAnonKey : '';

  const razorpayConfigured = Boolean(env.RAZORPAY_KEY_ID && env.RAZORPAY_KEY_SECRET);
  const paypalConfigured = Boolean(env.PAYPAL_CLIENT_ID && env.PAYPAL_CLIENT_SECRET);
  const googleOAuthConfigured = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  const allowSeedFallback = supabaseValid ? parseBool(env.ALLOW_SEED_FALLBACK, true) : true;

  return {
    siteUrl,
    appUrl,
    supabaseUrl,
    supabaseAnonKey,
    supabasePublishableKey: supabaseAnonKey,
    flags: {
      razorpay: razorpayConfigured,
      paypal: paypalConfigured,
      googleOAuth: googleOAuthConfigured,
      supabaseAuth: supabaseValid,
      allowSeedFallback,
    },
  };
}

export function getServerSecrets(
  rawEnv: Record<string, string | undefined> = process.env
): ServerSecrets {
  const env = getSafeEnv(rawEnv);
  return {
    supabaseUrl: env.SUPABASE_URL,
    supabaseServiceRoleKey: env.SUPABASE_SERVICE_ROLE_KEY,
    googleClientId: env.GOOGLE_CLIENT_ID,
    googleClientSecret: env.GOOGLE_CLIENT_SECRET,
    geminiApiKey: env.GEMINI_API_KEY,
    geminiImageModel: env.GEMINI_IMAGE_MODEL || 'gemini-3.1-flash-image',
    razorpayKeyId: env.RAZORPAY_KEY_ID,
    razorpayKeySecret: env.RAZORPAY_KEY_SECRET,
    razorpayWebhookSecret: env.RAZORPAY_WEBHOOK_SECRET,
    paypalClientId: env.PAYPAL_CLIENT_ID,
    paypalClientSecret: env.PAYPAL_CLIENT_SECRET,
    paypalWebhookId: env.PAYPAL_WEBHOOK_ID,
    paypalEnv: env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox',
    resendApiKey: env.RESEND_API_KEY,
    emailFrom: env.EMAIL_FROM,
  };
}

export function getConfigCapabilitySummary(
  rawEnv: Record<string, string | undefined> = process.env
): ConfigCapabilitySummary {
  const pub = getPublicServerConfig(rawEnv);
  const sec = getServerSecrets(rawEnv);
  return {
    supabasePublic: pub.flags.supabaseAuth,
    supabaseAdmin: isValidSupabasePair(sec.supabaseUrl, sec.supabaseServiceRoleKey),
    geminiImages: Boolean(sec.geminiApiKey),
    razorpay: pub.flags.razorpay,
    razorpayWebhook: Boolean(sec.razorpayWebhookSecret),
    paypal: pub.flags.paypal,
    paypalWebhook: Boolean(sec.paypalWebhookId),
    email: Boolean(sec.resendApiKey && sec.emailFrom),
    googleOAuth: pub.flags.googleOAuth,
    seedFallback: pub.flags.allowSeedFallback,
  };
}

export function logStartupConfigTable(
  rawEnv: Record<string, string | undefined> = process.env
): ConfigCapabilitySummary {
  const summary = getConfigCapabilitySummary(rawEnv);
  const rows: Array<[string, boolean]> = [
    ['supabase.public', summary.supabasePublic],
    ['supabase.admin', summary.supabaseAdmin],
    ['gemini.images', summary.geminiImages],
    ['payments.razorpay', summary.razorpay],
    ['webhooks.razorpay', summary.razorpayWebhook],
    ['payments.paypal', summary.paypal],
    ['webhooks.paypal', summary.paypalWebhook],
    ['email.resend', summary.email],
    ['auth.googleOAuth', summary.googleOAuth],
    ['catalog.seedFallback', summary.seedFallback],
  ];
  const lines = rows.map(([group, ok]) => `  ${group.padEnd(22)} ${ok ? 'configured' : 'off'}`);
  console.log(`[kinvai] startup configuration:\n${lines.join('\n')}`);
  return summary;
}

export function getBuildMetadata(
  rawEnv: Record<string, string | undefined> = process.env
): { version: string; commit: string } {
  const env = getSafeEnv(rawEnv);
  return {
    version: env.APP_VERSION || '0.1.0',
    commit: env.GIT_COMMIT || env.VERCEL_GIT_COMMIT_SHA || env.K_REVISION || 'local',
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
