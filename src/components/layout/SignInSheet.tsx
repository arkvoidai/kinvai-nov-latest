import { useEffect, useId, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, type PanInfo } from 'motion/react';
import { Check, Copy, Download, KeyRound, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../../lib/auth/AuthProvider';
import { useCart } from '../../lib/cart/CartProvider';
import { KINVAI_SPRING, useReducedMotion } from '../../lib/motion';
import { Button, IconButton, Logo } from '../primitives';

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
      />
    </svg>
  );
}

export function SignInSheet() {
  const { signInSheetOpen, closeSignInSheet, signInNextPath } = useCart();
  const { user, authMode, googleCallbackUrl, signInWithGoogle } = useAuth();
  const reduced = useReducedMotion();

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showSetupGuide, setShowSetupGuide] = useState(false);
  const [copiedUri, setCopiedUri] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const titleId = useId();
  const descId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (user && signInSheetOpen) {
      closeSignInSheet();
    }
  }, [user, signInSheetOpen, closeSignInSheet]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!signInSheetOpen) {
      setErrorMessage(null);
      setSubmitting(false);
      setShowSetupGuide(false);
      setCopiedUri(false);
      return;
    }

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    const timer = window.setTimeout(() => {
      panelRef.current?.focus();
    }, 20);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeSignInSheet();
      }
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      previousFocusRef.current?.focus();
    };
  }, [signInSheetOpen, closeSignInSheet]);

  const handleContinueWithGoogle = async () => {
    setErrorMessage(null);
    setShowSetupGuide(false);
    setSubmitting(true);
    const res = await signInWithGoogle(signInNextPath);
    if (res.needsSetup) {
      setShowSetupGuide(true);
      setSubmitting(false);
      return;
    }
    if (res.error) {
      setErrorMessage(res.error);
      setSubmitting(false);
      return;
    }
    // Popup opened cleanly — reset spinner after brief handoff so user can retry if popup is closed
    window.setTimeout(() => setSubmitting(false), 1800);
  };

  const handleCopyCallback = async () => {
    try {
      await navigator.clipboard.writeText(googleCallbackUrl);
      setCopiedUri(true);
      window.setTimeout(() => setCopiedUri(false), 2000);
    } catch {
      // ignore clipboard restrictions
    }
  };

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 85 || info.velocity.y > 420) {
      closeSignInSheet();
    }
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {signInSheetOpen && (
        <div
          className="fixed inset-0 z-[var(--z-dialog)] flex items-end md:items-center justify-center md:p-4"
          role="presentation"
        >
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.01 : 0.2 }}
            onClick={closeSignInSheet}
            className="fixed inset-0 bg-black/45 backdrop-blur-sm"
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descId}
            tabIndex={-1}
            drag={isMobile && !reduced ? 'y' : false}
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.45 }}
            onDragEnd={isMobile ? handleDragEnd : undefined}
            initial={
              reduced
                ? { opacity: 0 }
                : isMobile
                  ? { y: '100%' }
                  : { opacity: 0, scale: 0.96, y: 8 }
            }
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={
              reduced
                ? { opacity: 0 }
                : isMobile
                  ? { y: '100%' }
                  : { opacity: 0, scale: 0.96, y: 8 }
            }
            transition={reduced ? { duration: 0.01 } : KINVAI_SPRING}
            className="relative z-10 w-full md:max-w-[440px] bg-surface text-ink rounded-t-[26px] md:rounded-[26px] border-t md:border border-line shadow-[var(--shadow-float)] p-6 md:p-8 pb-[calc(1.5rem+env(safe-area-inset-bottom,0px))] md:pb-8 focus:outline-none"
          >
            {isMobile && (
              <div
                className="flex justify-center -mt-2 mb-4 cursor-grab active:cursor-grabbing"
                aria-hidden="true"
              >
                <span className="w-10 h-1 rounded-full bg-line-strong" />
              </div>
            )}

            <div className="flex items-start justify-between gap-4">
              <Logo height={21} />
              <IconButton
                label="Close sign-in"
                icon={<X size={17} strokeWidth={1.75} />}
                variant="stone"
                size="sm"
                onClick={closeSignInSheet}
              />
            </div>

            <div className="mt-6">
              <h2 id={titleId} className="type-h3 font-semibold text-ink">
                Sign in with Google
              </h2>
              <p id={descId} className="text-sm text-ink-2 mt-1.5 leading-relaxed">
                Keep your purchased systems, receipts, and re-downloads synced across every device.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
                onClick={handleContinueWithGoogle}
                icon={<GoogleMark />}
                className="!bg-ink !text-page !border-ink hover:!opacity-90"
              >
                Continue with Google
              </Button>

              {authMode !== 'unconfigured' && (
                <p className="text-xs text-ink-3 text-center">
                  Opens a secure Google window and returns you automatically.
                </p>
              )}

              {showSetupGuide && (
                <div className="mt-1 rounded-[16px] bg-stone/80 border border-line p-4 flex flex-col gap-3 text-left">
                  <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                    <KeyRound size={14} strokeWidth={2} className="text-brand shrink-0" />
                    <span>Connect Google OAuth credentials</span>
                  </div>
                  <p className="text-xs text-ink-2 leading-relaxed">
                    Google OAuth endpoints are active and ready. Add{' '}
                    <code className="font-mono text-[11px] text-ink">GOOGLE_CLIENT_ID</code> and{' '}
                    <code className="font-mono text-[11px] text-ink">GOOGLE_CLIENT_SECRET</code>{' '}
                    in Secrets, and authorize this callback URI in Google Cloud Console:
                  </p>
                  <div className="flex items-center gap-2 rounded-[10px] bg-surface border border-line px-3 py-2">
                    <code className="font-mono text-[11px] text-ink truncate flex-1 select-all">
                      {googleCallbackUrl}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyCallback}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-brand hover:text-brand-deep shrink-0 cursor-pointer"
                    >
                      {copiedUri ? (
                        <>
                          <Check size={13} strokeWidth={2} />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} strokeWidth={2} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {errorMessage && (
                <p
                  role="alert"
                  className="text-xs text-error bg-error-bg rounded-[14px] px-3.5 py-2.5"
                >
                  {errorMessage}
                </p>
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-line grid grid-cols-2 gap-3 text-xs text-ink-2">
              <div className="flex items-center gap-2">
                <Download size={14} strokeWidth={1.8} className="text-ink shrink-0" aria-hidden="true" />
                <span>Lifetime re-downloads</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck size={14} strokeWidth={1.8} className="text-ink shrink-0" aria-hidden="true" />
                <span>Persistent session</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
