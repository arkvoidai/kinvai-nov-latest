import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Film, Layers, Plus, SlidersHorizontal } from 'lucide-react';
import { useCart } from '../../lib/cart/CartProvider';
import { formatPrice } from '../../lib/data/format';
import type { Product } from '../../lib/data/types';
import { useToast } from '../primitives';

type SpecimenId = 'commerce' | 'cinema' | 'interface';

interface DocumentaryBeat {
  id: string;
  timecode: string;
  chapter: string;
  framing: string;
  audioCue: string;
  retentionNote: string;
}

const DOCUMENTARY_BEATS: DocumentaryBeat[] = [
  {
    id: 'hook',
    timecode: '00:00 — 00:45',
    chapter: 'Cold Open & Tension Frame',
    framing: 'Tight 50mm archival macro into slow 4% push-in on primary artifact.',
    audioCue: 'Dry room tone + single muted cello pulse; cut music dead on reveal line.',
    retentionNote: 'Open an unresolved factual paradox before introducing any speaker title card.',
  },
  {
    id: 'context',
    timecode: '00:45 — 03:20',
    chapter: 'The System Behind the Story',
    framing: 'Overhead table-top schematic paired with synchronized ledger annotations.',
    audioCue: 'Minimal rhythmic pulse at -22 LUFS; crisp paper foley on plate transitions.',
    retentionNote: 'Anchor stakes in one concrete unit metric rather than abstract backstory.',
  },
  {
    id: 'turn',
    timecode: '03:20 — 08:40',
    chapter: 'Evidence Escalation & Pivot',
    framing: 'Split diptych comparing public claim against primary source correspondence.',
    audioCue: 'Gradual harmonic lift; drop percussion 4 seconds prior to the key contradiction.',
    retentionNote: 'Re-frame the central question at minute 4 so mid-video drop-off flattens.',
  },
  {
    id: 'resolution',
    timecode: '08:40 — 12:15',
    chapter: 'Synthesis & Closing Resonance',
    framing: 'Static wide architectural frame held 3.5 seconds past final narration beat.',
    audioCue: 'Natural room ambience fade over 2.4 seconds; zero abrupt outro stingers.',
    retentionNote: 'End on a transferable mental model that earns bookmarks and re-watches.',
  },
];

export interface HomeInteractiveWorkbenchProps {
  products: Product[];
}

/**
 * Act 2 — Interactive "Look Inside an Edition" Atelier Sandbox
 * Inspired by Teenage Engineering, Apple, and Framer flagship sites:
 * Instead of static thumbnails, visitors actually test real live specimens from Kinvai's editions:
 * 1. Live SKU Unit Margin & ROAS Calculator (Run the Shop)
 * 2. Interactive Documentary Narrative Pacing Board (Make the Thing)
 * 3. Live Editorial Design Token & Grid Inspector (Ship the Interface)
 */
