import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Grid2x2, Heart, Home, Search, User } from 'lucide-react';
import { useCart } from '../../lib/cart/CartProvider';
import { useReducedMotion } from '../../lib/motion';

type TabKey = 'home' | 'tools' | 'search' | 'saved' | 'account';

interface NavTab {
  key: TabKey;
  label: string;
  to?: string;
  icon: typeof Home;
}

const TABS: NavTab[] = [
  { key: 'home', label: 'Home', to: '/', icon: Home },
  { key: 'tools', label: 'Tools', to: '/shop', icon: Grid2x2 },
  { key: 'search', label: 'Search', icon: Search },
  { key: 'saved', label: 'Saved', to: '/saved', icon: Heart },
  { key: 'account', label: 'Account', to: '/account', icon: User },
];

function resolveActiveIndex(pathname: string, searchOpen: boolean): number {
  if (searchOpen || pathname.startsWith('/search')) return 2;
  if (pathname === '/') return 0;
  if (
    pathname.startsWith('/shop') ||
    pathname.startsWith('/collections') ||
    pathname.startsWith('/pass')
  ) {
    return 1;
  }
  if (pathname.startsWith('/saved')) return 3;
  if (pathname.startsWith('/account') || pathname.startsWith('/admin')) return 4;
  return 0;
}

/**
 * Floating dark pill mobile bottom bar (ink background, 32px radius, 12px inset, safe-area aware).
 * Features a sliding canvas-coloured spring indicator, 10.5px/600 labels, hides on scroll down,
 * and omits itself on /products/:slug so MobileStickyBuyBar replaces it cleanly.
 */
export function MobileBottomBar() {
  const { pathname } = useLocation();
  const { commandSearchOpen, setCommandSearchOpen, savedIds } = useCart();
  const reduced = useReducedMotion();

  const [hidden, setHidden] = useState(false);
  const lastYRef = useRef(0);

  const isProductDetail = /^\/products\/[^/]+\/?$/.test(pathname);

  useEffect(() => {
    if (isProductDetail) return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const y = window.scrollY;
        const delta = y - lastYRef.current;
        if (y <= 64) {
          setHidden(false);
        } else if (delta > 10) {
          setHidden(true);
        } else if (delta < -6) {
          setHidden(false);
        }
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

  const activeIndex = resolveActiveIndex(pathname, commandSearchOpen);

  return (
    <nav
      aria-label="Mobile navigation"
      style={{
        bottom: 'calc(12px + env(safe-area-inset-bottom, 0px))',
        transform: hidden ? 'translateY(calc(100% + 28px))' : 'translateY(0)',
      }}
      className="lg:hidden fixed inset-x-3 z-[var(--z-header)] max-w-[440px] mx-auto transition-transform duration-200 ease-[var(--ease-out-quint)] will-change-transform"
    >
      <div className="relative grid grid-cols-5 p-1.5 rounded-[32px] bg-ink text-canvas shadow-[var(--shadow-pop)] border border-white/10">
        {/* Sliding canvas indicator */}
        <motion.span
          aria-hidden="true"
          className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc((100%-12px)/5)] rounded-[26px] bg-canvas"
          animate={{ x: `${activeIndex * 100}%` }}
          transition={
            reduced ? { duration: 0.01 } : { type: 'spring', stiffness: 420, damping: 34 }
          }
        />

        {TABS.map((tab, idx) => {
          const Icon = tab.icon;
          const isActive = idx === activeIndex;
          const commonClass = `relative z-10 flex flex-col items-center justify-center gap-0.5 min-h-[48px] rounded-[26px] transition-colors select-none cursor-pointer ${
            isActive ? 'text-ink' : 'text-canvas/75 hover:text-canvas'
          }`;

          const inner = (
            <>
              <span className="relative inline-flex">
                <Icon size={18} strokeWidth={isActive ? 2.1 : 1.8} aria-hidden="true" />
                {tab.key === 'saved' && savedIds.length > 0 && (
                  <span
                    aria-hidden="true"
                    className={`absolute -top-0.5 -right-1 w-1.5 h-1.5 rounded-full ${
                      isActive ? 'bg-accent' : 'bg-accent'
                    }`}
                  />
                )}
              </span>
              <span className="text-[10.5px] font-semibold leading-none tracking-[-0.01em]">
                {tab.label}
              </span>
            </>
          );

          if (tab.key === 'search') {
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setCommandSearchOpen(true)}
                aria-label="Search tools"
                aria-current={isActive ? 'page' : undefined}
                className={commonClass}
              >
                {inner}
              </button>
            );
          }

          return (
            <Link
              key={tab.key}
              to={tab.to || '/'}
              viewTransition
              aria-current={isActive ? 'page' : undefined}
              className={commonClass}
            >
              {inner}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
