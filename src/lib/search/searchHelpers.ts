import {
  EMPTY_SEARCH_SUGGESTIONS,
  PRECISION_COLLECTIONS,
  PRECISION_TOOLS,
  type PrecisionToolSpec,
} from '../catalog/toolsSpec';

export interface SearchPageEntry {
  id: string;
  title: string;
  description: string;
  to: string;
  keywords: string[];
}

export interface SearchActionEntry {
  id: string;
  title: string;
  description: string;
  action: 'open-bag' | 'open-saved' | 'open-account' | 'open-pass' | 'open-design';
  keywords: string[];
}

export const SEARCH_PAGES: SearchPageEntry[] = [
  {
    id: 'page-tools',
    title: 'All tools',
    description: 'Browse every private Kinvai tool',
    to: '/shop',
    keywords: ['tools', 'shop', 'catalogue', 'products', 'browse', 'all'],
  },
  {
    id: 'page-collections',
    title: 'Collections',
    description: 'Money, Play, and AI tool collections',
    to: '/collections',
    keywords: ['collections', 'money', 'play', 'ai', 'bundles'],
  },
  {
    id: 'page-pass',
    title: 'Kinvai Pass',
    description: 'Every tool for $39 per year',
    to: '/pass',
    keywords: ['pass', 'annual', 'all access', '39', 'bundle'],
  },
  {
    id: 'page-how-it-works',
    title: 'How it works',
    description: 'Pay once, run locally, keep for life',
    to: '/how-it-works',
    keywords: ['how', 'delivery', 'download', 'payments', 'razorpay', 'paypal'],
  },
  {
    id: 'page-saved',
    title: 'Saved',
    description: 'Your saved tools shortlist',
    to: '/saved',
    keywords: ['saved', 'wishlist', 'bookmark', 'heart'],
  },
  {
    id: 'page-account',
    title: 'Account & library',
    description: 'Purchased downloads, orders, and profile',
    to: '/account',
    keywords: ['account', 'library', 'orders', 'downloads', 'sign in'],
  },
  {
    id: 'page-support',
    title: 'Support',
    description: 'Help with orders, files, and heyarkvoid@gmail.com',
    to: '/support',
    keywords: ['support', 'help', 'contact', 'email', 'refund'],
  },
  {
    id: 'page-licence',
    title: 'Licence',
    description: '1 licence. Yours for life.',
    to: '/licence',
    keywords: ['licence', 'license', 'commercial', 'rights'],
  },
  {
    id: 'page-about',
    title: 'About Kinvai',
    description: 'Private software tools by Arkvoid Inc.',
    to: '/about',
    keywords: ['about', 'arkvoid', 'founder', 'manish'],
  },
];

export const SEARCH_ACTIONS: SearchActionEntry[] = [
  {
    id: 'action-open-bag',
    title: 'Open bag',
    description: 'Review selected tools and checkout',
    action: 'open-bag',
    keywords: ['bag', 'cart', 'checkout', 'buy'],
  },
  {
    id: 'action-open-pass',
    title: 'Compare Kinvai Pass',
    description: 'All twelve tools for $39 per year',
    action: 'open-pass',
    keywords: ['pass', 'save', 'annual', 'bundle'],
  },
  {
    id: 'action-open-saved',
    title: 'View saved tools',
    description: 'Jump to your saved list',
    action: 'open-saved',
    keywords: ['saved', 'wishlist', 'favorites'],
  },
  {
    id: 'action-open-account',
    title: 'Open library',
    description: 'Download purchased tools',
    action: 'open-account',
    keywords: ['library', 'downloads', 'account', 'orders'],
  },
];

export const SEARCH_SUGGESTIONS: string[] = [...EMPTY_SEARCH_SUGGESTIONS];

export const RECENT_SEARCHES_KEY = 'kinvai.recent_searches.v1';
const MAX_RECENT_SEARCHES = 5;

export interface HighlightSegment {
  text: string;
  match: boolean;
}

/**
 * Lightweight fuzzy subsequence & token matcher.
 * Returns a positive score on match (higher is better), or 0 when unmatched.
 */
