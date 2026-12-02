import { useId, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Globe, Lock, ShieldCheck, Zap } from 'lucide-react';
import { useLanguage, type LanguageCode } from '../../lib/i18n/LanguageProvider';
import { Logo, Spinner } from '../primitives';

const TOOL_LINKS = [
  { label: 'All tools', to: '/shop' },
  { label: 'Kinvai Pass', to: '/pass' },
  { label: 'Search', to: '/search' },
  { label: 'Saved', to: '/saved' },
  { label: 'Account & library', to: '/account' },
];

const COLLECTION_LINKS = [
  { label: 'All collections', to: '/collections' },
  { label: 'Money', to: '/collections/money' },
  { label: 'Play', to: '/collections/play' },
  { label: 'AI', to: '/collections/ai' },
];

const SUPPORT_LINKS = [
  { label: 'How it works', to: '/how-it-works' },
  { label: 'Support & contact', to: '/support' },
  { label: 'Licence terms', to: '/licence' },
  { label: 'About Kinvai', to: '/about' },
];

const LEGAL_LINKS = [
  { label: 'Privacy policy', to: '/legal/privacy' },
  { label: 'Terms of service', to: '/legal/terms' },
  { label: 'Refund policy', to: '/legal/refunds' },
];

const PROMISES = [
  {
    icon: ShieldCheck,
    title: 'Pay once',
    detail: 'One licence per tool. No renewal traps.',
  },
  {
    icon: Lock,
    title: 'Private by design',
    detail: 'Your numbers stay on your device.',
  },
  {
    icon: Zap,
    title: 'Instant access',
    detail: 'Download immediately after checkout.',
  },
];

type FormState =
  | { status: 'idle' }
  | { status: 'submitting' }
  | { status: 'success'; message: string }
  | { status: 'error'; message: string };

/**
 * Kinvai Precision Footer:
 * Canvas ground, newsletter pill wired to POST /api/newsletter, 4 link columns,
 * 3 core promises, legal + language selector row, and oversized cropped wordmark.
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
      setFormState({ status: 'error', message: 'Enter an email address to join.' });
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
        message: data.message || 'Subscribed. New tool releases only.',
      });
    } catch {
      setFormState({
        status: 'error',
        message: "That didn't work. Try again, or write to heyarkvoid@gmail.com.",
      });
    }
  };

  return (
    <footer className="mt-20 md:mt-28 border-t border-hairline bg-canvas text-ink overflow-hidden">
      <div className="kv-container pt-14 md:pt-16">
        {/* Top Row: Left Brand + Newsletter, Right 4 Link Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-12 border-b border-hairline">
          <div className="lg:col-span-5 flex flex-col gap-5">
            <div>
              <Link to="/" viewTransition aria-label="Kinvai home" className="inline-flex">
                <Logo height={22} />
              </Link>
              <p className="text-[18px] font-medium tracking-[-0.015em] text-ink mt-3">
                Software you own.
              </p>
              <p className="text-sm text-ink-2 mt-1 max-w-[36ch]">
                Release notes when a new private tool ships. Nothing else.
              </p>
            </div>

            <form
              onSubmit={handleSubscribe}
              noValidate
              className="flex flex-col gap-2 max-w-[380px]"
            >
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
              <div className="flex items-center h-11 pl-4 pr-1 rounded-full bg-surface border border-hairline focus-within:border-ink transition-colors">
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
                  className="h-9 px-4 rounded-full bg-ink text-canvas text-xs font-semibold hover:bg-ink/90 transition-colors inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-50 kv-press"
                >
                  {formState.status === 'submitting' ? (
                    <Spinner size="sm" label="Joining" />
                  ) : formState.status === 'success' ? (
                    <>
                      <Check size={14} strokeWidth={2} aria-hidden="true" />
                      <span>Joined</span>
                    </>
                  ) : (
                    <span>Join</span>
                  )}
                </button>
              </div>

              {formState.status === 'success' && (
                <p role="status" className="text-xs text-ok font-medium pl-1">
                  {formState.message}
                </p>
              )}
              {formState.status === 'error' && (
                <p role="alert" className="text-xs text-danger font-medium pl-1">
                  {formState.message}
                </p>
              )}
            </form>
          </div>

          {/* 4 Link Columns */}
          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div>
              <h3 className="text-xs font-semibold text-ink mb-3.5">Tools</h3>
              <ul className="flex flex-col gap-2.5 text-[13.5px]">
                {TOOL_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      viewTransition
                      className="text-ink-2 hover:text-ink transition-colors inline-flex items-center min-h-[28px]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-ink mb-3.5">Collections</h3>
              <ul className="flex flex-col gap-2.5 text-[13.5px]">
                {COLLECTION_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      viewTransition
                      className="text-ink-2 hover:text-ink transition-colors inline-flex items-center min-h-[28px]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-ink mb-3.5">Support</h3>
              <ul className="flex flex-col gap-2.5 text-[13.5px]">
                {SUPPORT_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      viewTransition
                      className="text-ink-2 hover:text-ink transition-colors inline-flex items-center min-h-[28px]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold text-ink mb-3.5">Legal</h3>
              <ul className="flex flex-col gap-2.5 text-[13.5px]">
                {LEGAL_LINKS.map((link) => (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      viewTransition
                      className="text-ink-2 hover:text-ink transition-colors inline-flex items-center min-h-[28px]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* 3 Core Promises */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-8 border-b border-hairline">
          {PROMISES.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3">
                <span className="w-8 h-8 rounded-[10px] bg-surface border border-hairline text-ink inline-flex items-center justify-center shrink-0 mt-0.5">
                  <Icon size={15} strokeWidth={1.8} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">{item.title}</p>
                  <p className="text-xs text-ink-2 mt-0.5">{item.detail}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Legal, Contact & Language Row */}
        <div className="pt-6 pb-8 lg:pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-ink-2">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <a
              href="mailto:heyarkvoid@gmail.com"
              className="text-ink hover:text-accent-deep transition-colors"
            >
              heyarkvoid@gmail.com
            </a>
            <span aria-hidden="true" className="text-hairline-strong">
              ·
            </span>
            <a
              href="https://x.com/ArkvoidAI"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-ink hover:text-accent-deep transition-colors"
            >
              <span>X @ArkvoidAI</span>
              <ArrowUpRight size={13} strokeWidth={1.75} aria-hidden="true" />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-4 shrink-0">
            <label
              htmlFor={langSelectId}
              className="inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-[10px] bg-surface border border-hairline text-ink"
            >
              <Globe size={13} strokeWidth={1.8} className="text-ink-2" aria-hidden="true" />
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
            <p className="text-ink-2">© {new Date().getFullYear()} Arkvoid Inc.</p>
          </div>
        </div>
      </div>

      {/* Giant cropped wordmark bleeding off bottom edge */}
      <div
        aria-hidden="true"
        className="select-none pointer-events-none kv-container overflow-hidden pb-20 lg:pb-0 -mb-6 sm:-mb-10 md:-mb-14"
      >
        <p className="font-sans font-semibold tracking-[-0.05em] leading-[0.82] text-[clamp(5.5rem,21vw,18rem)] text-sunken/80 opacity-60 whitespace-nowrap">
          kinvai<span className="text-accent/35">.</span>
        </p>
      </div>
    </footer>
  );
}
