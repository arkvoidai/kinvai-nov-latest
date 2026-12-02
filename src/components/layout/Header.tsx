import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Heart, Search, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../lib/auth/AuthProvider';
import { useCart } from '../../lib/cart/CartProvider';
import type { PrecisionCollectionSlug } from '../../lib/catalog/toolsSpec';
import { KbdHint, Logo, Skeleton } from '../primitives';
import { CollectionNavMenu } from './CollectionNavMenu';

const COLLECTION_NAV_ITEMS: Array<{ slug: PrecisionCollectionSlug; label: string }> = [
  { slug: 'money', label: 'Money' },
  { slug: 'play', label: 'Play' },
  { slug: 'ai', label: 'AI' },
];

export function Header() {
  const { pathname } = useLocation();
  const { user, profile, loading: authLoading } = useAuth();
  const { items, savedIds, setCartOpen, setCommandSearchOpen, openSignInSheet } = useCart();

  const [scrolled, setScrolled] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [openMenu, setOpenMenu] = useState<PrecisionCollectionSlug | null>(null);
  const [headerFocused, setHeaderFocused] = useState(false);

  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);
  const lastScrollYRef = useRef(0);

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleOpen = useCallback(
    (slug: PrecisionCollectionSlug) => {
      clearTimers();
      openTimerRef.current = window.setTimeout(() => {
        setOpenMenu(slug);
      }, 80);
    },
    [clearTimers]
  );

  const scheduleClose = useCallback(() => {
    clearTimers();
    closeTimerRef.current = window.setTimeout(() => {
      setOpenMenu(null);
    }, 120);
  }, [clearTimers]);

  const closeImmediately = useCallback(() => {
    clearTimers();
    setOpenMenu(null);
  }, [clearTimers]);

  useEffect(() => {
    closeImmediately();
  }, [pathname, closeImmediately]);

  useEffect(() => {
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && openMenu) {
        closeImmediately();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [openMenu, closeImmediately]);

  useEffect(() => {
    let rafId = 0;
    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY;
        const delta = y - lastScrollYRef.current;
        setScrolled(y > 8);

        if (y <= 64) {
          setHiddenOnScroll(false);
        } else if (delta > 8 && !openMenu && !headerFocused) {
          setHiddenOnScroll(true);
        } else if (delta < -6) {
          setHiddenOnScroll(false);
        }
        lastScrollYRef.current = y;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [openMenu, headerFocused]);

  useEffect(() => clearTimers, [clearTimers]);

  const handleTriggerKeyDown = (
    e: KeyboardEvent<HTMLAnchorElement>,
    slug: PrecisionCollectionSlug
  ) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      clearTimers();
      setOpenMenu(slug);
    } else if (e.key === 'Escape') {
      closeImmediately();
    }
  };

  const displayName =
    profile?.display_name ||
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'Account';
  const avatarUrl =
    profile?.avatar_url || (user?.user_metadata?.avatar_url as string | undefined) || null;
  const initials = displayName.trim().slice(0, 1).toUpperCase();

  const shouldHide = hiddenOnScroll && !openMenu && !headerFocused;

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-1 h-9 px-2.5 rounded-full text-[14px] font-medium transition-colors whitespace-nowrap ${
      isActive ? 'text-ink bg-sunken/80' : 'text-ink-2 hover:text-ink hover:bg-sunken/50'
    }`;

  return (
    <header
      onFocusCapture={() => setHeaderFocused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setHeaderFocused(false);
          closeImmediately();
        }
      }}
      style={{
        transform: shouldHide ? 'translateY(-100%)' : 'translateY(0)',
      }}
      className={`sticky top-0 z-[var(--z-header)] w-full kv-frosted transition-transform duration-200 ease-[var(--ease-out-quint)] will-change-transform ${
        scrolled ? 'border-b border-hairline' : 'border-b border-transparent'
      }`}
    >
      {/* Desktop bar (>=1024px, 56px) */}
      <div className="hidden lg:flex kv-container-wide h-[56px] items-center justify-between gap-4">
        <div className="flex items-center gap-6 min-w-0">
          <Link
            to="/"
            viewTransition
            aria-label="Kinvai home"
            className="inline-flex items-center h-9 px-1 rounded-[10px] hover:opacity-85 transition-opacity shrink-0"
          >
            <Logo height={21} />
          </Link>

          <nav aria-label="Primary" className="flex items-center gap-1">
            <NavLink to="/shop" viewTransition className={navLinkClass}>
              Tools
            </NavLink>

            {COLLECTION_NAV_ITEMS.map((col) => {
              const isOpen = openMenu === col.slug;
              const isRouteActive = pathname === `/collections/${col.slug}`;
              return (
                <div
                  key={col.slug}
                  className="relative"
                  onMouseEnter={() => scheduleOpen(col.slug)}
                  onMouseLeave={scheduleClose}
                >
                  <Link
                    to={`/collections/${col.slug}`}
                    viewTransition
                    aria-expanded={isOpen}
                    aria-haspopup="menu"
                    onKeyDown={(e) => handleTriggerKeyDown(e, col.slug)}
                    className={`inline-flex items-center gap-1 h-9 px-2.5 rounded-full text-[14px] font-medium transition-colors whitespace-nowrap ${
                      isRouteActive || isOpen
                        ? 'text-ink bg-sunken/80'
                        : 'text-ink-2 hover:text-ink hover:bg-sunken/50'
                    }`}
                  >
                    <span>{col.label}</span>
                    <ChevronDown
                      size={13}
                      strokeWidth={2}
                      aria-hidden="true"
                      className={`transition-transform duration-150 ${isOpen ? 'rotate-180' : ''}`}
                    />
                  </Link>

                  <CollectionNavMenu
                    collectionSlug={isOpen ? col.slug : null}
                    onClose={closeImmediately}
                    onMouseEnter={() => {
                      clearTimers();
                      setOpenMenu(col.slug);
                    }}
                    onMouseLeave={scheduleClose}
                  />
                </div>
              );
            })}

            <NavLink to="/pass" viewTransition className={navLinkClass}>
              Pass
            </NavLink>

            <NavLink to="/how-it-works" viewTransition className={navLinkClass}>
              How it works
            </NavLink>
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setCommandSearchOpen(true)}
            aria-label="Search tools and collections"
            className="w-[200px] h-9 px-3 rounded-full bg-surface border border-hairline hover:border-hairline-strong text-ink-2 hover:text-ink flex items-center justify-between gap-2 text-[13.5px] transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Search size={14} strokeWidth={1.9} className="text-ink-2 shrink-0" aria-hidden="true" />
              <span>Search</span>
            </span>
            <KbdHint>⌘K</KbdHint>
          </button>

          <Link
            to="/saved"
            viewTransition
            aria-label={`Saved (${savedIds.length})`}
            className="relative inline-flex items-center justify-center w-9 h-9 rounded-full text-ink-2 hover:text-ink hover:bg-sunken/70 transition-colors"
          >
            <Heart size={18} strokeWidth={1.85} aria-hidden="true" />
            {savedIds.length > 0 && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent"
              />
            )}
          </Link>

          <button
            type="button"
            data-cart-target="true"
            onClick={() => setCartOpen(true)}
            aria-label={`Open bag (${items.length})`}
            className="relative inline-flex items-center justify-center h-9 px-2.5 gap-1.5 rounded-full text-ink hover:bg-sunken/70 transition-colors cursor-pointer"
          >
            <ShoppingBag size={18} strokeWidth={1.85} aria-hidden="true" />
            {items.length > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-ink text-canvas font-mono text-[10.5px] font-medium tabular-nums inline-flex items-center justify-center">
                {items.length}
              </span>
            )}
          </button>

          {authLoading ? (
            <Skeleton className="w-[82px] h-9 rounded-full" />
          ) : user ? (
            <Link
              to="/account"
              viewTransition
              aria-label={`Account: ${displayName}`}
              className="inline-flex items-center gap-2 h-9 pl-1.5 pr-3 rounded-full bg-surface border border-hairline hover:border-hairline-strong transition-colors"
            >
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt=""
                  className="w-6 h-6 rounded-full object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <span className="w-6 h-6 rounded-full bg-ink text-canvas text-xs font-semibold inline-flex items-center justify-center">
                  {initials}
                </span>
              )}
              <span className="text-[13.5px] font-medium text-ink max-w-[92px] truncate">
                {displayName}
              </span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => openSignInSheet(pathname)}
              className="inline-flex items-center justify-center h-9 px-4 rounded-full bg-ink text-canvas text-[13.5px] font-medium hover:bg-ink-soft transition-colors cursor-pointer whitespace-nowrap"
            >
              Sign in
            </button>
          )}
        </div>
      </div>

      {/* Mobile bar (<1024px, 52px) */}
      <div className="flex lg:hidden kv-container h-[52px] items-center justify-between gap-2">
        <Link
          to="/"
          viewTransition
          aria-label="Kinvai home"
          className="inline-flex items-center min-h-[44px] pr-2"
        >
          <Logo height={20} />
        </Link>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setCommandSearchOpen(true)}
            aria-label="Search tools"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full text-ink hover:bg-sunken/70 transition-colors cursor-pointer"
          >
            <Search size={19} strokeWidth={1.85} aria-hidden="true" />
          </button>

          <button
            type="button"
            data-cart-target="true"
            onClick={() => setCartOpen(true)}
            aria-label={`Open bag (${items.length})`}
            className="relative inline-flex items-center justify-center w-11 h-11 rounded-full text-ink hover:bg-sunken/70 transition-colors cursor-pointer"
          >
            <ShoppingBag size={19} strokeWidth={1.85} aria-hidden="true" />
            {items.length > 0 && (
              <span className="absolute top-1.5 right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-ink text-canvas font-mono text-[10px] font-medium tabular-nums inline-flex items-center justify-center">
                {items.length}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
