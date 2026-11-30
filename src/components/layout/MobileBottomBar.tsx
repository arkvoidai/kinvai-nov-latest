import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Heart, Home, Search, Store, User } from 'lucide-react';
import { useCart } from '../../lib/cart/CartProvider';
import { useLanguage } from '../../lib/i18n/LanguageProvider';

interface TabDef {
  id: 'home' | 'shop' | 'search' | 'saved' | 'account';
  labelKey: string;
}

const TABS: TabDef[] = [
  { id: 'home', labelKey: 'Home' },
  { id: 'shop', labelKey: 'nav.store' },
  { id: 'search', labelKey: 'nav.search' },
  { id: 'saved', labelKey: 'nav.saved' },
  { id: 'account', labelKey: 'Account' },
];

export function MobileBottomBar() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const {
    savedIds,
    commandSearchOpen,
    setCommandSearchOpen,
    signInSheetOpen,
  } = useCart();

  const [hidden, setHidden] = useState(false);
  const lastYRef = useRef(0);

  const isProductDetail = pathname.startsWith('/products/') && pathname.length > '/products/'.length;

  useEffect(() => {
    setHidden(false);
    lastYRef.current = typeof window !== 'undefined' ? window.scrollY : 0;
  }, [pathname]);

  useEffect(() => {
    if (isProductDetail || typeof window === 'undefined') return;
    let rafId = 0;

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY;
        const delta = y - lastYRef.current;
        if (y <= 48) {
          setHidden(false);
          lastYRef.current = y;
          return;
        }
        if (Math.abs(delta) < 8) return;
        setHidden(delta > 0);
        lastYRef.current = y;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId !== 0) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
    };
  }, [isProductDetail]);

  if (isProductDetail) {
    return null;
  }

  let activeIndex = 0;
  if (commandSearchOpen || pathname.startsWith('/search')) {
    activeIndex = 2;
  } else if (signInSheetOpen || pathname.startsWith('/account') || pathname.startsWith('/admin')) {
    activeIndex = 4;
  } else if (pathname.startsWith('/saved')) {
    activeIndex = 3;
  } else if (pathname.startsWith('/shop') || pathname.startsWith('/collections')) {
    activeIndex = 1;
  } else {
    activeIndex = 0;
  }

  const handleTabPress = (id: TabDef['id']) => {
    switch (id) {
      case 'home':
        navigate('/');
        break;
      case 'shop':
        navigate('/shop');
        break;
      case 'search':
        setCommandSearchOpen(true);
        break;
      case 'saved':
        navigate('/saved');
        break;
      case 'account':
        navigate('/account');
        break;
    }
  };

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className={`lg:hidden fixed inset-x-0 bottom-0 z-[var(--z-header)] px-3 pb-[calc(0.5rem+env(safe-area-inset-bottom,0px))] pt-1 pointer-events-none transition-transform duration-200 ease-out motion-reduce:transition-none ${
        hidden ? 'translate-y-[120%]' : 'translate-y-0'
      }`}
    >
      <div className="pointer-events-auto relative mx-auto max-w-[420px] h-[60px] rounded-full bg-surface/94 backdrop-blur-2xl border border-line shadow-[0_14px_38px_rgba(17,17,17,0.10)] p-1 grid grid-cols-5 items-center">
        <div
          aria-hidden="true"
          className="absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/5)] rounded-full bg-brand-soft transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none pointer-events-none"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        />

        {TABS.map((tab, idx) => {
          const isActive = idx === activeIndex;
          const colorClass = isActive ? 'text-brand' : 'text-ink-2';
          const label = tab.labelKey.includes('.') ? t(tab.labelKey) : tab.labelKey;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabPress(tab.id)}
              aria-current={isActive ? 'page' : undefined}
              className="relative z-10 flex flex-col items-center justify-center gap-0.5 h-full min-h-[44px] rounded-full cursor-pointer kv-press"
            >
              <span className="relative inline-flex items-center justify-center">
                {tab.id === 'home' && (
                  <Home size={18} strokeWidth={isActive ? 2.1 : 1.7} className={colorClass} aria-hidden="true" />
                )}
                {tab.id === 'shop' && (
                  <Store size={18} strokeWidth={isActive ? 2.1 : 1.7} className={colorClass} aria-hidden="true" />
                )}
                {tab.id === 'search' && (
                  <Search size={18} strokeWidth={isActive ? 2.1 : 1.7} className={colorClass} aria-hidden="true" />
                )}
                {tab.id === 'saved' && (
                  <Heart size={18} strokeWidth={isActive ? 2.1 : 1.7} className={colorClass} aria-hidden="true" />
                )}
                {tab.id === 'account' && (
                  <User size={18} strokeWidth={isActive ? 2.1 : 1.7} className={colorClass} aria-hidden="true" />
                )}
                {tab.id === 'saved' && savedIds.length > 0 && (
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-2 min-w-[14px] h-[14px] px-1 rounded-full bg-brand text-white font-mono text-[8.5px] font-semibold leading-none inline-flex items-center justify-center tabular-nums"
                  >
                    {savedIds.length > 9 ? '9+' : savedIds.length}
                  </span>
                )}
              </span>
              <span className={`text-[10px] font-medium leading-none truncate max-w-[64px] ${colorClass}`}>
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
