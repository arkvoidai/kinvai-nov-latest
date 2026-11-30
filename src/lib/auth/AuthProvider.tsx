import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getPublicConfig, isGoogleOAuthConfigured } from '../config';
import { ProfileSchema, type Profile } from '../data/types';
import { getSupabaseBrowserClient } from '../supabase/client';
import { buildOAuthRedirectUrl, validateNextPath } from './authHelpers';

export type AuthProviderMode = 'supabase' | 'google' | 'unconfigured';

export interface AuthSignInResult {
  error: string | null;
  needsSetup?: boolean;
}

export interface AuthContextValue {
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  loading: boolean;
  configured: boolean;
  authMode: AuthProviderMode;
  googleCallbackUrl: string;
  supabaseCallbackUrl: string;
  signInWithGoogle: (redirectPath?: string) => Promise<AuthSignInResult>;
  signOut: () => Promise<{ error: string | null }>;
  refreshProfile: () => Promise<void>;
  getAccessToken: () => Promise<string | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

interface DirectGoogleUserPayload {
  id: string;
  email: string;
  name: string;
  picture?: string;
}

function buildDirectUser(payload: DirectGoogleUserPayload): { user: User; profile: Profile } {
  const user = {
    id: payload.id,
    aud: 'authenticated',
    role: 'authenticated',
    email: payload.email,
    app_metadata: { provider: 'google', providers: ['google'] },
    user_metadata: {
      full_name: payload.name,
      name: payload.name,
      avatar_url: payload.picture ?? null,
      picture: payload.picture ?? null,
    },
    identities: [],
    created_at: new Date().toISOString(),
  } as unknown as User;

  const profile: Profile = {
    id: payload.id,
    display_name: payload.name || payload.email.split('@')[0] || 'Kinvai Member',
    avatar_url: payload.picture ?? null,
    country_code: null,
    is_admin: false,
  };

  return { user, profile };
}

function isTrustedOAuthOrigin(origin: string): boolean {
  if (typeof window === 'undefined') return false;
  if (origin === window.location.origin) return true;
  try {
    const parsed = new URL(origin);
    if (parsed.hostname.endsWith('.run.app')) return true;
    if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') return true;
    const cfg = getPublicConfig();
    if (cfg.appUrl) {
      const appOrigin = new URL(cfg.appUrl).origin;
      if (origin === appOrigin) return true;
    }
    if (cfg.siteUrl) {
      const siteOrigin = new URL(cfg.siteUrl).origin;
      if (origin === siteOrigin) return true;
    }
  } catch {
    return false;
  }
  return false;
}

async function fetchUserProfile(userId: string): Promise<Profile | null> {
  const client = getSupabaseBrowserClient();
  if (!client) return null;
  try {
    const { data, error } = await client
      .from('profiles')
      .select('id, display_name, avatar_url, country_code, is_admin')
      .eq('id', userId)
      .maybeSingle();

    if (error || !data) return null;
    const parsed = ProfileSchema.safeParse(data);
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [serverGoogleReady, setServerGoogleReady] = useState<boolean>(() => isGoogleOAuthConfigured());

  // Signed direct Google OAuth token kept strictly in memory (never localStorage)
  const directTokenRef = useRef<string | null>(null);

  const client = getSupabaseBrowserClient();
  const supabaseReady = Boolean(client);

  const authMode: AuthProviderMode = supabaseReady
    ? 'supabase'
    : serverGoogleReady
      ? 'google'
      : 'unconfigured';
  const configured = authMode !== 'unconfigured';

  const runtimeOrigin =
    typeof window !== 'undefined' ? window.location.origin : getPublicConfig().siteUrl;
  const googleCallbackUrl = `${runtimeOrigin.replace(/\/+$/, '')}/api/auth/google/callback`;
  const supabaseCallbackUrl = `${runtimeOrigin.replace(/\/+$/, '')}/auth/callback`;

  const syncSupabaseSession = useCallback(async (session: Session | null) => {
    const nextUser = session?.user ?? null;
    setUser(nextUser);
    if (nextUser) {
      const nextProfile = await fetchUserProfile(nextUser.id);
      setProfile(nextProfile);
    } else {
      setProfile(null);
    }
  }, []);

  const hydrateDirectSession = useCallback(async () => {
    try {
      const headers: Record<string, string> = {};
      if (directTokenRef.current) {
        headers.Authorization = `Bearer ${directTokenRef.current}`;
      }
      const res = await fetch('/api/auth/session', {
        credentials: 'include',
        headers,
      });
      if (!res.ok) return false;
      const body = (await res.json()) as {
        authenticated?: boolean;
        configured?: boolean;
        user?: DirectGoogleUserPayload | null;
      };
      if (typeof body.configured === 'boolean') {
        setServerGoogleReady(body.configured);
      }
      if (body.authenticated && body.user) {
        const mapped = buildDirectUser(body.user);
        setUser(mapped.user);
        setProfile(mapped.profile);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, []);

  // Boot session restoration (Supabase + Direct Google OAuth)
  useEffect(() => {
    let active = true;

    const init = async () => {
      if (client) {
        try {
          const { data } = await client.auth.getSession();
          if (!active) return;
          if (data.session) {
            await syncSupabaseSession(data.session);
            if (active) setLoading(false);
            return;
          }
        } catch {
          // fall through to direct session check
        }
      }

      await hydrateDirectSession();
      if (active) {
        setLoading(false);
      }
    };

    void init();

    if (!client) {
      return () => {
        active = false;
      };
    }

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === 'SIGNED_OUT') {
        if (!directTokenRef.current) {
          setUser(null);
          setProfile(null);
        }
        return;
      }
      if (session) {
        void syncSupabaseSession(session);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [client, hydrateDirectSession, syncSupabaseSession]);

  // Listen for OAuth popup completion messages (works inside AI Studio iframe & standalone windows)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (!isTrustedOAuthOrigin(event.origin)) return;
      const data = event.data as
        | {
            type?: string;
            provider?: 'google' | 'supabase';
            token?: string;
            user?: DirectGoogleUserPayload;
            next?: string;
          }
        | undefined;
      if (!data || data.type !== 'OAUTH_AUTH_SUCCESS') return;

      if (data.provider === 'google' && data.user) {
        if (typeof data.token === 'string' && data.token.length > 0) {
          directTokenRef.current = data.token;
        }
        const mapped = buildDirectUser(data.user);
        setUser(mapped.user);
        setProfile(mapped.profile);
        void hydrateDirectSession();
      } else if (data.provider === 'supabase' && client) {
        void client.auth.getSession().then(({ data: sessionData }) => {
          void syncSupabaseSession(sessionData.session);
        });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [client, hydrateDirectSession, syncSupabaseSession]);

  const signInWithGoogle = useCallback(
    async (redirectPath = '/account'): Promise<AuthSignInResult> => {
      const safeNext = validateNextPath(redirectPath, '/account');

      // Path 1: Direct Google OAuth 2.0 via backend popup flow
      if (!client && serverGoogleReady) {
        try {
          const res = await fetch(
            `/api/auth/google/url?next=${encodeURIComponent(safeNext)}`,
            { credentials: 'include' }
          );
          const payload = (await res.json()) as {
            url?: string;
            error?: string;
            configured?: boolean;
          };

          if (!res.ok || !payload.url) {
            if (payload.configured === false) {
              setServerGoogleReady(false);
              return { error: null, needsSetup: true };
            }
            return {
              error: payload.error || 'Could not start Google sign-in. Please try again.',
            };
          }

          const width = 520;
          const height = 640;
          const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
          const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
          const popup = window.open(
            payload.url,
            'kinvai_google_oauth',
            `width=${width},height=${height},left=${left},top=${top},popup=yes,noopener=no`
          );

          if (!popup) {
            return {
              error: 'Your browser blocked the sign-in window. Please allow popups for this site and try again.',
            };
          }

          return { error: null };
        } catch {
          return {
            error: "We couldn't reach the authentication service right now. Please try again.",
          };
        }
      }

      // Path 2: Supabase Google OAuth (popup-friendly inside iframes, direct redirect standalone)
      if (client) {
        const { siteUrl } = getPublicConfig();
        const origin = typeof window !== 'undefined' ? window.location.origin : '';
        const redirectTo = buildOAuthRedirectUrl(siteUrl, safeNext, origin);
        const insideIframe = typeof window !== 'undefined' && window.self !== window.top;

        if (insideIframe) {
          const { data, error } = await client.auth.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo,
              skipBrowserRedirect: true,
            },
          });
          if (error || !data?.url) {
            return {
              error: "We couldn't start Google sign-in right now. Please try again.",
            };
          }
          const width = 520;
          const height = 640;
          const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
          const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
          const popup = window.open(
            data.url,
            'kinvai_supabase_google_oauth',
            `width=${width},height=${height},left=${left},top=${top},popup=yes,noopener=no`
          );
          if (!popup) {
            return {
              error: 'Your browser blocked the sign-in window. Please allow popups and try again.',
            };
          }
          return { error: null };
        }

        const { error } = await client.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo },
        });
        return {
          error: error
            ? "We couldn't start Google sign-in right now. Please try again."
            : null,
        };
      }

      // Path 3: Neither Supabase nor Direct Google OAuth secrets are set yet
      return {
        error: null,
        needsSetup: true,
      };
    },
    [client, serverGoogleReady]
  );

