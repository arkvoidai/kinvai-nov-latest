import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Check, Globe, Lock } from 'lucide-react';
import { useLanguage, type LanguageCode } from '../../lib/i18n/LanguageProvider';
import { Logo, Spinner } from '../primitives';

const SHOP_LINKS = [
  { label: 'Explore the Catalog', to: '/shop' },
  { label: 'Archive Search', to: '/search' },
  { label: 'Saved Editions', to: '/saved' },
  { label: 'Account & Library', to: '/account' },
];

const COLLECTION_LINKS = [
  { label: 'All Editions', to: '/collections' },
  { label: 'Run the Shop', to: '/collections/run-the-shop' },
  { label: 'Make the Thing', to: '/collections/make-the-thing' },
  { label: 'Build the World', to: '/collections/build-the-world' },
  { label: 'Ship the Interface', to: '/collections/ship-the-interface' },
];

const SUPPORT_LINKS = [
  { label: 'How it works', to: '/how-it-works' },
  { label: 'Support & Contact', to: '/support' },
  { label: 'Licence Terms', to: '/licence' },
  { label: 'About Kinvai', to: '/about' },
];

const LEGAL_LINKS = [
  { label: 'Privacy policy', to: '/legal/privacy' },
  { label: 'Terms of service', to: '/legal/terms' },
  { label: 'Refund policy', to: '/legal/refunds' },
];

type FormState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; message: string; duplicate?: boolean }
  | { status: 'error'; message: string };

/**
 * Architectural Gallery Light Footer:
 * Clean editorial spacing, edition dispatches signup, language switcher, and verified commerce note.
 */
export function Footer() {
  const emailId = useId();
  const langSelectId = useId();
  const { lang, setLang, languages, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [formState, setFormState] = useState<FormState>({ status: 'idle' });

  const handleSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) {
      setFormState({ status: 'error', message: 'Enter an email address to subscribe.' });
      return;
    }

    setFormState({ status: 'submitting' });
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed, website: honeypot }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        duplicate?: boolean;
        message?: string;
        error?: string;
      };

      if (!res.ok) {
        setFormState({
          status: 'error',
          message: data.error || "That didn't work. Try again, or write to heyarkvoid@gmail.com.",
        });
        return;
      }

      setEmail('');
      setFormState({
        status: 'success',
        duplicate: data.duplicate,
        message: data.message || "You're on the list. New editions only.",
      });
    } catch {
      setFormState({
        status: 'error',
        message: "That didn't work. Try again, or write to heyarkvoid@gmail.com.",
      });
    }
  };

  return (
    <footer className="mt-20 md:mt-28 border-t border-line bg-surface text-ink pb-[88px] lg:pb-10">
      <div className="kv-container pt-14 pb-8">
        {/* Top Row: Brand & Dispatches */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-line">
          <div className="lg:col-span-5 flex flex-col gap-4">
            <Link to="/" viewTransition aria-label="Kinvai home" className="w-fit">
              <Logo height={22} />
            </Link>
            <p className="text-sm text-ink-2 max-w-[40ch] leading-relaxed">
              Precision digital editions engineered for commerce operators, filmmakers, authors, and
              product designers. Crafted once by Arkvoid Inc.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-ink-2">
              <a
                href="mailto:heyarkvoid@gmail.com"
                className="text-ink hover:text-brand transition-colors"
              >
                heyarkvoid@gmail.com
              </a>
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
              <a
                href="https://x.com/ArkvoidAI"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-ink hover:text-brand transition-colors"
              >
                <span>@ArkvoidAI</span>
                <ArrowUpRight size={13} strokeWidth={1.75} aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 lg:pl-12 flex flex-col justify-between gap-4">
            <div>
              <span className="type-label text-brand">{t('footer.releaseNotes')}</span>
              <h2 className="text-lg font-display font-semibold text-ink mt-1.5">
                {t('footer.releaseHeading')}
              </h2>
              <p className="text-sm text-ink-2 mt-0.5">{t('footer.releaseSub')}</p>
            </div>

            <form onSubmit={handleSubscribe} noValidate className="flex flex-col gap-2 max-w-[440px]">
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="kv-newsletter-website">Website</label>
                <input
                  id="kv-newsletter-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <label htmlFor={emailId} className="sr-only">
                Email address
              </label>
              <div className="flex items-center h-11 pl-4 pr-1 rounded-full bg-page border border-line focus-within:border-ink transition-colors">
                <input
                  id={emailId}
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (formState.status === 'error') setFormState({ status: 'idle' });
                  }}
                  placeholder="you@domain.com"
                  className="flex-1 min-w-0 bg-transparent text-sm text-ink placeholder:text-ink-3 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={formState.status === 'submitting'}
                  aria-label="Subscribe to Kinvai edition dispatches"
                  className="w-9 h-9 rounded-full bg-ink text-white hover:bg-brand transition-colors inline-flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50 kv-press"
                >
                  {formState.status === 'submitting' ? (
                    <Spinner size="sm" label="Subscribing" />
                  ) : formState.status === 'success' ? (
                    <Check size={16} strokeWidth={2} aria-hidden="true" />
                  ) : (
                    <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
                  )}
                </button>
              </div>

              {formState.status === 'success' && (
                <p role="status" className="text-xs text-success font-medium pl-1">
                  {formState.message}
                </p>
              )}
              {formState.status === 'error' && (
                <p role="alert" className="text-xs text-error font-medium pl-1">
                  {formState.message}
                </p>
              )}
            </form>
          </div>
        </div>

        {/* 4 Structured Link Columns */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-8 py-10">
          <div>
            <h3 className="text-xs font-semibold text-ink mb-3.5">{t('nav.store')}</h3>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              {SHOP_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    viewTransition
                    className="text-ink-2 hover:text-brand transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-ink mb-3.5">{t('nav.collections')}</h3>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              {COLLECTION_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    viewTransition
                    className="text-ink-2 hover:text-brand transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-ink mb-3.5">Support</h3>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    viewTransition
                    className="text-ink-2 hover:text-brand transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold text-ink mb-3.5">Legal</h3>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              {LEGAL_LINKS.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    viewTransition
                    className="text-ink-2 hover:text-brand transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Legal, Commerce & Language Selector Row */}
        <div className="pt-6 border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-ink-3">
          <p className="inline-flex items-center gap-2">
            <Lock size={13} strokeWidth={1.75} className="text-ink-2 shrink-0" aria-hidden="true" />
            <span>{t('footer.commerceNote')}</span>
          </p>

          <div className="flex items-center gap-4 shrink-0">
            <label htmlFor={langSelectId} className="inline-flex items-center gap-1.5 text-ink-2">
              <Globe size={13} strokeWidth={1.8} aria-hidden="true" />
              <span className="sr-only">{t('nav.language')}</span>
              <select
                id={langSelectId}
                value={lang}
                onChange={(e) => setLang(e.target.value as LanguageCode)}
                className="bg-transparent text-xs font-medium text-ink cursor-pointer focus:outline-none"
              >
                {languages.map((opt) => (
                  <option key={opt.code} value={opt.code}>
                    {opt.nativeName}
                  </option>
                ))}
              </select>
            </label>
            <span aria-hidden="true" className="text-line-strong">
              |
            </span>
            <p>© {new Date().getFullYear()} Arkvoid Inc.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