export function HomeInteractiveWorkbench({ products }: HomeInteractiveWorkbenchProps) {
  const { addToCart, removeFromCart, isInCart, setCartOpen } = useCart();
  const { toast } = useToast();

  const [activeSpecimen, setActiveSpecimen] = useState<SpecimenId>('commerce');

  // Specimen 1: Interactive Pricing & Unit Margin State
  const [retailPrice, setRetailPrice] = useState(68);
  const [unitCost, setUnitCost] = useState(14);
  const [feePercent, setFeePercent] = useState(15);
  const [adCpa, setAdCpa] = useState(16);

  // Specimen 2: Interactive Documentary Beat State
  const [activeBeatId, setActiveBeatId] = useState<string>(DOCUMENTARY_BEATS[0].id);

  // Specimen 3: Interactive Editorial Token & Density Inspector State
  const [uiDensity, setUiDensity] = useState<'gallery' | 'compact'>('gallery');
  const [showGridOverlay, setShowGridOverlay] = useState(true);
  const [buttonTone, setButtonTone] = useState<'oxblood' | 'ink'>('oxblood');

  const marginMetrics = useMemo(() => {
    const platformFee = (retailPrice * feePercent) / 100;
    const netUnitProfit = retailPrice - unitCost - platformFee - adCpa;
    const marginPct = retailPrice > 0 ? (netUnitProfit / retailPrice) * 100 : 0;
    const breakEvenRoas =
      retailPrice - unitCost - platformFee > 0
        ? retailPrice / (retailPrice - unitCost - platformFee)
        : 0;
    const monthlyProfit = netUnitProfit * 250;
    return {
      platformFee,
      netUnitProfit,
      marginPct,
      breakEvenRoas,
      monthlyProfit,
      healthy: marginPct >= 25,
    };
  }, [retailPrice, unitCost, feePercent, adCpa]);

  const activeBeat =
    DOCUMENTARY_BEATS.find((b) => b.id === activeBeatId) ?? DOCUMENTARY_BEATS[0];

  const specimenProduct = useMemo(() => {
    const slugMap: Record<SpecimenId, string> = {
      commerce: 'pricing-margin-and-profit-calculator',
      cinema: 'youtube-documentary-production-blueprint',
      interface: 'premium-ecommerce-ui-kit',
    };
    return products.find((p) => p.slug === slugMap[activeSpecimen]) ?? products[0] ?? null;
  }, [activeSpecimen, products]);

  const specimenInCart = specimenProduct ? isInCart(specimenProduct.id) : false;

  const handleQuickAcquire = () => {
    if (!specimenProduct) return;
    if (specimenInCart) {
      setCartOpen(true);
      return;
    }
    addToCart(specimenProduct, false);
    toast({
      title: `Added ${specimenProduct.name}`,
      description: '1 licence · Instant private download',
      tone: 'success',
      undoLabel: 'Undo',
      onUndo: () => removeFromCart(specimenProduct.id),
    });
  };

  return (
    <section
      id="live-workbench"
      aria-labelledby="workbench-heading"
      className="kv-container flex flex-col gap-8 scroll-mt-20"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="flex flex-col gap-2.5 max-w-2xl">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand font-medium">
            Interactive Specimen Desk
          </span>
          <h2
            id="workbench-heading"
            className="font-display font-semibold text-[32px] sm:text-[42px] lg:text-[48px] tracking-[-0.02em] leading-[1.05] text-ink"
          >
            Inspect the craft{' '}
            <span className="italic font-medium text-ink-2">before you acquire it.</span>
          </h2>
          <p className="text-[15px] text-ink-2 max-w-[54ch] leading-relaxed">
            Every Kinvai edition is a working operational instrument—not a static PDF brochure.
            Test live excerpts from three flagship editions below.
          </p>
        </div>

        {/* Clean Interactive Specimen Switcher */}
        <div
          role="tablist"
          aria-label="Interactive edition specimens"
          className="inline-flex items-center gap-1 p-1 rounded-full bg-surface border border-line overflow-x-auto max-w-full kv-scroll-snap self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeSpecimen === 'commerce'}
            onClick={() => setActiveSpecimen('commerce')}
            className={`inline-flex items-center gap-1.5 px-4 h-9 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              activeSpecimen === 'commerce'
                ? 'bg-ink text-white'
                : 'text-ink-2 hover:text-ink hover:bg-page'
            }`}
          >
            <SlidersHorizontal size={13} strokeWidth={1.9} aria-hidden="true" />
            <span>Margin Model</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSpecimen === 'cinema'}
            onClick={() => setActiveSpecimen('cinema')}
            className={`inline-flex items-center gap-1.5 px-4 h-9 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              activeSpecimen === 'cinema'
                ? 'bg-ink text-white'
                : 'text-ink-2 hover:text-ink hover:bg-page'
            }`}
          >
            <Film size={13} strokeWidth={1.9} aria-hidden="true" />
            <span>Cinema Pacing</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeSpecimen === 'interface'}
            onClick={() => setActiveSpecimen('interface')}
            className={`inline-flex items-center gap-1.5 px-4 h-9 rounded-full text-[13px] font-medium whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
              activeSpecimen === 'interface'
                ? 'bg-ink text-white'
                : 'text-ink-2 hover:text-ink hover:bg-page'
            }`}
          >
            <Layers size={13} strokeWidth={1.9} aria-hidden="true" />
            <span>UI Architecture</span>
          </button>
        </div>
      </div>

      {/* Interactive Workbench Stage */}
      <div className="rounded-[20px] bg-surface border border-line shadow-[var(--shadow-card)] overflow-hidden">
        {/* Specimen 1: Live Commerce Margin Calculator */}
        {activeSpecimen === 'commerce' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-line">
            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col gap-6">
              <div className="flex items-center justify-between gap-2 pb-4 border-b border-line">
                <div>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-brand">
                    Live Formula Excerpt · XLSX / Sheets
                  </span>
                  <h3 className="font-display text-[26px] font-semibold text-ink mt-0.5">
                    SKU Contribution & ROAS Engine
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-ink-2">250 units/mo</span>
              </div>

              <div className="flex flex-col gap-5">
                <label className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[13.5px]">
                    <span className="font-medium text-ink">Retail Price (USD)</span>
                    <span className="font-mono font-semibold text-ink tabular-nums">
                      ${retailPrice.toFixed(0)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={220}
                    step={2}
                    value={retailPrice}
                    onChange={(e) => setRetailPrice(Number(e.target.value))}
                    className="w-full accent-[var(--brand)] cursor-pointer"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[13.5px]">
                    <span className="font-medium text-ink">Landed Unit Cost</span>
                    <span className="font-mono font-semibold text-ink tabular-nums">
                      ${unitCost.toFixed(0)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={80}
                    step={1}
                    value={unitCost}
                    onChange={(e) => setUnitCost(Number(e.target.value))}
                    className="w-full accent-[var(--brand)] cursor-pointer"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[13.5px]">
                    <span className="font-medium text-ink">Marketplace / Payment Fee</span>
                    <span className="font-mono font-semibold text-ink tabular-nums">
                      {feePercent}% (${marginMetrics.platformFee.toFixed(2)})
                    </span>
                  </div>
                  <input
                    type="range"
                    min={3}
                    max={30}
                    step={1}
                    value={feePercent}
                    onChange={(e) => setFeePercent(Number(e.target.value))}
                    className="w-full accent-[var(--brand)] cursor-pointer"
                  />
                </label>

                <label className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[13.5px]">
                    <span className="font-medium text-ink">Acquisition Cost (CPA)</span>
                    <span className="font-mono font-semibold text-ink tabular-nums">
                      ${adCpa.toFixed(0)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={75}
                    step={1}
                    value={adCpa}
                    onChange={(e) => setAdCpa(Number(e.target.value))}
                    className="w-full accent-[var(--brand)] cursor-pointer"
                  />
                </label>
              </div>
            </div>

            <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 bg-page/60 flex flex-col justify-between gap-6">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-2">
                  Calculated Unit Ledger
                </span>
                <span
                  className={`font-mono text-[11px] font-medium ${
                    marginMetrics.healthy ? 'text-success' : 'text-error'
                  }`}
                >
                  {marginMetrics.healthy ? 'Healthy Unit Economics' : 'Margin Compression Risk'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-6 py-4 border-y border-line">
                <div>
                  <span className="text-[12.5px] text-ink-2">Net Contribution / Unit</span>
                  <p
                    className={`font-display text-[36px] sm:text-[44px] font-semibold tabular-nums leading-none mt-1.5 ${
                      marginMetrics.netUnitProfit >= 0 ? 'text-ink' : 'text-error'
                    }`}
                  >
                    {marginMetrics.netUnitProfit >= 0 ? '+' : '-'}$
                    {Math.abs(marginMetrics.netUnitProfit).toFixed(2)}
                  </p>
                </div>

                <div>
                  <span className="text-[12.5px] text-ink-2">Net Margin</span>
                  <p
                    className={`font-display text-[36px] sm:text-[44px] font-semibold tabular-nums leading-none mt-1.5 ${
                      marginMetrics.healthy ? 'text-success' : 'text-error'
                    }`}
                  >
                    {marginMetrics.marginPct.toFixed(1)}%
                  </p>
                </div>

                <div className="pt-2 border-t border-line/70">
                  <span className="text-[12.5px] text-ink-2">Break-Even ROAS</span>
                  <p className="font-mono text-[22px] font-semibold text-ink tabular-nums mt-1">
                    {marginMetrics.breakEvenRoas > 0
                      ? `${marginMetrics.breakEvenRoas.toFixed(2)}×`
                      : 'N/A'}
                  </p>
                </div>

                <div className="pt-2 border-t border-line/70">
                  <span className="text-[12.5px] text-ink-2">Projected Net (250 Units)</span>
                  <p className="font-mono text-[22px] font-semibold text-ink tabular-nums mt-1">
                    {marginMetrics.monthlyProfit >= 0 ? '+' : '-'}$
                    {Math.abs(Math.round(marginMetrics.monthlyProfit)).toLocaleString()}
                  </p>
                </div>
              </div>

              <p className="text-[13.5px] text-ink-2 leading-relaxed">
                The complete edition includes multi-currency landed-cost tabs, SKU tier sensitivity
                matrices, and automated refund-rate stress testing in unlocked `.xlsx` and Google
                Sheets formats.
              </p>
            </div>
          </div>
        )}

        {/* Specimen 2: Interactive Documentary Narrative Pacing Board */}
        {activeSpecimen === 'cinema' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-line">
            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col gap-4">
              <div className="pb-3 border-b border-line">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-brand">
                  Narrative Architecture · Notion / PDF
                </span>
                <h3 className="font-display text-[26px] font-semibold text-ink mt-0.5">
                  Documentary Beat Sequence
                </h3>
              </div>

              <div className="flex flex-col divide-y divide-line">
                {DOCUMENTARY_BEATS.map((beat, index) => {
                  const selected = beat.id === activeBeat.id;
                  return (
                    <button
                      key={beat.id}
                      type="button"
                      onClick={() => setActiveBeatId(beat.id)}
                      className={`py-4 text-left flex items-start justify-between gap-4 transition-colors cursor-pointer ${
                        selected ? 'text-ink' : 'text-ink-2 hover:text-ink'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`font-mono text-[11px] mt-1 tabular-nums ${
                            selected ? 'text-brand font-semibold' : 'text-ink-3'
                          }`}
                        >
                          0{index + 1}.
                        </span>
                        <div>
                          <span className="block font-medium text-[15px]">{beat.chapter}</span>
                          <span className="block font-mono text-[11px] text-ink-2 mt-0.5 tabular-nums">
                            {beat.timecode}
                          </span>
                        </div>
                      </div>
                      {selected && (
                        <ArrowUpRight
                          size={15}
                          strokeWidth={1.9}
                          aria-hidden="true"
                          className="text-brand mt-1 shrink-0"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 bg-page/60 flex flex-col justify-between gap-6">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-brand tabular-nums">
                  {activeBeat.timecode}
                </span>
                <h4 className="font-display text-[32px] font-semibold text-ink leading-tight mt-1">
                  {activeBeat.chapter}
                </h4>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-6 border-y border-line">
                <div>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-2">
                    Visual & Camera Framing
                  </span>
                  <p className="text-[14.5px] text-ink leading-relaxed mt-2">
                    {activeBeat.framing}
                  </p>
                </div>
                <div>
                  <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-2">
                    Sound Design Cue
                  </span>
                  <p className="text-[14.5px] text-ink leading-relaxed mt-2">
                    {activeBeat.audioCue}
                  </p>
                </div>
              </div>

              <div>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-ink-2">
                  Editorial Retention Principle
                </span>
                <p className="font-display italic text-[22px] text-ink leading-snug mt-1.5">
                  “{activeBeat.retentionNote}”
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Specimen 3: Interactive Editorial Design Token & Grid Inspector */}
        {activeSpecimen === 'interface' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-line">
            <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col gap-6">
              <div className="pb-3 border-b border-line">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-brand">
                  Design System Inspector · Figma / Tokens
                </span>
                <h3 className="font-display text-[26px] font-semibold text-ink mt-0.5">
                  Live Token & Grid Controls
                </h3>
              </div>

              <div className="flex flex-col gap-5">
                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-ink">Surface Spacing Rhythm</span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['gallery', 'compact'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setUiDensity(mode)}
                        className={`h-10 rounded-[10px] border text-[13px] font-medium capitalize transition-colors cursor-pointer ${
                          uiDensity === mode
                            ? 'bg-ink text-white border-ink'
                            : 'bg-surface text-ink-2 border-line hover:text-ink'
                        }`}
                      >
                        {mode === 'gallery' ? 'Gallery (28px)' : 'Compact (16px)'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <span className="text-[13px] font-medium text-ink">Primary Action Token</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setButtonTone('oxblood')}
                      className={`h-10 rounded-[10px] border text-[13px] font-medium transition-colors cursor-pointer ${
                        buttonTone === 'oxblood'
                          ? 'bg-brand text-white border-brand'
                          : 'bg-surface text-ink-2 border-line hover:text-ink'
                      }`}
                    >
                      Oxblood (#6D001A)
                    </button>
                    <button
                      type="button"
                      onClick={() => setButtonTone('ink')}
                      className={`h-10 rounded-[10px] border text-[13px] font-medium transition-colors cursor-pointer ${
                        buttonTone === 'ink'
                          ? 'bg-ink text-white border-ink'
                          : 'bg-surface text-ink-2 border-line hover:text-ink'
                      }`}
                    >
                      Editorial Ink (#111111)
                    </button>
                  </div>
                </div>

                <label className="flex items-center justify-between gap-3 pt-2 border-t border-line cursor-pointer">
                  <span className="text-[13.5px] font-medium text-ink">
                    Show 8pt Baseline Grid Overlay
                  </span>
                  <input
                    type="checkbox"
                    checked={showGridOverlay}
                    onChange={(e) => setShowGridOverlay(e.target.checked)}
                    className="w-4 h-4 accent-[var(--brand)] cursor-pointer"
                  />
                </label>
              </div>
            </div>

            <div
              className={`lg:col-span-7 p-6 sm:p-8 lg:p-10 bg-page/70 flex flex-col items-center justify-center ${
                showGridOverlay ? 'kv-grid-bg' : ''
              }`}
            >
              <div
                className={`w-full max-w-[380px] rounded-[16px] bg-surface border border-line shadow-[var(--shadow-card)] transition-all duration-200 ${
                  uiDensity === 'gallery' ? 'p-7 gap-5' : 'p-4 gap-3'
                } flex flex-col`}
              >
                <div className="flex items-center justify-between text-[10.5px] font-mono uppercase tracking-[0.1em] text-ink-2">
                  <span>KV-STI-001 · AUTO LAYOUT</span>
                  <span className="text-success">AAA 11.5:1</span>
                </div>
                <div>
                  <h4 className="font-display text-[26px] font-semibold text-ink leading-tight">
                    Quiet Luxury Card Primitive
                  </h4>
                  <p className="text-[13.5px] text-ink-2 mt-1 leading-relaxed">
                    Every component ships with semantic variable modes, keyboard focus tokens, and
                    responsive breakpoints.
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-line">
                  <span className="font-mono text-[15px] font-semibold text-ink tabular-nums">
                    $69.00
                  </span>
                  <span
                    className={`inline-flex items-center justify-center h-9 px-5 rounded-full text-[13px] font-medium text-white transition-colors ${
                      buttonTone === 'oxblood' ? 'bg-brand' : 'bg-ink'
                    }`}
                  >
                    Acquire Edition
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Unified Specimen Provenance & Action Footer */}
        {specimenProduct && (
          <div className="px-6 py-4 sm:px-8 lg:px-10 bg-surface border-t border-line flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13.5px]">
              <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-2">
                Source Edition
              </span>
              <span className="font-semibold text-ink">{specimenProduct.name}</span>
              <span aria-hidden="true" className="text-line-strong">
                ·
              </span>
              <span className="font-mono text-ink tabular-nums">
                {formatPrice(specimenProduct.price_cents)}
              </span>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={handleQuickAcquire}
                className={`inline-flex items-center gap-1.5 h-9 px-4 rounded-full text-[13px] font-medium transition-colors cursor-pointer kv-press ${
                  specimenInCart
                    ? 'bg-stone text-ink border border-line-strong'
                    : 'bg-brand text-white hover:bg-brand-deep'
                }`}
              >
                {specimenInCart ? (
                  <>
                    <Check size={14} strokeWidth={2.2} className="text-success" />
                    <span>In Bag</span>
                  </>
                ) : (
                  <>
                    <Plus size={14} strokeWidth={2.2} />
                    <span>Add Full Edition</span>
                  </>
                )}
              </button>
              <Link
                to={`/products/${specimenProduct.slug}`}
                viewTransition
                className="group inline-flex items-center gap-1 text-[13.5px] font-medium text-ink hover:text-brand transition-colors"
              >
                <span>Full dossier</span>
                <ArrowUpRight size={14} strokeWidth={2} className="kv-arrow-icon" aria-hidden="true" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
