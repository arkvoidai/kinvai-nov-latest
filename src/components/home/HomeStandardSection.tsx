import { Link } from 'react-router-dom';
import { ChevronRight, Download, Infinity as InfinityIcon, Layers, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../lib/i18n/LanguageProvider';
import { Button } from '../primitives';

const DIFFERENCE_CARDS = [
  {
    accentLead: 'Unlocked native files.',
    rest: 'Inspect every formula, edit every vector, own your stack.',
    Icon: Layers,
  },
  {
    accentLead: 'Instant private delivery.',
    rest: 'Verified checkout opens your library in seconds.',
    Icon: Download,
  },
  {
    accentLead: 'Transparent USD pricing.',
    rest: 'One honest licence per edition. Zero recurring subscriptions.',
    Icon: ShieldCheck,
  },
  {
    accentLead: 'Perpetual updates.',
    rest: 'Re-download fresh revisions anytime from your account.',
    Icon: InfinityIcon,
  },
] as const;

/**
 * Section 5 — Quiet Luxury Craftsmanship Standards & Closing Editorial Invitation
 * 100% Light Theme: Pure Gallery White (#FFFFFF), Silk Borders (#EAE7E1), Deep Oxblood (#6D001A).
 */
export function HomeStandardSection() {
  const { t } = useLanguage();

  return (
    <section aria-labelledby="home-standard-heading" className="flex flex-col gap-7 sm:gap-9 overflow-x-clip">
      <div className="kv-container flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <h2
          id="home-standard-heading"
          className="font-display font-semibold text-[30px] sm:text-[40px] lg:text-[46px] tracking-[-0.02em] leading-[1.06] text-ink max-w-[26ch]"
        >
          {t('home.standardEyebrow')}.{' '}
          <span className="italic font-medium text-ink-2">{t('home.standardTitle')}</span>
        </h2>

        <Link
          to="/licence"
          viewTransition
          className="group inline-flex items-center gap-1 text-[14.5px] font-medium text-brand hover:text-brand-deep transition-colors shrink-0"
        >
          <span>{t('home.standardCtaSecondary')}</span>
          <ChevronRight size={16} strokeWidth={1.9} className="kv-arrow-icon" aria-hidden="true" />
        </Link>
      </div>

      {/* Horizontal Swipeable on Mobile · Clean 4-Col Editorial Row on Desktop */}
      <div className="flex lg:grid lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto lg:overflow-visible kv-scroll-snap px-5 sm:px-8 lg:px-[44px] lg:max-w-[1320px] lg:w-full lg:mx-auto pb-2">
        {DIFFERENCE_CARDS.map(({ accentLead, rest, Icon }) => (
          <div
            key={accentLead}
            className="snap-start shrink-0 w-[78vw] max-w-[300px] lg:w-auto lg:max-w-none rounded-[16px] bg-surface border border-line shadow-[var(--shadow-card)] p-7 flex flex-col gap-5 justify-between"
          >
            <Icon size={24} strokeWidth={1.6} className="text-brand" aria-hidden="true" />
            <p className="text-[15.5px] leading-[1.52] text-ink-2">
              <span className="font-display text-[22px] font-semibold text-ink block mb-1 tracking-[-0.015em] leading-tight">
                {accentLead}
              </span>
              {rest}
            </p>
          </div>
        ))}
      </div>

      {/* Understated Quiet Luxury Closing Invitation */}
      <div className="kv-container pt-4">
        <div className="rounded-[20px] bg-surface border border-line shadow-[var(--shadow-card)] px-6 py-14 sm:px-12 sm:py-20 text-center flex flex-col items-center gap-5">
          <span aria-hidden="true" className="w-10 h-px bg-brand" />
          <h3 className="font-display font-semibold text-[36px] sm:text-[52px] tracking-[-0.025em] leading-[1.02] text-ink max-w-[16ch]">
            Start at <span className="italic font-medium text-ink-2">step two.</span>
          </h3>
          <p className="text-[15px] sm:text-[16.5px] text-ink-2 max-w-[44ch] leading-relaxed">
            {t('home.standardSubtitle')}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-4">
            <Button variant="primary" size="lg" to="/shop" className="px-9">
              {t('home.standardCtaPrimary')}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
