import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, ChevronRight } from 'lucide-react';
import { SEED_COLLECTIONS } from '../../lib/data/seed';
import type { Collection, Product } from '../../lib/data/types';
import { orderCanonicalCollections } from '../../lib/home/homeHelpers';
import { getStudioImageForCollection } from '../../lib/media/studioAssets';
import { KINVAI_EASE, useReducedMotion } from '../../lib/motion';

export interface HomeDisciplineAtelierProps {
  collections: Collection[];
  products: Product[];
}

interface DisciplineDossier {
  numeral: string;
  headline: string;
  essay: string;
  formats: string;
  audience: string;
}

const DOSSIERS: Record<string, DisciplineDossier> = {
  'run-the-shop': {
    numeral: '01.',
    headline: 'Commerce, calibrated.',
    essay:
      'Built for independent store operators and marketplace founders who run on unit economics rather than guesswork. Every workbook models contribution margins, landed costs, SKU velocity, and 90-day launch choreography.',
    formats: 'XLSX · Google Sheets · Notion · PDF',
    audience: 'Founders & E-commerce Operators',
  },
  'make-the-thing': {
    numeral: '02.',
    headline: 'Production, directed.',
    essay:
      'Designed for documentary filmmakers, creative directors, and independent studios shipping long-form visual work. Structured research vaults, narrative beat sheets, storyboard grids, and repeatable identity kits.',
    formats: 'Notion · PDF · Premiere · After Effects',
    audience: 'Filmmakers & Creative Directors',
  },
  'build-the-world': {
    numeral: '03.',
    headline: 'Worlds, architected.',
    essay:
      'Crafted for novelists, game narrative designers, and campaign architects who treat lore with historical rigor. Interlinked Obsidian vaults, cartographic atlases, faction ledgers, and economy frameworks.',
    formats: 'Obsidian · Markdown · Notion · PDF',
    audience: 'Authors & Game Designers',
  },
  'ship-the-interface': {
    numeral: '04.',
    headline: 'Interfaces, engineered.',
    essay:
      'Tailored for product designers and engineering teams shipping high-trust commercial software. Complete Figma Auto Layout component libraries, semantic design token sets, responsive storefront flows, and vector icon suites.',
    formats: 'Figma · JSON Tokens · SVG',
    audience: 'Product Designers & Frontend Teams',
  },
};

/**
 * Act 4 — Interactive Four-Discipline Lookbook Switcher
 * Inspired by Aesop & Bottega Veneta editorial index chapters:
 * Clicking or hovering a discipline reveals its bespoke travertine & oxblood plate,
 * editorial dossier, native formats, and direct links without stacking repetitive cards.
 */
