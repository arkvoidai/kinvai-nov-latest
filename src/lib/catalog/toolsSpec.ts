export type PrecisionCollectionSlug = 'money' | 'play' | 'ai';

export type ToolGlyphName =
  | 'TrendingUp'
  | 'Scissors'
  | 'KeyRound'
  | 'Gauge'
  | 'Dice5'
  | 'Hammer'
  | 'PieChart'
  | 'Calculator'
  | 'FileSpreadsheet'
  | 'Landmark'
  | 'Workflow'
  | 'BookOpen';

export interface PrecisionCollectionSpec {
  slug: PrecisionCollectionSlug;
  name: string;
  headline: string;
  description: string;
  bundleName: string;
  bundlePriceCents: number;
  legacyCollectionSlug: string;
}

export interface PrecisionToolSpec {
  id: string;
  slug: string;
  sku: string;
  name: string;
  headline: string;
  sub: string;
  collection: PrecisionCollectionSlug;
  priceCents: number;
  color: string;
  softColor: string;
  inkColor: string;
  glyph: ToolGlyphName;
  status?: 'New' | 'Soon';
  tags: string[];
  /** Fallback link target when live Supabase product slug is not yet published */
  fallbackSlug: string;
}

export const KINVAI_PASS_SPEC = {
  id: 'kinvai-pass',
  slug: 'pass',
  name: 'Kinvai Pass',
  priceCents: 3900,
  billingLabel: 'per year',
  headline: 'Every tool. One licence.',
  sub: 'Access all twelve private tools and every release shipped during your year.',
} as const;

export const PRECISION_COLLECTIONS: PrecisionCollectionSpec[] = [
  {
    slug: 'money',
    name: 'Money',
    headline: 'Clear numbers, zero subscriptions.',
    description: 'Runway, recurring audits, equity splits, rates, invoices, and net worth in private local files.',
    bundleName: 'Money Bundle',
    bundlePriceCents: 3400,
    legacyCollectionSlug: 'run-the-shop',
  },
  {
    slug: 'play',
    name: 'Play',
    headline: 'Math for systems and worlds.',
    description: 'Drop-rate odds, idle economy curves, and rulebooks built for game designers and writers.',
    bundleName: 'Play Bundle',
    bundlePriceCents: 2900,
    legacyCollectionSlug: 'build-the-world',
  },
  {
    slug: 'ai',
    name: 'AI',
    headline: 'Prompts, budgets, and agent flows.',
    description: 'Organize prompts, meter context cost, and map multi-step agent systems locally.',
    bundleName: 'AI Bundle',
    bundlePriceCents: 2900,
    legacyCollectionSlug: 'ship-the-interface',
  },
];

