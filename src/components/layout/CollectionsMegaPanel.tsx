import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { useCart } from '../../lib/cart/CartProvider';
import { SEED_COLLECTIONS } from '../../lib/data/seed';
import type { Collection } from '../../lib/data/types';
import { getStudioImageForCollection } from '../../lib/media/studioAssets';
import { KINVAI_EASE, useReducedMotion } from '../../lib/motion';

export interface CollectionsMegaPanelProps {
  open: boolean;
  onClose: (restoreFocus?: boolean) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  panelId: string;
}

export function CollectionsMegaPanel({
  open,
  onClose,
  onMouseEnter,
  onMouseLeave,
  panelId,
}: CollectionsMegaPanelProps) {
  const { collections, catalogueProducts, catalogueLoaded } = useCart();
  const reduced = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);

  const displayCollections = useMemo<Collection[]>(() => {
    const source = collections.length > 0 ? collections : SEED_COLLECTIONS;
    return source.slice(0, 4);
  }, [collections]);

  const countsByCollection = useMemo(() => {
    const map = new Map<string, number>();
    for (const prod of catalogueProducts) {
      if (!prod.collection_id) continue;
      map.set(prod.collection_id, (map.get(prod.collection_id) ?? 0) + 1);
    }
    return map;
  }, [catalogueProducts]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose(true);
      }
    };
    const handlePointerDown = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        const trigger = document.getElementById('kv-collections-trigger');
        if (trigger && trigger.contains(e.target as Node)) return;
        onClose(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={panelRef}
          id={panelId}
          role="region"
          aria-label="Browse collections"
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
          animate={reduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
          transition={
            reduced ? { duration: 0.01 } : { duration: 0.2, ease: KINVAI_EASE }
          }
          className="hidden lg:block absolute left-0 right-0 top-full z-[var(--z-header)] border-b border-line bg-surface/96 backdrop-blur-2xl shadow-[var(--shadow-float)]"
        >
          <div className="kv-container py-6">
            <div className="flex items-center justify-between gap-4 pb-5">
              <div>
                <span className="type-label text-ink-3">Collections</span>
                <p className="text-sm text-ink-2 mt-0.5">
                  Four disciplines of downloadable digital architecture.
                </p>
              </div>
              <Link
                to="/collections"
                viewTransition
                onClick={() => onClose(false)}
                className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:text-brand-deep transition-colors"
              >
                <span>View all collections</span>
                <ChevronRight size={15} strokeWidth={2} aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-4 gap-4">
              {displayCollections.map((col) => {
                const count = countsByCollection.get(col.id) ?? 0;
                const studioImg = getStudioImageForCollection(col.slug);
                const countLabel =
                  count > 0
                    ? `${count} ${count === 1 ? 'system' : 'systems'}`
                    : catalogueLoaded
                      ? 'Explore'
                      : 'Loading…';

                return (
                  <Link
                    key={col.slug}
                    to={`/collections/${col.slug}`}
                    viewTransition
                    onClick={() => onClose(false)}
                    className="group flex flex-col gap-3 rounded-[18px] p-3 bg-page border border-line hover:border-line-strong transition-all kv-press"
                  >
                    {studioImg && (
                      <div className="aspect-[16/10] w-full overflow-hidden rounded-[12px] bg-stone">
                        <img
                          src={studioImg}
                          alt={col.name}
                          className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                        />
                      </div>
                    )}
                    <div className="px-1 pb-1 flex flex-col gap-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[15px] font-display font-semibold text-ink group-hover:text-brand transition-colors">
                          {col.name}
                        </h3>
                        <span className="text-[11px] font-mono text-ink-3 tabular-nums">
                          {countLabel}
                        </span>
                      </div>
                      {col.tagline && (
                        <p className="text-xs text-ink-2 line-clamp-2 leading-relaxed">
                          {col.tagline}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
