import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';

const CRAFT_CHAPTERS = [
  {
    index: '01.',
    title: 'Native, unlocked source files',
    body: 'Every workbook ships with transparent formulas, every design kit with real Figma variables and auto-layout constraints, and every codex in clean editable formats. Nothing is flattened into decorative screenshots.',
    spec: 'XLSX · FIGMA · NOTION · OBSIDIAN',
  },
  {
    index: '02.',
    title: 'Built to start at step two',
    body: 'Blank templates still cost you a weekend of setup. Each Kinvai edition includes worked example scenarios, calibrated defaults, and a concise quick-start sequence so you deploy in your first hour.',
    spec: 'WORKED SAMPLE DATA INCLUDED',
  },
  {
    index: '03.',
    title: 'Server-verified private delivery',
    body: 'Prices are settled transparently in USD through Razorpay or PayPal. The moment payment verifies on our server, your Kinvai library unlocks private, expiring download links—with zero waiting.',
    spec: 'RAZORPAY · PAYPAL · PRIVATE STORAGE',
  },
  {
    index: '04.',
    title: 'One honest licence, perpetual updates',
    body: 'No recurring SaaS tolls or seat-count traps. Acquire an edition once for personal or commercial client work, and retrieve every future revision directly from your account library.',
    spec: 'LIFETIME LIBRARY ACCESS',
  },
] as const;

/**
 * Act 3 — Editorial Manifesto & Anatomy of Craft
 * Inspired by Aesop & Monocle print spreads:
 * Warm Silk Parchment surface, sticky Cormorant Garamond editorial manifesto on left,
 * hairline-divided numbered craft chapters on right (zero card-in-card clutter).
 */
export function HomeEditorialManifesto() {
  return (
    <section
      aria-labelledby="manifesto-heading"
      className="bg-stone border-y border-line py-16 sm:py-24 lg:py-28"
    >
      <div className="kv-container grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Sticky Editorial Pull-Quote Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 flex flex-col gap-6">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand font-medium">
            Maison Philosophy · Arkvoid Inc.
          </span>

          <h2
            id="manifesto-heading"
            className="font-display font-semibold text-[34px] sm:text-[44px] lg:text-[50px] tracking-[-0.02em] leading-[1.06] text-ink text-balance"
          >
            Good systems are quiet to look at and{' '}
            <span className="italic font-medium text-ink-2">formidable to own.</span>
          </h2>

          <p className="text-[15.5px] text-ink-2 leading-[1.68] max-w-[44ch]">
            Most digital downloads are built to sell a promise on a landing page—then collapse the
            moment real numbers, deadlines, or client reviews arrive. We engineer each edition once,
            as a permanent studio instrument, so you spend your energy on the work that actually
            carries your name.
          </p>

          <div className="pt-2">
            <Link
              to="/about"
              viewTransition
              className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-brand hover:text-brand-deep transition-colors"
            >
              <span>Read the studio note</span>
              <ArrowUpRight size={15} strokeWidth={2} className="kv-arrow-icon" aria-hidden="true" />
            </Link>
          </div>
        </div>

        {/* Hairline-Divided Craftsmanship Chapters */}
        <ol className="lg:col-span-7 flex flex-col divide-y divide-line border-t border-b border-line">
          {CRAFT_CHAPTERS.map((chapter) => (
            <li
              key={chapter.index}
              className="py-7 sm:py-9 grid grid-cols-1 sm:grid-cols-12 gap-3 sm:gap-6 items-start"
            >
              <span className="sm:col-span-2 font-mono text-[12px] font-medium text-brand tabular-nums pt-1">
                {chapter.index}
              </span>
              <div className="sm:col-span-10 flex flex-col gap-2.5">
                <h3 className="font-display text-[26px] sm:text-[28px] font-semibold tracking-[-0.015em] text-ink leading-tight">
                  {chapter.title}
                </h3>
                <p className="text-[15px] text-ink-2 leading-[1.65] max-w-[54ch]">
                  {chapter.body}
                </p>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-2 pt-1">
                  {chapter.spec}
                </span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
