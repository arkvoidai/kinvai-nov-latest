import crypto from 'node:crypto';
import { Router, type Request, type Response } from 'express';
import { getPublicServerConfig, getServerSecrets } from '../lib/config.ts';

export const authRouter = Router();

const SESSION_COOKIE_NAME = 'kv_google_session';
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const STATE_TTL_MS = 10 * 60 * 1000;

// Ephemeral CSPRNG fallback if SESSION_SECRET is not explicitly provided
const SESSION_SIGNING_SECRET =
  process.env.SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex');

interface GoogleSessionUser {
  id: string;
  email: string;
  display_name: string;
  avatar_url: string | null;
  provider: 'google';
}

interface SessionPayload {
  user: GoogleSessionUser;
  iat: number;
  exp: number;
}

interface StatePayload {
  nonce: string;
  next: string;
  exp: number;
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
}

function signToken(payload: object): string {
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const sig = crypto
    .createHmac('sha256', SESSION_SIGNING_SECRET)
    .update(encoded)
    .digest();
  return `${encoded}.${base64UrlEncode(sig)}`;
}

function verifyToken<T>(token: string): T | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, providedSig] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', SESSION_SIGNING_SECRET).update(encoded).digest()
  );

  const a = Buffer.from(providedSig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(base64UrlDecode(encoded)) as T & { exp?: number };
    if (typeof parsed.exp === 'number' && Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function sanitizeNextPath(raw: unknown): string {
  if (typeof raw !== 'string') return '/account';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return '/account';
  }
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed) || /[\r\n\0]/.test(trimmed)) {
    return '/account';
  }
  return trimmed;
}

function resolveCallbackOrigin(req: Request): string {
  const envAppUrl = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (envAppUrl) return envAppUrl;
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.headers.host || 'localhost:3000';
  return `${proto}://${host}`;
}

function parseCookieHeader(header: string | undefined): Record<string, string> {
  if (!header) return {};
  const result: Record<string, string> = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(val);
    }
  }
  return result;
}

