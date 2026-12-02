import crypto from 'node:crypto';
import express, { Router, type Request, type Response } from 'express';
import { getPublicServerConfig, getServerSecrets } from '../lib/config.ts';
import {
  clearSessionCookie,
  extractSessionToken,
  renderPopupResultHtml,
  resolveCallbackOrigin,
  sanitizeNextPath,
  SESSION_TTL_MS,
  setSessionCookie,
  signToken,
  STATE_TTL_MS,
  verifyToken,
  type GoogleSessionUser,
  type SessionPayload,
  type StatePayload,
} from '../lib/oauthSession.ts';
import { createRateLimitMiddleware } from '../lib/rateLimit.ts';

export const authRouter = Router();

authRouter.use(express.json({ limit: '16kb' }));

const logoutLimiter = createRateLimitMiddleware({
  windowMs: 60_000,
  maxRequests: 20,
  keyPrefix: 'auth-logout',
});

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

authRouter.get('/google/url', (req: Request, res: Response) => {
  const secrets = getServerSecrets();
  const origin = resolveCallbackOrigin(req);
  const callbackUrl = `${origin}/api/auth/google/callback`;

  if (!secrets.googleClientId || !secrets.googleClientSecret) {
    res.status(503).json({
      error: 'Google OAuth credentials are not configured yet.',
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

  res.json({
    url: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
    callbackUrl,
  });
});

async function handleGoogleCallback(req: Request, res: Response): Promise<void> {
  const sendPopup = (
    status: number,
    payload: Record<string, unknown>,
    message: string,
    href = '/'
  ) => {
    res
      .status(status)
      .setHeader('Content-Type', 'text/html; charset=utf-8')
      .send(renderPopupResultHtml(payload, message, href));
  };

  if (typeof req.query.error === 'string') {
    sendPopup(
      200,
      { type: 'OAUTH_AUTH_ERROR', error: 'Google sign-in was cancelled.' },
      'Sign-in was cancelled. You can close this window.'
    );
    return;
  }

  const code = typeof req.query.code === 'string' ? req.query.code.trim() : '';
  const stateParam = typeof req.query.state === 'string' ? req.query.state.trim() : '';
  const statePayload = stateParam ? verifyToken<StatePayload>(stateParam) : null;

  if (!code || !statePayload) {
    sendPopup(
      400,
      { type: 'OAUTH_AUTH_ERROR', error: 'Invalid or expired sign-in state.' },
      'Sign-in session expired. Close this window and try again.'
    );
    return;
  }

  const secrets = getServerSecrets();
  if (!secrets.googleClientId || !secrets.googleClientSecret) {
    sendPopup(
      503,
      { type: 'OAUTH_AUTH_ERROR', error: 'Google OAuth credentials are not configured.' },
      'Google OAuth is not configured on this server.'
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
      sendPopup(
        400,
        { type: 'OAUTH_AUTH_ERROR', error: 'Could not verify Google authorization code.' },
        'Google verification failed. Close this window and try again.'
      );
      return;
    }

    const tokenJson = (await tokenRes.json()) as { access_token?: string };
    if (!tokenJson.access_token) {
      sendPopup(
        400,
        { type: 'OAUTH_AUTH_ERROR', error: 'Google did not return an access token.' },
        'Sign-in could not complete. Try again.'
      );
      return;
    }

    const userInfoRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
      headers: { Authorization: `Bearer ${tokenJson.access_token}` },
    });

    if (!userInfoRes.ok) {
      sendPopup(
        400,
        { type: 'OAUTH_AUTH_ERROR', error: 'Could not load your Google profile.' },
        'Could not load your Google profile. Try again.'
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
      sendPopup(
        400,
        { type: 'OAUTH_AUTH_ERROR', error: 'Google account email is required to sign in.' },
        'Google account email is required. Try again.'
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
    sendPopup(
      200,
      {
        type: 'OAUTH_AUTH_SUCCESS',
        provider: 'google',
        token: sessionToken,
        user: sessionUser,
        next: safeNext,
      },
      'Signed in with Google. Returning to Kinvai...',
      safeNext
    );
  } catch {
    sendPopup(
      500,
      { type: 'OAUTH_AUTH_ERROR', error: 'Unexpected sign-in error.' },
      'Sign-in encountered an unexpected error. Close this window and retry.'
    );
  }
}

authRouter.get(['/google/callback', '/google/callback/'], handleGoogleCallback);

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

authRouter.post('/logout', logoutLimiter, (req: Request, res: Response) => {
  const requestedWith = req.headers['x-requested-with'];
  const origin = req.headers.origin;
  const host =
    (req.headers['x-forwarded-host'] as string)?.split(',')[0]?.trim() || req.headers.host || '';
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
