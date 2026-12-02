export interface AuthoritativeCatalogEntry {
  name: string;
  sku: string;
  priceCents: number;
}

/**
 * Authoritative server-side USD pricing catalog (integer cents) for Kinvai digital products.
 * Never trusts client-supplied prices; live Supabase `products` rows take precedence when configured.
 */
export const AUTHORITATIVE_CATALOG: Record<string, AuthoritativeCatalogEntry> = {
  // Kinvai Precision 12 Tools + Pass ($9-$19 tools, $39/yr Pass)
  'tool-runway': { name: 'Runway', sku: 'KV-MON-001', priceCents: 1400 },
  'tool-subscription-autopsy': { name: 'Subscription Autopsy', sku: 'KV-MON-002', priceCents: 900 },
  'tool-founder-split': { name: 'Founder Split', sku: 'KV-MON-003', priceCents: 1600 },
  'tool-freelance-rate-lab': { name: 'Freelance Rate Lab', sku: 'KV-MON-004', priceCents: 1200 },
  'tool-invoice-foundry': { name: 'Invoice Foundry', sku: 'KV-MON-005', priceCents: 1200 },
  'tool-net-worth-atlas': { name: 'Net Worth Atlas', sku: 'KV-MON-006', priceCents: 1600 },
  'tool-loot-odds': { name: 'Loot Odds', sku: 'KV-PLY-001', priceCents: 1200 },
  'tool-idle-forge': { name: 'Idle Forge', sku: 'KV-PLY-002', priceCents: 1400 },
  'tool-realm-rules': { name: 'Realm Rules', sku: 'KV-PLY-003', priceCents: 1600 },
  'tool-prompt-vault': { name: 'Prompt Vault', sku: 'KV-AI-001', priceCents: 1400 },
  'tool-context-meter': { name: 'Context Meter', sku: 'KV-AI-002', priceCents: 900 },
  'tool-agent-blueprint': { name: 'Agent Blueprint', sku: 'KV-AI-003', priceCents: 1900 },
  'kinvai-pass': { name: 'Kinvai Pass', sku: 'KV-PASS-YR', priceCents: 3900 },

  // Legacy seed IDs preserved for backward compatibility
  'prod-marketplace-launch-system': { name: 'Marketplace Launch System', sku: 'KV-RTS-001', priceCents: 4900 },
  'prod-product-listing-conversion-kit': { name: 'Product Listing Conversion Kit', sku: 'KV-RTS-002', priceCents: 3400 },
  'prod-seller-operations-command-center': { name: 'Seller Operations Command Center', sku: 'KV-RTS-003', priceCents: 5900 },
  'prod-product-research-intelligence-workbook': { name: 'Product Research Intelligence Workbook', sku: 'KV-RTS-004', priceCents: 3900 },
  'prod-pricing-margin-and-profit-calculator': { name: 'Pricing Margin and Profit Calculator', sku: 'KV-RTS-005', priceCents: 2900 },
  'prod-customer-support-response-library': { name: 'Customer Support Response Library', sku: 'KV-RTS-006', priceCents: 2400 },
  'prod-inventory-and-sku-control-system': { name: 'Inventory and SKU Control System', sku: 'KV-RTS-007', priceCents: 4400 },
  'prod-youtube-documentary-production-blueprint': { name: 'YouTube Documentary Production Blueprint', sku: 'KV-MTT-001', priceCents: 4900 },
  'prod-short-form-storyboarding-library': { name: 'Short-Form Storyboarding Library', sku: 'KV-MTT-002', priceCents: 2900 },
  'prod-creator-brand-identity-system': { name: 'Creator Brand Identity System', sku: 'KV-MTT-003', priceCents: 4500 },
  'prod-podcast-launch-and-production-kit': { name: 'Podcast Launch and Production Kit', sku: 'KV-MTT-004', priceCents: 3400 },
  'prod-editorial-content-calendar': { name: 'Editorial Content Calendar', sku: 'KV-MTT-005', priceCents: 2400 },
  'prod-cinematic-motion-graphics-pack': { name: 'Cinematic Motion Graphics Pack', sku: 'KV-MTT-006', priceCents: 5400 },
  'prod-cultivation-universe-builder': { name: 'Cultivation Universe Builder', sku: 'KV-BTW-001', priceCents: 3900 },
  'prod-fantasy-kingdom-atlas': { name: 'Fantasy Kingdom Atlas', sku: 'KV-BTW-002', priceCents: 3400 },
  'prod-rpg-campaign-design-toolkit': { name: 'RPG Campaign Design Toolkit', sku: 'KV-BTW-003', priceCents: 2900 },
  'prod-fictional-city-worldbuilding-collection': { name: 'Fictional City Worldbuilding Collection', sku: 'KV-BTW-004', priceCents: 3200 },
  'prod-premium-ecommerce-ui-kit': { name: 'Premium E-commerce UI Kit', sku: 'KV-STI-001', priceCents: 6900 },
  'prod-landing-page-section-library': { name: 'Landing Page Section Library', sku: 'KV-STI-002', priceCents: 4900 },
  'prod-icon-and-illustration-collection': { name: 'Icon and Illustration Collection', sku: 'KV-STI-003', priceCents: 3900 },
};
