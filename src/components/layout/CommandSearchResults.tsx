import {
  ArrowRight,
  Clock,
  Command,
  FileText,
  FolderOpen,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { formatUsd } from '../../lib/data/format';
import { highlightMatchSegments, SEARCH_SUGGESTIONS } from '../../lib/search/searchHelpers';
import { AppIcon } from '../primitives';

export interface PaletteOption {
  id: string;
  group: 'Tools' | 'Collections' | 'Pages' | 'Actions';
  title: string;
  subtitle: string;
  priceCents?: number;
  iconSlug?: string;
  onSelect: () => void;
}

const GROUPS: Array<PaletteOption['group']> = ['Tools', 'Collections', 'Pages', 'Actions'];

function HighlightedText({ text, query }: { text: string; query: string }) {
  const segments = highlightMatchSegments(text, query);
  return (
    <>
      {segments.map((seg, i) =>
        seg.match ? (
          <mark key={i} className="bg-accent-soft text-ink rounded-[3px] px-0.5 font-medium">
            {seg.text}
          </mark>
        ) : (
          <span key={i}>{seg.text}</span>
        )
      )}
    </>
  );
}

export interface CommandSearchResultsProps {
  query: string;
  recent: string[];
  options: PaletteOption[];
  activeIndex: number;
  onSelectQuery: (term: string) => void;
  onClearRecent: () => void;
  onHoverIndex: (index: number) => void;
}

export function CommandSearchResults({
  query,
  recent,
  options,
  activeIndex,
  onSelectQuery,
  onClearRecent,
  onHoverIndex,
}: CommandSearchResultsProps) {
  return (
    <div className="flex-1 overflow-y-auto p-3 space-y-4">
      {!query.trim() && (
        <div className="space-y-3 px-1">
          {recent.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="type-label text-ink-2">Recent</span>
                <button
                  type="button"
                  onClick={onClearRecent}
                  className="text-xs text-ink-2 hover:text-ink cursor-pointer"
                >
                  Clear
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {recent.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => onSelectQuery(term)}
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-canvas border border-hairline text-xs font-medium text-ink hover:bg-sunken transition-colors cursor-pointer"
                  >
                    <Clock size={12} strokeWidth={1.8} className="text-ink-2" aria-hidden="true" />
                    <span>{term}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <span className="type-label text-ink-2">Suggested</span>
            <div className="flex flex-wrap gap-1.5">
              {SEARCH_SUGGESTIONS.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => onSelectQuery(term)}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-surface border border-hairline text-xs font-medium text-ink hover:bg-canvas hover:border-hairline-strong transition-colors cursor-pointer"
                >
                  <Sparkles size={12} strokeWidth={1.8} className="text-accent-deep" aria-hidden="true" />
                  <span>{term}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {options.length === 0 ? (
        <div className="py-12 text-center space-y-2">
          <p className="text-sm font-medium text-ink">No matches for “{query}”.</p>
          <p className="text-xs text-ink-2">
            Try Runway, Prompt Vault, Loot Odds, or Invoice Foundry.
          </p>
        </div>
      ) : (
        GROUPS.map((groupName) => {
          const groupItems = options
            .map((opt, idx) => ({ opt, idx }))
            .filter((entry) => entry.opt.group === groupName);
          if (groupItems.length === 0) return null;

          return (
            <div key={groupName} className="space-y-1">
              <p className="px-2.5 type-label text-ink-2">{groupName}</p>
              <ul role="listbox" aria-label={groupName} className="space-y-0.5">
                {groupItems.map(({ opt, idx }) => {
                  const selected = idx === activeIndex;
                  return (
                    <li key={opt.id} role="option" aria-selected={selected}>
                      <button
                        type="button"
                        onMouseEnter={() => onHoverIndex(idx)}
                        onClick={opt.onSelect}
                        className={`w-full flex items-center gap-3 px-2.5 py-2.5 rounded-[14px] text-left transition-colors cursor-pointer ${
                          selected ? 'bg-canvas text-ink' : 'hover:bg-canvas/70 text-ink'
                        }`}
                      >
                        {opt.group === 'Tools' ? (
                          <AppIcon slug={opt.iconSlug} size={36} />
                        ) : (
                          <span className="w-9 h-9 rounded-[10px] bg-sunken text-ink-2 inline-flex items-center justify-center shrink-0">
                            {opt.group === 'Collections' ? (
                              <FolderOpen size={16} strokeWidth={1.8} aria-hidden="true" />
                            ) : opt.group === 'Actions' ? (
                              opt.id.includes('bag') ? (
                                <ShoppingBag size={16} strokeWidth={1.8} aria-hidden="true" />
                              ) : (
                                <Command size={16} strokeWidth={1.8} aria-hidden="true" />
                              )
                            ) : (
                              <FileText size={16} strokeWidth={1.8} aria-hidden="true" />
                            )}
                          </span>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="text-[14px] font-medium text-ink truncate">
                            <HighlightedText text={opt.title} query={query} />
                          </p>
                          <p className="text-xs text-ink-2 truncate">
                            <HighlightedText text={opt.subtitle} query={query} />
                          </p>
                        </div>

                        {typeof opt.priceCents === 'number' ? (
                          <span className="font-mono text-xs font-medium tabular-nums text-ink shrink-0">
                            {formatUsd(opt.priceCents)}
                          </span>
                        ) : (
                          <ArrowRight
                            size={14}
                            strokeWidth={1.8}
                            className={`shrink-0 transition-opacity ${
                              selected ? 'opacity-100 text-ink' : 'opacity-40 text-ink-2'
                            }`}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })
      )}
    </div>
  );
}
