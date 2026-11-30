import { useEffect, useRef, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { validateNextPath } from '../../lib/auth/authHelpers';
import { useAuth } from '../../lib/auth/AuthProvider';
import { useCart } from '../../lib/cart/CartProvider';
import { Button, Skeleton, TagPill, Tile } from '../primitives';

export interface RequireAuthProps {
  children: ReactNode;
  fallbackPath?: string;
  eyebrow?: string;
  heading?: string;
  description?: string;
  unauthenticatedFooter?: ReactNode;
}

export function RequireAuth({
  children,
  fallbackPath = '/account',
  eyebrow = 'Account',
  heading = 'Sign in to continue.',
  description = 'Access your purchased downloads, saved shortlist, and order receipts across every device.',
  unauthenticatedFooter,
}: RequireAuthProps) {
  const { pathname, search } = useLocation();
  const { user, loading } = useAuth();
  const { openSignInSheet } = useCart();

  const intendedPath = validateNextPath(`${pathname}${search}`, fallbackPath);
  const openedForPathRef = useRef<string | null>(null);
  const wasAuthenticatedRef = useRef(false);

  useEffect(() => {
    if (loading) return;
    if (user) {
      wasAuthenticatedRef.current = true;
      openedForPathRef.current = null;
      return;
    }
    if (wasAuthenticatedRef.current) {
      wasAuthenticatedRef.current = false;
      return;
    }
    if (openedForPathRef.current !== intendedPath) {
      openedForPathRef.current = intendedPath;
      openSignInSheet(intendedPath);
    }
  }, [loading, user, intendedPath, openSignInSheet]);

  if (loading) {
    return (
      <div
        className="kv-container py-10 md:py-14 max-w-[1280px] flex flex-col gap-6"
        aria-busy="true"
        aria-label="Restoring your session"
      >
        <Skeleton className="h-5 w-36" rounded="pill" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <Skeleton className="lg:col-span-8 h-44 w-full" rounded="xl" />
          <Skeleton className="lg:col-span-4 h-44 w-full" rounded="xl" />
        </div>
        <Skeleton className="h-64 w-full" rounded="xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="kv-container py-10 md:py-14 max-w-4xl flex flex-col gap-8">
        <Tile variant="white" radius="xl" padding="lg" className="max-w-xl flex flex-col gap-5">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-full bg-stone text-ink inline-flex items-center justify-center shrink-0">
              <Lock size={16} strokeWidth={1.75} aria-hidden="true" />
            </span>
            <TagPill>{eyebrow}</TagPill>
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="type-h2 font-semibold text-ink">{heading}</h1>
            <p className="type-body text-ink-2">{description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Button
              variant="primary"
              size="lg"
              onClick={() => openSignInSheet(intendedPath)}
            >
              Continue with Google
            </Button>
            <Button variant="secondary" size="lg" to="/shop">
              Continue shopping
            </Button>
          </div>
        </Tile>

        {unauthenticatedFooter}
      </div>
    );
  }

  return <>{children}</>;
}
