import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'motion/react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { formatPrice } from '../../lib/data/format';
import type { Collection, Product } from '../../lib/data/types';
import { useLanguage } from '../../lib/i18n/LanguageProvider';
import { HERO_FLAGSHIP_IMAGE } from '../../lib/media/studioAssets';
import { KINVAI_EASE, useReducedMotion } from '../../lib/motion';
import { Button } from '../primitives';

export interface HomeHeroProps {
  spotlightProducts: Product[];
  collectionsById: Map<string, Collection>;
  collections: Collection[];
  isPreviewData: boolean;
  loading: boolean;
}

/**
 * Act 1 — Asymmetric Quiet Luxury Editorial Hero
 * Inspired by Vogue / Aesop / Rimowa flagship spreads:
 * Left editorial typography & specification ledger, right full-bleed travertine campaign plate
 * with a subtle shoppable lookbook caption bar (zero repetitive catalog walls).
 */
export function HomeHero({ spotlightProducts }: HomeHeroProps) {
  const { t } = useLanguage();
  const reduced = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start end', 'end start'],
  });
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.04, 1, 1.02]);

  const featuredPlate = spotlightProducts[0] ?? null;

  return (
    <section aria-label="Kinvai flagship" className="pt-8 sm:pt-12 lg:pt-14 overflow-x-clip">
      <div className="kv-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column (5 cols on desktop) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8 lg:py-3">
            <div className="flex flex-col items-start">
              <motion.p
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: KINVAI_EASE }}
                className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand font-medium mb-4"
              >
                {t('hero.eyebrow')}
              </motion.p>

              <motion.h1
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.05, ease: KINVAI_EASE }}
                className="font-display font-semibold text-ink tracking-[-0.025em] leading-[0.98] text-[44px] sm:text-[58px] xl:text-[72px] text-balance"
              >
                {t('hero.titleLine1')}
                <span className="block italic font-medium text-ink-2 mt-1">
                  {t('hero.titleLine2')}
                </span>
              </motion.h1>

              <motion.p
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.12, ease: KINVAI_EASE }}
                className="mt-5 text-[15.5px] sm:text-[16.5px] leading-[1.62] text-ink-2 max-w-[40ch]"
              >
                {t('hero.subtitle')}
              </motion.p>

              <motion.div
                initial={reduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.18, ease: KINVAI_EASE }}
                className="mt-7 flex flex-wrap items-center gap-4"
              >
                <Button variant="primary" size="lg" to="/shop" className="px-7">
                  {t('hero.ctaPrimary')}
                </Button>
                <a
                  href="#live-workbench"
                  className="group inline-flex items-center gap-1.5 py-2.5 text-[14.5px] font-medium text-ink hover:text-brand transition-colors"
                >
                  <span>Inspect inside an edition</span>
                  <ArrowDownRight
                    size={16}
                    strokeWidth={1.9}
                    aria-hidden="true"
                    className="text-brand transition-transform duration-200 group-hover:translate-x-0.5 group-hover:translate-y-0.5"
                  />
                </a>
              </motion.div>
            </div>

            {/* Architectural Specification Ledger (Hairline-Divided, Tabular Numerals) */}
            <motion.dl
              initial={reduced ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.24, ease: KINVAI_EASE }}
              className="grid grid-cols-3 gap-4 pt-6 border-t border-line"
            >
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-2">
                  Archive
                </dt>
                <dd className="font-display text-[26px] sm:text-[30px] font-semibold text-ink tabular-nums leading-tight mt-0.5">
                  20
                </dd>
                <span className="text-[12px] text-ink-2">Finished systems</span>
              </div>
              <div className="border-l border-line pl-4">
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-2">
                  Licence
                </dt>
                <dd className="font-display text-[26px] sm:text-[30px] font-semibold text-ink tabular-nums leading-tight mt-0.5">
                  1×
                </dd>
                <span className="text-[12px] text-ink-2">Perpetual access</span>
              </div>
              <div className="border-l border-line pl-4">
                <dt className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-2">
                  Delivery
                </dt>
                <dd className="font-display text-[26px] sm:text-[30px] font-semibold text-ink leading-tight mt-0.5">
                  Instant
                </dd>
                <span className="text-[12px] text-ink-2">Native source files</span>
              </div>
            </motion.dl>
          </div>

          {/* Right Monumental Lookbook Plate (7 cols on desktop) */}
          <div ref={stageRef} className="lg:col-span-7 flex flex-col">
            <div className="relative flex-1 overflow-hidden rounded-[18px] bg-stone border border-line shadow-[var(--shadow-card)] flex flex-col">
              <div className="relative flex-1 min-h-[290px] sm:min-h-[420px] lg:min-h-[500px] overflow-hidden">
                <motion.img
                  src={HERO_FLAGSHIP_IMAGE}
                  alt="Kinvai quiet luxury digital monograph and architectural desk instruments on warm ivory travertine"
                  style={reduced ? undefined : { scale: imageScale }}
                  className="w-full h-full object-cover object-center will-change-transform"
                  fetchPriority="high"
                  referrerPolicy="no-referrer"
                />
              </div>

              {/* Shoppable Editorial Plate Caption */}
              <div className="bg-surface border-t border-line px-5 py-3.5 sm:px-6 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-brand shrink-0">
                    Plate 01
                  </span>
                  <span aria-hidden="true" className="text-line-strong">
                    /
                  </span>
                  <span className="text-[13.5px] font-medium text-ink truncate">
                    {featuredPlate ? featuredPlate.name : 'Marketplace Launch System'}
                  </span>
                </div>
                <Link
                  to={featuredPlate ? `/products/${featuredPlate.slug}` : '/shop'}
                  viewTransition
                  className="group inline-flex items-center gap-1.5 text-[13px] font-medium text-brand hover:text-brand-deep transition-colors shrink-0"
                >
                  <span className="tabular-nums">
                    {featuredPlate ? `Inspect · ${formatPrice(featuredPlate.price_cents)}` : 'Inspect edition'}
                  </span>
                  <ArrowUpRight size={14} strokeWidth={2} className="kv-arrow-icon" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
