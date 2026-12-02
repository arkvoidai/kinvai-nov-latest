export interface KinvaiPublicFlags {
  razorpay: boolean;
  paypal: boolean;
  googleOAuth: boolean;
  supabaseAuth: boolean;
  allowSeedFallback: boolean;
}

export interface KinvaiPublicConfig {
  siteUrl: string;
  appUrl: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  supabasePublishableKey: string;
  flags: KinvaiPublicFlags;
}

declare global {
  interface Window {
    __KINVAI__?: Partial<KinvaiPublicConfig>;
  }
}

const DEFAULT_CONFIG: KinvaiPublicConfig = {
  siteUrl: 'https://kinvai.arkvoid.com',
  appUrl: '',
  supabaseUrl: '',
  supabaseAnonKey: '',
  supabasePublishableKey: '',
  flags: {
    razorpay: false,
    paypal: false,
    googleOAuth: false,
    supabaseAuth: false,
    allowSeedFallback: true,
  },
};

export function getPublicConfig(): KinvaiPublicConfig {
  if (typeof window !== 'undefined' && window.__KINVAI__) {
    const raw = window.__KINVAI__;
    const runtimeOrigin = window.location.origin;
    const resolvedAnonKey = raw.supabaseAnonKey || raw.supabasePublishableKey || '';
    return {
      siteUrl: raw.siteUrl || DEFAULT_CONFIG.siteUrl,
      appUrl: raw.appUrl || runtimeOrigin || DEFAULT_CONFIG.siteUrl,
      supabaseUrl: raw.supabaseUrl || '',
      supabaseAnonKey: resolvedAnonKey,
      supabasePublishableKey: resolvedAnonKey,
      flags: {
        razorpay: Boolean(raw.flags?.razorpay),
        paypal: Boolean(raw.flags?.paypal),
        googleOAuth: Boolean(raw.flags?.googleOAuth),
        supabaseAuth: Boolean(raw.flags?.supabaseAuth ?? (raw.supabaseUrl && resolvedAnonKey)),
        allowSeedFallback:
          raw.flags?.allowSeedFallback !== undefined
            ? Boolean(raw.flags.allowSeedFallback)
            : true,
      },
    };
  }
  return DEFAULT_CONFIG;
}

export function isSupabaseConfigured(): boolean {
  const cfg = getPublicConfig();
  return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
}

export function isGoogleOAuthConfigured(): boolean {
  const cfg = getPublicConfig();
  return Boolean(cfg.flags.googleOAuth);
}