export function fuzzyScore(query: string, target: string): number {
  const q = query.trim().toLowerCase();
  const t = target.toLowerCase();
  if (!q || !t) return 0;

  if (t === q) return 120;
  if (t.startsWith(q)) return 95;
  const idx = t.indexOf(q);
  if (idx !== -1) return Math.max(55, 85 - idx);

  // Multi-word token match
  const tokens = q.split(/\s+/).filter(Boolean);
  if (tokens.length > 1 && tokens.every((tok) => t.includes(tok))) {
    return 70;
  }

  // Fuzzy ordered character subsequence match (e.g. "pvlt" -> "prompt vault")
  let qi = 0;
  let consecutive = 0;
  let bonus = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      qi++;
      consecutive++;
      bonus += consecutive * 2;
    } else {
      consecutive = 0;
    }
  }
  if (qi === q.length) {
    return Math.min(50, 15 + bonus);
  }
  return 0;
}

export function searchLocalTools(query: string, limit = 6): PrecisionToolSpec[] {
  const q = query.trim();
  if (!q) return PRECISION_TOOLS.slice(0, limit);

  return PRECISION_TOOLS.map((tool) => {
    const nameScore = fuzzyScore(q, tool.name) * 2;
    const headlineScore = fuzzyScore(q, tool.headline);
    const tagScore = Math.max(0, ...tool.tags.map((tag) => fuzzyScore(q, tag) * 1.4));
    const colScore = fuzzyScore(q, tool.collection) * 1.1;
    const score = Math.max(nameScore, headlineScore, tagScore, colScore);
    return { tool, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.tool);
}

export function searchLocalCollections(query: string) {
  const q = query.trim();
  if (!q) return PRECISION_COLLECTIONS;
  return PRECISION_COLLECTIONS.filter((col) => {
    const hay = `${col.name} ${col.headline} ${col.description}`;
    return fuzzyScore(q, hay) > 0;
  });
}

export function filterSearchPages(query: string): SearchPageEntry[] {
  const q = query.trim();
  if (!q) return SEARCH_PAGES.slice(0, 4);
  return SEARCH_PAGES.map((page) => {
    const hay = `${page.title} ${page.description} ${page.keywords.join(' ')}`;
    return { page, score: fuzzyScore(q, hay) };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((entry) => entry.page);
}

export function filterSearchActions(query: string): SearchActionEntry[] {
  const q = query.trim();
  if (!q) return SEARCH_ACTIONS.slice(0, 3);
  return SEARCH_ACTIONS.map((action) => {
    const hay = `${action.title} ${action.description} ${action.keywords.join(' ')}`;
    return { action, score: fuzzyScore(q, hay) };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((entry) => entry.action);
}

export function highlightMatchSegments(text: string, query: string): HighlightSegment[] {
  const cleanQuery = query.trim();
  if (!cleanQuery || !text) {
    return [{ text, match: false }];
  }

  const tokens = cleanQuery
    .split(/\s+/)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
    .filter((t) => t.length >= 2);

  if (tokens.length === 0) {
    const escaped = cleanQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    return text
      .split(regex)
      .filter(Boolean)
      .map((part) => ({
        text: part,
        match: part.toLowerCase() === cleanQuery.toLowerCase(),
      }));
  }

  const regex = new RegExp(`(${tokens.join('|')})`, 'gi');
  const lowerTokens = new Set(cleanQuery.toLowerCase().split(/\s+/).filter((t) => t.length >= 2));

  return text
    .split(regex)
    .filter(Boolean)
    .map((part) => ({
      text: part,
      match: lowerTokens.has(part.toLowerCase()),
    }));
}

export function readRecentSearches(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(RECENT_SEARCHES_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

export function pushRecentSearch(query: string): string[] {
  const clean = query.trim();
  const current = readRecentSearches();
  if (!clean) return current;
  const next = [
    clean,
    ...current.filter((item) => item.toLowerCase() !== clean.toLowerCase()),
  ].slice(0, MAX_RECENT_SEARCHES);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  return next;
}

export function clearRecentSearches(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(RECENT_SEARCHES_KEY);
  } catch {
    // Ignore
  }
}
