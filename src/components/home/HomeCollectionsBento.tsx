import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { SEED_COLLECTIONS } from '../../lib/data/seed';
import type { Collection, Product } from '../../lib/data/types';
import { orderCanonicalCollections } from '../../lib/home/homeHelpers';
import { useLanguage } from '../../lib/i18n/LanguageProvider';
import { getStudioImageForCollection } from '../../lib/media/studioAssets';
import { TileIn } from '../../lib/motion';

export interface HomeCollectionsBentoProps {
  collections: Collection[];
  products: Product[];
}

const BILLBOARD_COPY: Record<string, { headline: string; sub: string; surface: string }> = {
  'run-the-shop': {
    headline: 'Commerce, calibrated.',
    sub: 'Launch playbooks, margin models, and SKU control systems.',
    surface: 'bg-surface',
  },
  'make-the-thing': {
    headline: 'Production, directed.',
    sub: 'Documentary scripts, storyboards, and repeatable brand sheets.',
    surface: 'bg-stone',
  },
  'build-the-world': {
    headline: 'Worlds, architected.',
    sub: 'Cartographic atlases, factions, and deep campaign binders.',
    surface: 'bg-stone',
  },
  'ship-the-interface': {
    headline: 'Interfaces, engineered.',
    sub: 'Modular Figma systems, grids, and vector component kits.',
    surface: 'bg-surface',
  },
};

/**
 * Section 3 — Quiet Luxury Two-Up Discipline Lookbook Plates:
 * Tailored side-by-side editorial billboards alternating Pure White and Warm Silk Limestone.
 */
export function HomeCollectionsBento({ collections, products }: HomeCollectionsBentoProps) {
  const { t } = useLanguage();

  const ordered = useMemo(() => {
    const src = collections.length > 0 ? collections : SEED_COLLECTIONS;
    return orderCanonicalCollections(src).slice(0, 4);
  }, [collections]);

  const countsByCollection = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      if (!p.collection_id) continue;
      map.set(p.collection_id, (map.get(p.collection_id) ?? 0) + 1);
    }
    return map;
  }, [products]);

  return (
    <section aria-labelledby="home-collections-heading" className="kv-container flex flex-col gap-7 sm:gap-9">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <h2
          id="home-collections-heading"
          className="font-display font-semibold text-[30px] sm:text-[40px] lg:text-[46px] tracking-[-0.02em] leading-[1.06] text-ink"
        >
          {t('home.collectionsEyebrow')}.{' '}
          <span className="italic font-medium text-ink-2">{t('home.collectionsTitle')}</span>
        </h2>

        <Link
          to="/collections"
          viewTransition
          className="group inline-flex items-center gap-1 text-[14.5px] font-medium text-brand hover:text-brand-deep transition-colors shrink-0"
        >
          <span>{t('home.collectionsLink')}</span>
          <ChevronRight size={16} strokeWidth={1.9} className="kv-arrow-icon" aria-hidden="true" />
        </Link>
      </div>

      {/* Two-Up Tailored Quiet Luxury Lookbook Plates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {ordered.map((col, idx) => {
          const count = countsByCollection.get(col.id) ?? 0;
          const studioImg = getStudioImageForCollection(col.slug);
          const copy = BILLBOARD_COPY[col.slug] ?? {
            headline: col.name,
            sub: col.tagline ?? '',
            surface: 'bg-surface',
          };

          return (
            <TileIn key={col.slug} index={idx}>
              <div
                className={`group relative flex flex-col justify-between overflow-hidden rounded-[18px] sm:rounded-[20px] ${copy.surface} border border-line shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-float)] hover:border-line-strong transition-all duration-300 h-full`}
              >
                {/* Editorial Top Typography Lockup */}
                <div className="px-6 pt-8 pb-6 sm:px-10 sm:pt-10 sm:pb-7 flex flex-col items-center text-center gap-2.5">
                  <span className="font-mono text-[10.5px] font-medium uppercase tracking-[0.12em] text-brand">
                    {col.name}
                    {count > 0 ? ` · ${count} Editions` : ''}
                  </span>

                  <h3 className="font-display font-semibold text-[32px] sm:text-[40px] tracking-[-0.02em] leading-[1.04] text-ink">
                    {copy.headline}
                  </h3>

                  <p className="text-[14.5px] sm:text-[15px] text-ink-2 max-w-[34ch] leading-relaxed">
                    {copy.sub}
                  </p>

                  <div className="mt-3 flex items-center justify-center gap-4">
                    <Link
                      to={`/collections/${col.slug}`}
                      viewTransition
                      className="inline-flex items-center justify-center h-9 px-5 rounded-full bg-ink text-white hover:bg-brand text-[13px] font-medium transition-colors kv-press"
                    >
                      Explore
                    </Link>
                    <Link
                      to={`/shop?collection=${col.slug}`}
                      viewTransition
                      className="inline-flex items-center gap-0.5 text-[13.5px] font-medium text-brand hover:text-brand-deep transition-colors"
                    >
                      <span>Shop all</span>
                      <ChevronRight size={15} strokeWidth={1.9} className="kv-arrow-icon" aria-hidden="true" />
                    </Link>
                  </div>
                </div>

                {/* Edge-to-Edge Studio Photography */}
                {studioImg && (
                  <Link
                    to={`/collections/${col.slug}`}
                    viewTransition
                    tabIndex={-1}
                    aria-hidden="true"
                    className="block overflow-hidden aspect-[16/10] w-full bg-stone border-t border-line/60"
                  >
                    <img
                      src={studioImg}
                      alt={col.name}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    />
                  </Link>
                )}
              </div>
            </TileIn>
          );
        })}
      </div>
    </section>
  );
}