  const signOut = useCallback(async (): Promise<{ error: string | null }> => {
    directTokenRef.current = null;
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });
    } catch {
      // ignore network error on direct logout cleanup
    }

    if (client) {
      try {
        const { error } = await client.auth.signOut();
        if (error) {
          return {
            error: "We couldn't sign you out right now. Please try again.",
          };
        }
      } catch {
        return {
          error: "We couldn't sign you out right now. Please try again.",
        };
      }
    }

    setUser(null);
    setProfile(null);
    return { error: null };
  }, [client]);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    if (client) {
      const nextProfile = await fetchUserProfile(user.id);
      if (nextProfile) {
        setProfile(nextProfile);
      }
    } else {
      await hydrateDirectSession();
    }
  }, [client, hydrateDirectSession, user]);

  const getAccessToken = useCallback(async (): Promise<string | null> => {
    if (client) {
      try {
        const { data } = await client.auth.getSession();
        if (data.session?.access_token) return data.session.access_token;
      } catch {
        // fallback to direct token
      }
    }
    return directTokenRef.current;
  }, [client]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      profile,
      isAdmin: Boolean(profile?.is_admin),
      loading,
      configured,
      authMode,
      googleCallbackUrl,
      supabaseCallbackUrl,
      signInWithGoogle,
      signOut,
      refreshProfile,
      getAccessToken,
    }),
    [
      user,
      profile,
      loading,
      configured,
      authMode,
      googleCallbackUrl,
      supabaseCallbackUrl,
      signInWithGoogle,
      signOut,
      refreshProfile,
      getAccessToken,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