export function HomeDisciplineAtelier({ collections, products }: HomeDisciplineAtelierProps) {
  const reduced = useReducedMotion();

  const ordered = useMemo(() => {
    const src = collections.length > 0 ? collections : SEED_COLLECTIONS;
    return orderCanonicalCollections(src).slice(0, 4);
  }, [collections]);

  const [activeSlug, setActiveSlug] = useState<string>(() => ordered[0]?.slug ?? 'run-the-shop');

  const countsByCollection = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      if (!p.collection_id) continue;
      map.set(p.collection_id, (map.get(p.collection_id) ?? 0) + 1);
    }
    return map;
  }, [products]);

  const activeCollection = ordered.find((c) => c.slug === activeSlug) ?? ordered[0];
  if (!activeCollection) return null;

  const activeDossier = DOSSIERS[activeCollection.slug] ?? {
    numeral: '01.',
    headline: activeCollection.name,
    essay: activeCollection.tagline ?? '',
    formats: 'Native Source Files',
    audience: 'Independent Teams',
  };
  const activeImage = getStudioImageForCollection(activeCollection.slug);
  const activeCount = countsByCollection.get(activeCollection.id) ?? 0;

  return (
    <section aria-labelledby="discipline-atelier-heading" className="kv-container flex flex-col gap-8 sm:gap-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand font-medium">
            Index of Disciplines
          </span>
          <h2
            id="discipline-atelier-heading"
            className="font-display font-semibold text-[32px] sm:text-[42px] lg:text-[48px] tracking-[-0.02em] leading-[1.05] text-ink"
          >
            Four practices.{' '}
            <span className="italic font-medium text-ink-2">One editorial standard.</span>
          </h2>
        </div>

        <Link
          to="/collections"
          viewTransition
          className="group inline-flex items-center gap-1 text-[14px] font-medium text-brand hover:text-brand-deep transition-colors shrink-0"
        >
          <span>All disciplines</span>
          <ChevronRight size={16} strokeWidth={1.9} className="kv-arrow-icon" aria-hidden="true" />
        </Link>
      </div>

      {/* Mobile Horizontal Chapter Selector */}
      <div
        role="tablist"
        aria-label="Choose a Kinvai discipline"
        className="flex lg:hidden items-center gap-1.5 overflow-x-auto pb-1 kv-scroll-snap"
      >
        {ordered.map((col, idx) => {
          const selected = col.slug === activeCollection.slug;
          return (
            <button
              key={col.slug}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setActiveSlug(col.slug)}
              className={`px-4 h-10 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                selected
                  ? 'bg-ink text-white border-ink'
                  : 'bg-surface text-ink-2 border-line hover:text-ink'
              }`}
            >
              0{idx + 1}. {col.name}
            </button>
          );
        })}
      </div>

      {/* Desktop Asymmetric Lookbook Index + Live Plate Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        {/* Desktop Interactive Chapter Directory (5 cols) */}
        <div className="hidden lg:flex lg:col-span-5 flex-col justify-between divide-y divide-line border-t border-b border-line">
          {ordered.map((col, idx) => {
            const selected = col.slug === activeCollection.slug;
            const dossier = DOSSIERS[col.slug];
            const count = countsByCollection.get(col.id) ?? 0;

            return (
              <button
                key={col.slug}
                type="button"
                onClick={() => setActiveSlug(col.slug)}
                onMouseEnter={() => setActiveSlug(col.slug)}
                className={`group py-6 text-left flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                  selected ? 'text-ink' : 'text-ink-2 hover:text-ink'
                }`}
              >
                <div className="flex items-start gap-4">
                  <span
                    className={`font-mono text-[11.5px] mt-1.5 tabular-nums transition-colors ${
                      selected ? 'text-brand font-semibold' : 'text-ink-3'
                    }`}
                  >
                    0{idx + 1}.
                  </span>
                  <div className="flex flex-col gap-1">
                    <span
                      className={`font-display text-[30px] leading-[1.06] tracking-[-0.015em] transition-colors ${
                        selected ? 'font-semibold text-ink' : 'font-medium text-ink-2 group-hover:text-ink'
                      }`}
                    >
                      {col.name}
                    </span>
                    <span className="text-[13.5px] text-ink-2">
                      {dossier?.headline ?? col.tagline}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 shrink-0">
                  {count > 0 && (
                    <span className="font-mono text-[11px] text-ink-2 tabular-nums">
                      {count} ed.
                    </span>
                  )}
                  <ArrowUpRight
                    size={16}
                    strokeWidth={1.8}
                    className={`transition-all duration-200 ${
                      selected
                        ? 'text-brand translate-x-0.5 -translate-y-0.5'
                        : 'text-ink-3 opacity-0 group-hover:opacity-100'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              </button>
            );
          })}
        </div>

        {/* Active Lookbook Plate & Editorial Dossier (7 cols) */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCollection.slug}
              initial={reduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? { opacity: 1 } : { opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: KINVAI_EASE }}
              className="rounded-[18px] bg-surface border border-line shadow-[var(--shadow-card)] overflow-hidden h-full flex flex-col justify-between"
            >
              {activeImage && (
                <div className="aspect-[16/10] w-full overflow-hidden bg-stone border-b border-line">
                  <img
                    src={activeImage}
                    alt={`${activeCollection.name} editorial studio plate`}
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6 sm:p-8 flex flex-col gap-4 flex-1 justify-between">
                <div className="flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono uppercase tracking-[0.12em]">
                    <span className="text-brand">
                      {activeDossier.numeral} {activeCollection.name}
                    </span>
                    <span className="text-ink-2">
                      {activeCount > 0 ? `${activeCount} Editions · ` : ''}
                      {activeDossier.formats}
                    </span>
                  </div>

                  <h3 className="font-display text-[30px] sm:text-[34px] font-semibold tracking-[-0.02em] leading-[1.06] text-ink">
                    {activeDossier.headline}
                  </h3>

                  <p className="text-[14.5px] sm:text-[15px] text-ink-2 leading-[1.65] max-w-[58ch]">
                    {activeDossier.essay}
                  </p>
                </div>

                <div className="pt-4 mt-1 border-t border-line flex flex-wrap items-center justify-between gap-4">
                  <span className="text-[12.5px] text-ink-2">
                    Prepared for <strong className="font-medium text-ink">{activeDossier.audience}</strong>
                  </span>

                  <div className="flex items-center gap-4">
                    <Link
                      to={`/collections/${activeCollection.slug}`}
                      viewTransition
                      className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-ink text-white hover:bg-brand text-[13px] font-medium transition-colors kv-press"
                    >
                      Open Dossier
                    </Link>
                    <Link
                      to={`/shop?collection=${activeCollection.slug}`}
                      viewTransition
                      className="group inline-flex items-center gap-1 text-[13.5px] font-medium text-brand hover:text-brand-deep transition-colors"
                    >
                      <span>Browse editions</span>
                      <ChevronRight size={15} strokeWidth={1.9} className="kv-arrow-icon" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
