import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Check, ChevronDown, Globe, Search, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../lib/auth/AuthProvider';
import { useCart } from '../../lib/cart/CartProvider';
import { useLanguage } from '../../lib/i18n/LanguageProvider';
import { Logo, Skeleton } from '../primitives';
import { CategoryPillRow } from './CategoryPillRow';
import { CollectionsMegaPanel } from './CollectionsMegaPanel';

/**
 * Apple-Grade Minimalist Global Header:
 * Translucent light frosted bar (52px), clean 3-zone balance:
 * [Wordmark] — [4 crisp text nav links] — [Pure Search Icon · Language · Bag · Sign in].
 */
export function Header() {
  const { pathname, search } = useLocation();
  const { user, profile, loading: authLoading } = useAuth();
  const { lang, setLang, currentLanguage, languages, t } = useLanguage();
  const {
    items,
    savedIds,
    setCartOpen,
    commandSearchOpen,
    setCommandSearchOpen,
    openSignInSheet,
  } = useCart();

  const [megaOpen, setMegaOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const megaId = useId();
  const langMenuRef = useRef<HTMLDivElement>(null);
  const openTimerRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearMegaTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleMegaOpen = useCallback(() => {
    clearMegaTimers();
    openTimerRef.current = window.setTimeout(() => {
      setMegaOpen(true);
    }, 70);
  }, [clearMegaTimers]);

  const scheduleMegaClose = useCallback(() => {
    clearMegaTimers();
    closeTimerRef.current = window.setTimeout(() => {
      setMegaOpen(false);
    }, 130);
  }, [clearMegaTimers]);

  const closeMegaImmediate = useCallback(
    (restoreFocus = false) => {
      clearMegaTimers();
      setMegaOpen(false);
      if (restoreFocus) {
        document.getElementById('kv-collections-trigger')?.focus();
      }
    },
    [clearMegaTimers]
  );

  useEffect(() => {
    setMegaOpen(false);
    setLangMenuOpen(false);
  }, [pathname]);

  useEffect(() => () => clearMegaTimers(), [clearMegaTimers]);

  useEffect(() => {
    if (!langMenuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLangMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [langMenuOpen]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const firstName =
    profile?.display_name?.trim().split(/\s+/)[0] ||
    user?.email?.split('@')[0] ||
    'Account';

  const avatarInitial = firstName.charAt(0).toUpperCase();
  const isCollectionsRoute =
    pathname === '/collections' || pathname.startsWith('/collections/');

  return (
    <header
      className={`sticky top-0 z-[var(--z-header)] kv-glass border-b transition-colors duration-200 ${
        scrolled ? 'border-line shadow-[0_1px_12px_rgba(17,17,17,0.035)]' : 'border-transparent'
      }`}
    >
      <div className="kv-container">
        <div className="h-[52px] sm:h-[54px] flex items-center justify-between gap-4">
          {/* ZONE 1: Single-Element Wordmark */}
          <Link
            to="/"
            viewTransition
            aria-label="Kinvai home"
            className="inline-flex items-center h-9 pr-2 shrink-0 hover:opacity-70 transition-opacity"
          >
            <Logo height={19} />
          </Link>

          {/* ZONE 2: Centered Clean Text Navigation (Desktop >= 1024px) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center gap-8 text-[13px] font-medium tracking-[-0.005em]"
          >
            <NavLink
              to="/shop"
              viewTransition
              className={({ isActive }) =>
                `py-2 whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-ink font-semibold' : 'text-ink-2 hover:text-ink'
                }`
              }
            >
              {t('nav.store')}
            </NavLink>

            <button
              id="kv-collections-trigger"
              type="button"
              aria-expanded={megaOpen}
              aria-controls={megaId}
              onMouseEnter={scheduleMegaOpen}
              onMouseLeave={scheduleMegaClose}
              onClick={() => {
                clearMegaTimers();
                setMegaOpen((prev) => !prev);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && megaOpen) {
                  e.preventDefault();
                  closeMegaImmediate(true);
                }
              }}
              className={`inline-flex items-center gap-1 py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                megaOpen || isCollectionsRoute
                  ? 'text-ink font-semibold'
                  : 'text-ink-2 hover:text-ink'
              }`}
            >
              <span>{t('nav.collections')}</span>
              <ChevronDown
                size={13}
                strokeWidth={1.85}
                aria-hidden="true"
                className={`transition-transform duration-200 ${megaOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <NavLink
              to="/how-it-works"
              viewTransition
              className={({ isActive }) =>
                `py-2 whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-ink font-semibold' : 'text-ink-2 hover:text-ink'
                }`
              }
            >
              {t('nav.howItWorks')}
            </NavLink>

            <NavLink
              to="/saved"
              viewTransition
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 py-2 whitespace-nowrap shrink-0 transition-colors ${
                  isActive ? 'text-ink font-semibold' : 'text-ink-2 hover:text-ink'
                }`
              }
            >
              <span>{t('nav.saved')}</span>
              {savedIds.length > 0 && (
                <span className="font-mono text-[10.5px] tabular-nums text-brand font-semibold">
                  {savedIds.length}
                </span>
              )}
            </NavLink>
          </nav>

          {/* ZONE 3: Pure Apple-Minimal Icon Controls (Search · Language · Bag · Account) */}
          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {/* Pure Apple-Style Magnifying Glass Search Button (Zero clutter text) */}
            <button
              type="button"
              onClick={() => setCommandSearchOpen(!commandSearchOpen)}
              aria-label={t('nav.search')}
              aria-expanded={commandSearchOpen}
              className="w-9 h-9 rounded-full inline-flex items-center justify-center text-ink-2 hover:text-ink hover:bg-black/[0.045] transition-colors cursor-pointer"
            >
              <Search size={17} strokeWidth={1.75} aria-hidden="true" />
            </button>

            {/* Minimal Optional Language Selector */}
            <div ref={langMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-expanded={langMenuOpen}
                aria-haspopup="listbox"
                aria-label={`${t('nav.language')}: ${currentLanguage.nativeName}`}
                className="inline-flex items-center gap-1 h-9 px-2 rounded-full text-ink-2 hover:text-ink hover:bg-black/[0.045] transition-colors cursor-pointer"
              >
                <Globe size={15} strokeWidth={1.75} aria-hidden="true" />
                <span className="text-[11.5px] font-medium tracking-[0.02em]">
                  {currentLanguage.shortLabel}
                </span>
              </button>

              {langMenuOpen && (
                <div
                  role="listbox"
                  aria-label={t('nav.language')}
                  className="absolute right-0 mt-2 w-44 rounded-[16px] bg-white/98 backdrop-blur-xl border border-line shadow-[var(--shadow-float)] p-1.5 z-[var(--z-tooltip)]"
                >
                  {languages.map((option) => {
                    const selected = option.code === lang;
                    return (
                      <button
                        key={option.code}
                        type="button"
                        role="option"
                        aria-selected={selected}
                        onClick={() => {
                          setLang(option.code);
                          setLangMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-[10px] text-left text-[13px] transition-colors cursor-pointer ${
                          selected
                            ? 'bg-page text-ink font-semibold'
                            : 'text-ink-2 hover:bg-page/70 hover:text-ink'
                        }`}
                      >
                        <span>{option.nativeName}</span>
                        {selected && (
                          <Check size={14} strokeWidth={2.2} className="text-brand shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Shopping Bag */}
            <button
              id="kv-header-cart-btn"
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={items.length > 0 ? `Open bag (${items.length})` : 'Open bag'}
              className="relative w-9 h-9 rounded-full inline-flex items-center justify-center text-ink-2 hover:text-ink hover:bg-black/[0.045] transition-colors cursor-pointer"
            >
              <ShoppingBag size={17} strokeWidth={1.75} aria-hidden="true" />
              {items.length > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 rounded-full bg-brand text-white font-mono text-[9.5px] font-semibold tabular-nums inline-flex items-center justify-center"
                >
                  {items.length}
                </span>
              )}
            </button>

            {/* Sign in / Account */}
            <div className="hidden sm:flex items-center pl-2 ml-1 border-l border-line">
              {authLoading ? (
                <Skeleton className="w-16 h-7" rounded="pill" />
              ) : user ? (
                <Link
                  to="/account"
                  viewTransition
                  className="inline-flex items-center gap-2 h-8 pl-1 pr-2.5 rounded-full hover:bg-black/[0.045] text-[12.5px] font-medium text-ink transition-colors max-w-[140px]"
                >
                  {profile?.avatar_url ? (
                    <img
                      src={profile.avatar_url}
                      alt=""
                      width={22}
                      height={22}
                      referrerPolicy="no-referrer"
                      className="w-[22px] h-[22px] rounded-full object-cover border border-line shrink-0"
                    />
                  ) : (
                    <span
                      aria-hidden="true"
                      className="w-[22px] h-[22px] rounded-full bg-ink text-white text-[10.5px] font-semibold inline-flex items-center justify-center shrink-0"
                    >
                      {avatarInitial}
                    </span>
                  )}
                  <span className="truncate">{firstName}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => openSignInSheet(`${pathname}${search}`)}
                  className="h-8 px-3.5 rounded-full bg-ink text-white hover:bg-brand text-[12.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer kv-press"
                >
                  {t('nav.signIn')}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Sub-nav category row on /shop and /collections */}
        <CategoryPillRow />
      </div>

      {/* Desktop Collections Mega Panel */}
      <CollectionsMegaPanel
        open={megaOpen}
        onClose={closeMegaImmediate}
        onMouseEnter={clearMegaTimers}
        onMouseLeave={scheduleMegaClose}
        panelId={megaId}
      />
    </header>
  );
}
