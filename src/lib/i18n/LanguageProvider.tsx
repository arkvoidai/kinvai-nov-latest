import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type LanguageCode = 'en' | 'de' | 'hi' | 'fr' | 'es' | 'ja';

export interface LanguageOption {
  code: LanguageCode;
  shortLabel: string;
  nativeName: string;
  englishName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', shortLabel: 'EN', nativeName: 'English', englishName: 'English' },
  { code: 'de', shortLabel: 'DE', nativeName: 'Deutsch', englishName: 'German' },
  { code: 'hi', shortLabel: 'हि', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'fr', shortLabel: 'FR', nativeName: 'Français', englishName: 'French' },
  { code: 'es', shortLabel: 'ES', nativeName: 'Español', englishName: 'Spanish' },
  { code: 'ja', shortLabel: '日', nativeName: '日本語', englishName: 'Japanese' },
];

const STORAGE_KEY = 'kinvai_language_v1';

/**
 * Kinvai Precision English dictionary.
 * Additional locales fall back cleanly to English until Prompt 5 localization.
 */
const EN_DICTIONARY: Record<string, string> = {
  'nav.tools': 'Tools',
  'nav.store': 'Tools',
  'nav.collections': 'Collections',
  'nav.money': 'Money',
  'nav.play': 'Play',
  'nav.ai': 'AI',
  'nav.pass': 'Pass',
  'nav.howItWorks': 'How it works',
  'nav.saved': 'Saved',
  'nav.bag': 'Bag',
  'nav.search': 'Search',
  'nav.signIn': 'Sign in',
  'nav.account': 'Account',
  'nav.language': 'Language',

  'hero.eyebrow': 'Kinvai · Arkvoid Inc.',
  'hero.titleLine1': 'Software you own.',
  'hero.titleLine2': 'Built to run locally.',
  'hero.subtitle':
    'Twelve focused tools for money, play, and AI. Pay once in USD, download immediately, and keep every file for life.',
  'hero.ctaPrimary': 'Browse tools',
  'hero.ctaSecondary': 'How it works',
  'hero.metric1Label': 'Private tools',
  'hero.metric2Label': 'Collections',
  'hero.metric3Label': 'Pay once',
  'hero.featuredTag': 'Featured',

  'home.latestEyebrow': 'Selected tools',
  'home.latestTitle': 'Ready for work today.',
  'home.latestSubtitle': 'Three focused tools with clear USD pricing and instant download.',
  'home.latestLink': 'Browse all tools',
  'home.collectionsEyebrow': 'Collections',
  'home.collectionsTitle': 'Sorted by job, not hype.',
  'home.collectionsSubtitle': 'Money, Play, and AI tools designed for everyday clarity.',
  'home.collectionsLink': 'View collections',
  'home.libraryEyebrow': 'Catalogue',
  'home.libraryTitle': 'Every tool in one place.',
  'home.librarySubtitle': 'Filter by collection, inspect formats, and add straight to your bag.',
  'home.libraryAll': 'All tools',
  'home.libraryViewAll': 'Browse all {count} tools',
  'home.standardEyebrow': 'How Kinvai works',
  'home.standardTitle': 'Buy once.',
  'home.standardTitleAccent': 'Keep it forever.',
  'home.standardSubtitle':
    'Built by Arkvoid Inc. with clear USD prices, local files, and private signed downloads.',
  'home.standardCtaPrimary': 'Browse tools',
  'home.standardCtaSecondary': 'Read licence',

  'card.addToBag': 'Add to bag',
  'card.inBag': 'In bag',
  'card.inLibrary': 'In library',
  'card.details': 'Learn more',

  'search.placeholder': 'Search tools, collections, or pages',
  'search.kicker': 'Search',
  'search.titleDefault': 'Find a tool.',
  'search.titleResults': 'Results for “{query}”',
  'search.subtitle': 'Search tools by name, collection, tag, or format.',
  'search.tryLabel': 'Suggested',
  'search.recentLabel': 'Recent',
  'search.clear': 'Clear',
  'search.browseEditions': 'Collections',
  'search.viewAll': 'View all results',
  'search.viewAllFor': 'View all matches for “{query}”',
  'search.noMatchesTitle': 'No matches found.',
  'search.noMatchesDesc': 'Try a shorter keyword or browse Money, Play, and AI.',
  'search.exploreCatalog': 'Browse tools',
  'search.clearSearch': 'Reset search',

  'shop.title': 'Tools.',
  'shop.titleAccent': 'Pay once. Run locally.',
  'shop.subtitle': 'Private software tools for money, play, and AI. Priced in USD with instant download.',

  'footer.tagline': 'Software you own.',
  'footer.releaseNotes': 'Release notes',
  'footer.releaseHeading': 'Hear when new tools ship.',
  'footer.releaseSub': 'New releases and updates only. Unsubscribe anytime.',
  'footer.commerceNote': 'USD pricing · Verified checkout via Razorpay and PayPal · Instant private downloads.',
};

const DICTIONARIES: Partial<Record<LanguageCode, Record<string, string>>> = {
  en: EN_DICTIONARY,
};

interface LanguageContextValue {
  lang: LanguageCode;
  setLang: (next: LanguageCode) => void;
  currentLanguage: LanguageOption;
  languages: LanguageOption[];
  t: (key: string, vars?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: 'en',
  setLang: () => {},
  currentLanguage: SUPPORTED_LANGUAGES[0],
  languages: SUPPORTED_LANGUAGES,
  t: (key) => EN_DICTIONARY[key] ?? key,
});

function readInitialLanguage(): LanguageCode {
  if (typeof window === 'undefined') return 'en';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY) as LanguageCode | null;
    if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>(readInitialLanguage);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const setLang = useCallback((next: LanguageCode) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  }, []);

  const currentLanguage = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === lang) ?? SUPPORTED_LANGUAGES[0],
    [lang]
  );

  const t = useCallback(
    (key: string, vars?: Record<string, string | number>) => {
      let raw = DICTIONARIES[lang]?.[key] ?? EN_DICTIONARY[key] ?? key;
      if (vars) {
        for (const [k, v] of Object.entries(vars)) {
          raw = raw.replace(new RegExp(`\\{${k}\\}`, 'g'), String(v));
        }
      }
      return raw;
    },
    [lang]
  );

  const value = useMemo(
    () => ({ lang, setLang, currentLanguage, languages: SUPPORTED_LANGUAGES, t }),
    [lang, setLang, currentLanguage, t]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
