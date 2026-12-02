import { Link } from 'react-router-dom';
import { Check, Lock, ShieldCheck, Zap } from 'lucide-react';
import {
  AppIcon,
  Button,
  ChevronLink,
  ProductColourScope,
  SectionHeader,
  SpotlightCard,
  StatusChip,
} from '../components/primitives';
import {
  KINVAI_PASS_SPEC,
  PRECISION_COLLECTIONS,
  PRECISION_TOOLS,
} from '../lib/catalog/toolsSpec';
import { formatUsd } from '../lib/data/format';
import { usePageMeta } from '../lib/seo/usePageMeta';

const PASS_INCLUDED = [
  'All 12 private tools across Money, Play, and AI',
  'Every new tool released during your pass year',
  'Local files with zero telemetry and zero account lock-in',
  'Commercial and personal licence for one operator',
];

export function PassPage() {
  usePageMeta({
    title: 'Kinvai Pass — Every tool, one licence',
    description:
      'Access all twelve private Kinvai software tools and every release shipped during your year for $39 per year.',
    canonicalPath: '/pass',
  });

  const individualTotalCents = PRECISION_TOOLS.reduce((sum, t) => sum + t.priceCents, 0);
  const savingsCents = individualTotalCents - KINVAI_PASS_SPEC.priceCents;

  return (
    <div className="kv-container py-12 md:py-20 space-y-16 md:space-y-24">
      {/* Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
        <div className="lg:col-span-7 space-y-5">
          <StatusChip tone="new">Kinvai Pass</StatusChip>
          <h1 className="type-display font-semibold text-ink">
            Every tool. <span className="font-normal text-ink-2">One licence.</span>
          </h1>
          <p className="type-body-lg text-ink-2 prose-measure">
            {KINVAI_PASS_SPEC.sub} Individual tools total{' '}
            <span className="font-mono tabular-nums text-ink">
              {formatUsd(individualTotalCents)}
            </span>{' '}
            separately. Kinvai Pass covers all twelve for{' '}
            <span className="font-mono tabular-nums text-ink">
              {formatUsd(KINVAI_PASS_SPEC.priceCents)}
            </span>{' '}
            per year — saving{' '}
            <span className="font-mono tabular-nums text-ink">{formatUsd(savingsCents)}</span>.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Button variant="primary" size="lg" to="/shop">
              Browse all tools
            </Button>
            <Button variant="secondary" size="lg" to="/collections">
              Explore collections
            </Button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <SpotlightCard className="p-6 md:p-7 space-y-5">
            <div className="flex items-baseline justify-between gap-4 border-b border-hairline pb-4">
              <div>
                <p className="type-label text-ink-2">Annual licence</p>
                <p className="text-lg font-semibold text-ink mt-1">{KINVAI_PASS_SPEC.name}</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-3xl font-semibold tabular-nums text-ink">
                  {formatUsd(KINVAI_PASS_SPEC.priceCents)}
                </p>
                <p className="text-xs text-ink-2">{KINVAI_PASS_SPEC.billingLabel}</p>
              </div>
            </div>

            <ul className="space-y-2.5 text-sm text-ink">
              {PASS_INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <Check
                    size={16}
                    strokeWidth={2}
                    className="text-ok shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="pt-2 border-t border-hairline flex items-center justify-between text-xs text-ink-2">
              <span className="inline-flex items-center gap-1.5">
                <Lock size={13} strokeWidth={1.8} aria-hidden="true" />
                PayPal &amp; Razorpay USD
              </span>
              <ChevronLink to="/licence" size="sm">
                Licence terms
              </ChevronLink>
            </div>
          </SpotlightCard>
        </div>
      </section>

      {/* Collection Bundles Strip */}
      <section className="space-y-6">
        <SectionHeader
          eyebrow="Or buy one collection"
          leadClause="Three focused"
          keyClause="bundles."
          subtitle="Prefer a one-time payment for a single discipline? Each collection bundle is a permanent licence."
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PRECISION_COLLECTIONS.map((col) => (
            <SpotlightCard key={col.slug} className="p-6 flex flex-col justify-between gap-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-base font-semibold text-ink">{col.bundleName}</p>
                  <span className="font-mono text-sm font-semibold tabular-nums text-ink">
                    {formatUsd(col.bundlePriceCents)}
                  </span>
                </div>
                <p className="text-sm text-ink-2 mt-2">{col.description}</p>
              </div>
              <ChevronLink to={`/collections/${col.slug}`}>View {col.name} tools</ChevronLink>
            </SpotlightCard>
          ))}
        </div>
      </section>

      {/* All 12 Tools Included */}
      <section className="space-y-6">
        <SectionHeader
          eyebrow="Included in Kinvai Pass"
          leadClause="Twelve private"
          keyClause="tools."
          subtitle="Buy any tool individually from $9 to $19, or access the complete set under one Pass."
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PRECISION_TOOLS.map((tool) => (
            <ProductColourScope key={tool.slug} product={tool.slug}>
              <Link
                to={`/products/${tool.fallbackSlug}`}
                viewTransition
                className="group block h-full"
              >
                <SpotlightCard className="p-5 h-full flex flex-col justify-between gap-4 hover:border-hairline-strong transition-colors">
                  <div className="flex items-start gap-3.5">
                    <AppIcon slug={tool.slug} size={44} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-[15px] font-semibold text-ink truncate">{tool.name}</h3>
                        <span className="font-mono text-xs font-medium tabular-nums text-ink-2 shrink-0">
                          {formatUsd(tool.priceCents)}
                        </span>
                      </div>
                      <p className="text-xs text-ink-2 mt-1 leading-relaxed">{tool.headline}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-hairline text-xs">
                    <span className="capitalize text-ink-2">{tool.collection}</span>
                    {tool.status ? (
                      <StatusChip tone={tool.status === 'New' ? 'new' : 'soon'}>
                        {tool.status}
                      </StatusChip>
                    ) : (
                      <span className="text-ink-2 group-hover:text-ink transition-colors">
                        Inspect tool
                      </span>
                    )}
                  </div>
                </SpotlightCard>
              </Link>
            </ProductColourScope>
          ))}
        </div>
      </section>

      {/* Guarantees */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-hairline">
        <div className="flex items-start gap-3">
          <ShieldCheck size={18} strokeWidth={1.8} className="text-ink shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-ink">Honest pricing</p>
            <p className="text-xs text-ink-2 mt-0.5">
              Every price is flat USD. No hidden tiers or seat multipliers.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Lock size={18} strokeWidth={1.8} className="text-ink shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-ink">Local files</p>
            <p className="text-xs text-ink-2 mt-0.5">
              Download directly to your drive. Works offline without tracking.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Zap size={18} strokeWidth={1.8} className="text-ink shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold text-ink">Instant delivery</p>
            <p className="text-xs text-ink-2 mt-0.5">
              Signed download links appear in your library right after verification.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
