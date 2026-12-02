import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  getToolsForCollection,
  PRECISION_COLLECTIONS,
  type PrecisionCollectionSlug,
} from '../../lib/catalog/toolsSpec';
import { formatUsd } from '../../lib/data/format';
import { useReducedMotion } from '../../lib/motion';
import { AppIcon, ChevronLink, ProductColourScope, StatusChip } from '../primitives';

export interface CollectionNavMenuProps {
  collectionSlug: PrecisionCollectionSlug | null;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

/**
 * 320px r-20 hover-intent menu for Money, Play, and AI header triggers.
 * Shows each tool with AppIcon (32px), name, and one-line headline.
 */
export function CollectionNavMenu({
  collectionSlug,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: CollectionNavMenuProps) {
  const reduced = useReducedMotion();
  const spec = collectionSlug
    ? PRECISION_COLLECTIONS.find((c) => c.slug === collectionSlug) ?? null
    : null;
  const tools = collectionSlug ? getToolsForCollection(collectionSlug) : [];

  return (
    <AnimatePresence>
      {spec && (
        <motion.div
          key={spec.slug}
          role="menu"
          aria-label={`${spec.name} tools`}
          onMouseEnter={onMouseEnter}
          onMouseLeave={onMouseLeave}
          initial={reduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
          transition={reduced ? { duration: 0.01 } : { duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="absolute left-0 top-full pt-2.5 z-[var(--z-dialog)]"
        >
          <div className="w-[320px] rounded-[20px] bg-surface border border-hairline shadow-[var(--shadow-pop)] p-2 overflow-hidden">
            <div className="px-3 pt-2 pb-1.5 flex items-center justify-between">
              <span className="type-label text-ink-2">{spec.name}</span>
              <span className="font-mono text-[11px] tabular-nums text-ink-2">
                {tools.length} tools
              </span>
            </div>

            <ul className="flex flex-col gap-0.5">
              {tools.map((tool) => (
                <li key={tool.slug} role="none">
                  <ProductColourScope product={tool.slug}>
                    <Link
                      role="menuitem"
                      to={`/products/${tool.fallbackSlug}`}
                      viewTransition
                      onClick={onClose}
                      className="group flex items-start gap-3 px-2.5 py-2 rounded-[14px] hover:bg-canvas focus-visible:bg-canvas transition-colors"
                    >
                      <AppIcon slug={tool.slug} size={32} className="mt-0.5" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[13.5px] font-semibold text-ink truncate">
                            {tool.name}
                          </span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {tool.status && (
                              <StatusChip tone={tool.status === 'New' ? 'new' : 'soon'}>
                                {tool.status}
                              </StatusChip>
                            )}
                            <span className="font-mono text-[11.5px] tabular-nums text-ink-2">
                              {formatUsd(tool.priceCents)}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-ink-2 line-clamp-1 mt-0.5">{tool.headline}</p>
                      </div>
                    </Link>
                  </ProductColourScope>
                </li>
              ))}
            </ul>

            <div className="mt-1.5 pt-2 pb-1 px-3 border-t border-hairline flex items-center justify-between">
              <span className="text-xs text-ink-2">
                {spec.bundleName} ·{' '}
                <span className="font-mono tabular-nums text-ink">
                  {formatUsd(spec.bundlePriceCents)}
                </span>
              </span>
              <ChevronLink to={`/collections/${spec.slug}`} size="sm" onClick={onClose}>
                View all
              </ChevronLink>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