function setSessionCookie(res: Response, token: string): void {
  const maxAgeSec = Math.floor(SESSION_TTL_MS / 1000);
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${SESSION_COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function extractSessionToken(req: Request): string | null {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice(7).trim();
    if (token) return token;
  }
  const cookies = parseCookieHeader(req.headers.cookie);
  return cookies[SESSION_COOKIE_NAME] || null;
}

function escapeHtmlText(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderPopupResultHtml(payload: Record<string, unknown>, message: string, fallbackHref: string): string {
  const safeJson = JSON.stringify(payload)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026');
  const safeHref = JSON.stringify(fallbackHref);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Kinvai — Google Sign-In</title>
    <style>
      body { font-family: -apple-system, BlinkMacSystemFont, "Plus Jakarta Sans", sans-serif; background: #F5F5F7; color: #1D1D1F; display: flex; align-items: center; justify-content: center; min-height: 100vh; margin: 0; padding: 24px; }
      .card { background: #fff; border-radius: 20px; padding: 32px; max-width: 400px; text-align: center; box-shadow: 0 8px 30px rgba(0,0,0,0.06); }
      h1 { font-size: 18px; margin: 0 0 8px; font-weight: 600; }
      p { font-size: 14px; color: #6E6E73; margin: 0; line-height: 1.5; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Kinvai</h1>
      <p>${escapeHtmlText(message)}</p>
    </div>
    <script>
      (function () {
        var payload = ${safeJson};
        if (window.opener && !window.opener.closed) {
          try {
            window.opener.postMessage(payload, window.location.origin);
          } catch (e) {}
          setTimeout(function () { window.close(); }, 180);
        } else {
          window.location.replace(${safeHref});
        }
      })();
    </script>
  </body>
</html>`;
}

/**
 * GET /api/auth/status
 * Reports configured OAuth capabilities and exact callback URLs.
 */
authRouter.get('/status', (req: Request, res: Response) => {
  const pub = getPublicServerConfig();
  const origin = resolveCallbackOrigin(req);
  res.json({
    googleOAuthConfigured: pub.flags.googleOAuth,
    supabaseConfigured: pub.flags.supabaseAuth,
    googleCallbackUrl: `${origin}/api/auth/google/callback`,
    supabaseCallbackUrl: `${origin}/auth/callback`,
  });
});

/**
 * GET /api/auth/google/url
 * Constructs the direct Google OAuth 2.0 authorization URL for popup-based sign-in.
 */
authRouter.get('/google/url', (req: Request, res: Response) => {
  const secrets = getServerSecrets();
  const origin = resolveCallbackOrigin(req);
  const callbackUrl = `${origin}/api/auth/google/callback`;

  if (!secrets.googleClientId || !secrets.googleClientSecret) {
    res.status(503).json({
      error: 'Google OAuth credentials are not configured in environment variables yet.',
      code: 'GOOGLE_OAUTH_NOT_CONFIGURED',
      callbackUrl,
    });
    return;
  }

  const nextPath = sanitizeNextPath(req.query.next);
  const state = signToken({
    nonce: crypto.randomBytes(16).toString('hex'),
    next: nextPath,
    exp: Date.now() + STATE_TTL_MS,
  } satisfies StatePayload);

  const params = new URLSearchParams({
    client_id: secrets.googleClientId,
    redirect_uri: callbackUrl,
    response_type: 'code',
    scope: 'openid email profile',
    state,
    prompt: 'select_account',
    access_type: 'online',
  });

  const url = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  res.json({ url, callbackUrl });
});

/**
 * GET /api/auth/google/callback (and trailing slash variant)
 * Exchanges Google OAuth authorization code for verified user identity and creates a signed session.
 */
async function handleGoogleCallback(req: Request, res: Response): Promise<void> {
  const errorParam = typeof req.query.error === 'string' ? req.query.error : null;
  if (errorParam) {
    res
      .status(200)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .send(
        renderPopupResultHtml(
          { type: 'OAUTH_AUTH_ERROR', error: 'Google sign-in was cancelled.' },
          'Sign-in was cancelled. You can close this window.',
          '/'
        )
      );
    return;
  }

  const code = typeof req.query.code === 'string' ? req.query.code.trim() : '';
  const stateParam = typeof req.query.state === 'string' ? req.query.state.trim() : '';

  const statePayload = stateParam ? verifyToken<StatePayload>(stateParam) : null;
  if (!code || !statePayload) {
    res
      .status(400)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .send(
        renderPopupResultHtml(
          { type: 'OAUTH_AUTH_ERROR', error: 'Invalid or expired sign-in state. Please try again.' },
          'Sign-in session expired. Please close this window and try again.',
          '/'
        )
      );
    return;
  }

  const secrets = getServerSecrets();
  if (!secrets.googleClientId || !secrets.googleClientSecret) {
    res
      .status(503)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .send(
        renderPopupResultHtml(
          { type: 'OAUTH_AUTH_ERROR', error: 'Google OAuth credentials are not configured.' },
          'Google OAuth is not configured on this server.',
          '/'
        )
      );
    return;
  }

  const origin = resolveCallbackOrigin(req);
  const callbackUrl = `${origin}/api/auth/google/callback`;

  try {
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: secrets.googleClientId,
        client_secret: secrets.googleClientSecret,
        redirect_uri: callbackUrl,
        grant_type: 'authorization_code',
      }).toString(),
    });

    if (!tokenRes.ok) {
      res
        .status(400)
        .setHeader('Content-Type', 'text/html; charset=utf-8')
        .send(
          renderPopupResultHtml(
            { type: 'OAUTH_AUTH_ERROR', error: 'Could not verify Google authorization code.' },
            'Google verification failed. Please close this window and try again.',
            '/'
          )
        );
      return;
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      res
        .status(400)
        .setHeader('Content-Type', 'text/html; charset=utf-8')
        .send(
          renderPopupResultHtml(
            { type: 'OAUTH_AUTH_ERROR', error: 'Google did not return an access token.' },
            'Sign-in could not complete. Please try again.',
            '/'
          )
        );
      return;
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });

    if (!userInfoRes.ok) {
      res
        .status(400)
        .setHeader('Content-Type', 'text/html; charset=utf-8')
        .send(
          renderPopupResultHtml(
            { type: 'OAUTH_AUTH_ERROR', error: 'Could not load your Google profile.' },
            'Could not load your Google profile. Please try again.',
            '/'
          )
        );
      return;
    }

    const profileJson = (await userInfoRes.json()) as {
      sub?: string;
      email?: string;
      name?: string;
      picture?: string;
    };

    if (!profileJson.sub || !profileJson.email) {
      res
        .status(400)
        .setHeader('Content-Type', 'text/html; charset=utf-8')
        .send(
          renderPopupResultHtml(
            { type: 'OAUTH_AUTH_ERROR', error: 'Google account email is required to sign in.' },
            'Google account email is required. Please try again.',
            '/'
          )
        );
      return;
    }

    const sessionUser: GoogleSessionUser = {
      id: `google_${profileJson.sub}`,
      email: profileJson.email,
      display_name: profileJson.name || profileJson.email.split('@')[0] || 'Member',
      avatar_url: typeof profileJson.picture === 'string' ? profileJson.picture : null,
      provider: 'google',
    };

    const now = Date.now();
    const sessionToken = signToken({
      user: sessionUser,
      iat: now,
      exp: now + SESSION_TTL_MS,
    } satisfies SessionPayload);

    setSessionCookie(res, sessionToken);

    const safeNext = sanitizeNextPath(statePayload.next);
    res
      .status(200)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .send(
        renderPopupResultHtml(
          {
            type: 'OAUTH_AUTH_SUCCESS',
            provider: 'google',
            token: sessionToken,
            user: sessionUser,
            next: safeNext,
          },
          'Signed in with Google. Returning to Kinvai…',
          safeNext
        )
      );
  } catch (err) {
    console.error('[kinvai-auth] Google callback failed:', err);
    res
      .status(500)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .send(
        renderPopupResultHtml(
          { type: 'OAUTH_AUTH_ERROR', error: 'Unexpected sign-in error. Please try again.' },
          'Sign-in encountered an unexpected error. Please close this window and retry.',
          '/'
        )
      );
  }
}

authRouter.get(['/google/callback', '/google/callback/'], handleGoogleCallback);

/**
 * GET /api/auth/session
 * Returns the active verified Google OAuth session if present.
 */
authRouter.get('/session', (req: Request, res: Response) => {
  const token = extractSessionToken(req);
  if (!token) {
    res.json({ authenticated: false, user: null, profile: null });
    return;
  }

  const payload = verifyToken<SessionPayload>(token);
  if (!payload?.user) {
    clearSessionCookie(res);
    res.json({ authenticated: false, user: null, profile: null });
    return;
  }

  res.json({
    authenticated: true,
    user: {
      id: payload.user.id,
      email: payload.user.email,
      user_metadata: {
        full_name: payload.user.display_name,
        avatar_url: payload.user.avatar_url,
      },
    },
    profile: {
      id: payload.user.id,
      display_name: payload.user.display_name,
      avatar_url: payload.user.avatar_url,
      country_code: null,
      is_admin: false,
    },
  });
});

/**
 * POST /api/auth/logout
 * Clears the signed Google OAuth session cookie.
 */
authRouter.post('/logout', (req: Request, res: Response) => {
  const requestedWith = req.headers['x-requested-with'];
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.headers.host || '';
  if (!requestedWith && origin) {
    try {
      const originHost = new URL(origin).host;
      if (host && originHost !== host) {
        res.status(403).json({ error: 'Cross-origin logout rejected.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid origin.' });
      return;
    }
  }

  clearSessionCookie(res);
  res.json({ ok: true });
});