export const PRECISION_TOOLS: PrecisionToolSpec[] = [
  {
    id: 'tool-runway',
    slug: 'runway',
    sku: 'KV-MON-001',
    name: 'Runway',
    headline: 'Model 24 months of cash in five minutes.',
    sub: 'Compare hiring, burn, and revenue scenarios offline without linking a bank account.',
    collection: 'money',
    priceCents: 1400,
    color: '#0D7A5F',
    softColor: '#E8F4EF',
    inkColor: '#0D7A5F',
    glyph: 'TrendingUp',
    status: 'New',
    tags: ['cash', 'burn', 'forecast', 'finance', 'startup'],
    fallbackSlug: 'pricing-margin-and-profit-calculator',
  },
  {
    id: 'tool-subscription-autopsy',
    slug: 'subscription-autopsy',
    sku: 'KV-MON-002',
    name: 'Subscription Autopsy',
    headline: 'Find every quiet charge before renewal.',
    sub: 'Import statements locally, rank recurring spend by use, and cut dead weight.',
    collection: 'money',
    priceCents: 900,
    color: '#C73E1D',
    softColor: '#FBECE7',
    inkColor: '#C13C1C',
    glyph: 'Scissors',
    tags: ['budget', 'audit', 'subscriptions', 'csv', 'savings'],
    fallbackSlug: 'seller-operations-command-center',
  },
  {
    id: 'tool-founder-split',
    slug: 'founder-split',
    sku: 'KV-MON-003',
    name: 'Founder Split',
    headline: 'Test cap tables and vesting cleanly.',
    sub: 'Model co-founder equity, cliffs, and dilution across early rounds in one view.',
    collection: 'money',
    priceCents: 1600,
    color: '#1D4ED8',
    softColor: '#E9EFFB',
    inkColor: '#1D4ED8',
    glyph: 'PieChart',
    tags: ['equity', 'cap table', 'vesting', 'founders'],
    fallbackSlug: 'marketplace-launch-system',
  },
  {
    id: 'tool-freelance-rate-lab',
    slug: 'freelance-rate-lab',
    sku: 'KV-MON-004',
    name: 'Freelance Rate Lab',
    headline: 'Price hours and retainers without guessing.',
    sub: 'Factor taxes, non-billable days, and savings goals into a clear day rate.',
    collection: 'money',
    priceCents: 1200,
    color: '#0F766E',
    softColor: '#E7F4F2',
    inkColor: '#0F766E',
    glyph: 'Calculator',
    tags: ['pricing', 'freelance', 'retainer', 'margin'],
    fallbackSlug: 'product-research-intelligence-workbook',
  },
  {
    id: 'tool-invoice-foundry',
    slug: 'invoice-foundry',
    sku: 'KV-MON-005',
    name: 'Invoice Foundry',
    headline: 'Issue clean PDF invoices from local data.',
    sub: 'Track paid dates, client records, and tax totals without monthly billing software.',
    collection: 'money',
    priceCents: 1200,
    color: '#334155',
    softColor: '#EEF1F5',
    inkColor: '#334155',
    glyph: 'FileSpreadsheet',
    tags: ['invoices', 'pdf', 'clients', 'billing'],
    fallbackSlug: 'inventory-and-sku-control-system',
  },
  {
    id: 'tool-net-worth-atlas',
    slug: 'net-worth-atlas',
    sku: 'KV-MON-006',
    name: 'Net Worth Atlas',
    headline: 'See every account in one private ledger.',
    sub: 'Log cash, equities, debt, and multi-currency balances with zero third-party sync.',
    collection: 'money',
    priceCents: 1600,
    color: '#15803D',
    softColor: '#E8F4EC',
    inkColor: '#157F3C',
    glyph: 'Landmark',
    tags: ['net worth', 'portfolio', 'ledger', 'private'],
    fallbackSlug: 'product-listing-conversion-kit',
  },
  {
    id: 'tool-loot-odds',
    slug: 'loot-odds',
    sku: 'KV-PLY-001',
    name: 'Loot Odds',
    headline: 'Simulate drop tables across 100,000 rolls.',
    sub: 'Balance rarity tiers, pity counters, and crafting yields before shipping.',
    collection: 'play',
    priceCents: 1200,
    color: '#B45309',
    softColor: '#FBF2E3',
    inkColor: '#B45309',
    glyph: 'Dice5',
    status: 'New',
    tags: ['rng', 'drop table', 'rpg', 'probability', 'game design'],
    fallbackSlug: 'rpg-campaign-design-toolkit',
  },
  {
    id: 'tool-idle-forge',
    slug: 'idle-forge',
    sku: 'KV-PLY-002',
    name: 'Idle Forge',
    headline: 'Tune exponential curves without spreadsheet drift.',
    sub: 'Inspect prestige loops, cost ratios, and wall points for incremental games.',
    collection: 'play',
    priceCents: 1400,
    color: '#7C3AED',
    softColor: '#F2ECFC',
    inkColor: '#7C3AED',
    glyph: 'Hammer',
    tags: ['incremental', 'economy', 'balance', 'curves'],
    fallbackSlug: 'cultivation-universe-builder',
  },
  {
    id: 'tool-realm-rules',
    slug: 'realm-rules',
    sku: 'KV-PLY-003',
    name: 'Realm Rules',
    headline: 'Keep factions, timelines, and lore consistent.',
    sub: 'Structured reference tables for tabletop campaigns and long-form fiction.',
    collection: 'play',
    priceCents: 1600,
    color: '#9A3412',
    softColor: '#F8ECE7',
    inkColor: '#9A3412',
    glyph: 'BookOpen',
    tags: ['worldbuilding', 'lore', 'tabletop', 'fiction'],
    fallbackSlug: 'fantasy-kingdom-atlas',
  },
  {
    id: 'tool-prompt-vault',
    slug: 'prompt-vault',
    sku: 'KV-AI-001',
    name: 'Prompt Vault',
    headline: 'Version, diff, and search prompts locally.',
    sub: 'Keep tested system prompts, variables, and eval notes in plain structured files.',
    collection: 'ai',
    priceCents: 1400,
    color: '#4F46E5',
    softColor: '#EEEDFC',
    inkColor: '#4F46E5',
    glyph: 'KeyRound',
    status: 'New',
    tags: ['prompts', 'llm', 'versioning', 'templates'],
    fallbackSlug: 'landing-page-section-library',
  },
  {
    id: 'tool-context-meter',
    slug: 'context-meter',
    sku: 'KV-AI-002',
    name: 'Context Meter',
    headline: 'Measure token weight and API cost upfront.',
    sub: 'Estimate input, cache, and output spend across models before a single run.',
    collection: 'ai',
    priceCents: 900,
    color: '#0E7490',
    softColor: '#E6F4F7',
    inkColor: '#0E7490',
    glyph: 'Gauge',
    tags: ['tokens', 'cost', 'context', 'models'],
    fallbackSlug: 'icon-and-illustration-collection',
  },
  {
    id: 'tool-agent-blueprint',
    slug: 'agent-blueprint',
    sku: 'KV-AI-003',
    name: 'Agent Blueprint',
    headline: 'Map tool calls, guards, and failure paths.',
    sub: 'Spec multi-step workflows, latency budgets, and human handoffs clearly.',
    collection: 'ai',
    priceCents: 1900,
    color: '#9333EA',
    softColor: '#F5ECFC',
    inkColor: '#9333EA',
    glyph: 'Workflow',
    status: 'Soon',
    tags: ['agents', 'workflow', 'architecture', 'evals'],
    fallbackSlug: 'premium-ecommerce-ui-kit',
  },
];

export const TOOL_BY_SLUG: Record<string, PrecisionToolSpec> = Object.fromEntries(
  PRECISION_TOOLS.map((t) => [t.slug, t])
);

export const TOOL_BY_ID: Record<string, PrecisionToolSpec> = Object.fromEntries(
  PRECISION_TOOLS.map((t) => [t.id, t])
);

export function getToolsForCollection(slug: PrecisionCollectionSlug): PrecisionToolSpec[] {
  return PRECISION_TOOLS.filter((tool) => tool.collection === slug);
}

export function resolveToolSpec(slugOrId: string | null | undefined): PrecisionToolSpec | null {
  if (!slugOrId) return null;
  if (TOOL_BY_SLUG[slugOrId]) return TOOL_BY_SLUG[slugOrId];
  if (TOOL_BY_ID[slugOrId]) return TOOL_BY_ID[slugOrId];
  return PRECISION_TOOLS.find((t) => t.fallbackSlug === slugOrId) ?? null;
}

export const EMPTY_SEARCH_SUGGESTIONS = [
  'Runway',
  'Prompt Vault',
  'Loot Odds',
  'Invoice Foundry',
] as const;
