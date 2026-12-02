import { afterEach, describe, expect, it } from 'vitest';
import {
  clearRecentSearches,
  filterSearchActions,
  filterSearchPages,
  fuzzyScore,
  highlightMatchSegments,
  pushRecentSearch,
  readRecentSearches,
  SEARCH_SUGGESTIONS,
  searchLocalCollections,
  searchLocalTools,
} from './searchHelpers';

describe('searchHelpers', () => {
  afterEach(() => {
    // Clean up any simulated browser window between tests
    if ('window' in globalThis) {
      delete (globalThis as { window?: unknown }).window;
    }
  });

  it('scores exact, prefix, substring, and fuzzy subsequence matches in descending order', () => {
    const exact = fuzzyScore('Runway', 'Runway');
    const prefix = fuzzyScore('Run', 'Runway');
    const substring = fuzzyScore('way', 'Runway');
    const fuzzy = fuzzyScore('rnwy', 'Runway');
    const miss = fuzzyScore('zzz', 'Runway');

    expect(exact).toBeGreaterThan(prefix);
    expect(prefix).toBeGreaterThan(substring);
    expect(substring).toBeGreaterThan(fuzzy);
    expect(fuzzy).toBeGreaterThan(0);
    expect(miss).toBe(0);
  });

  it('finds precision tools via fuzzy query and returns top results when empty', () => {
    const defaultTools = searchLocalTools('', 4);
    expect(defaultTools).toHaveLength(4);

    const byName = searchLocalTools('prompt');
    expect(byName[0]?.slug).toBe('prompt-vault');

    const byTag = searchLocalTools('drop table');
    expect(byTag[0]?.slug).toBe('loot-odds');

    const byFuzzy = searchLocalTools('invfnd');
    expect(byFuzzy.some((t) => t.slug === 'invoice-foundry')).toBe(true);
  });

  it('filters collections, pages, and actions cleanly', () => {
    expect(searchLocalCollections('money').map((c) => c.slug)).toContain('money');
    expect(searchLocalCollections('').length).toBe(3);

    expect(filterSearchPages('pass').some((p) => p.to === '/pass')).toBe(true);
    expect(filterSearchPages('zzzzzz')).toEqual([]);
    expect(filterSearchActions('bag').some((a) => a.action === 'open-bag')).toBe(true);
  });

  it('provides exactly 4 real tool suggestions', () => {
    expect(SEARCH_SUGGESTIONS).toHaveLength(4);
    expect(SEARCH_SUGGESTIONS).toEqual([
      'Runway',
      'Prompt Vault',
      'Loot Odds',
      'Invoice Foundry',
    ]);
  });

  it('highlights matching tokens case-insensitively', () => {
    const segments = highlightMatchSegments('Prompt Vault', 'vault');
    expect(segments.some((s) => s.match && s.text.toLowerCase() === 'vault')).toBe(true);
    expect(segments.map((s) => s.text).join('')).toBe('Prompt Vault');
  });

  it('persists and clears recent searches when localStorage is available', () => {
    const store = new Map<string, string>();
    (globalThis as unknown as { window: { localStorage: Storage } }).window = {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => {
          store.set(key, value);
        },
        removeItem: (key: string) => {
          store.delete(key);
        },
        clear: () => store.clear(),
        key: (i: number) => Array.from(store.keys())[i] ?? null,
        get length() {
          return store.size;
        },
      },
    };

    clearRecentSearches();
    const afterFirst = pushRecentSearch('Runway');
    expect(afterFirst[0]).toBe('Runway');

    const afterSecond = pushRecentSearch('Loot Odds');
    expect(afterSecond[0]).toBe('Loot Odds');
    expect(readRecentSearches()).toEqual(['Loot Odds', 'Runway']);

    clearRecentSearches();
    expect(readRecentSearches()).toEqual([]);
  });
});
