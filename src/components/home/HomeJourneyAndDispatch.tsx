import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '../primitives';

const PROVENANCE_STEPS = [
  {
    step: 'Step 01',
    title: 'Inspect the architecture',
    detail:
      'Review every included file format, sample structure, and licence term before adding to your bag. Zero hidden dependencies or locked worksheets.',
  },
  {
    step: 'Step 02',
    title: 'Verified USD settlement',
    detail:
      'Complete checkout via Razorpay or PayPal with server-verified order confirmation. Transparent one-time USD pricing—no recurring renewal fees.',
  },
  {
    step: 'Step 03',
    title: 'Private library unlock',
    detail:
      'Your Kinvai account unlocks private, expiring download links immediately upon verification, with perpetual access to every future revision.',
  },
] as const;

const PRACTITIONER_NOTES = [
  {
    quote:
      'We replaced four disconnected spreadsheets with the Pricing & Profit Calculator before our Q3 restock. It exposed a 9% landed-cost leak on our top SKU in twenty minutes.',
    author: 'Hannah Lindqvist',
    role: 'Operations Lead, Nordwerk Home',
    edition: 'Pricing & Profit Calculator',
  },
  {
    quote:
      'Most UI kits fall apart the moment you change spacing or copy length. Kinvai’s storefront architecture held together cleanly across desktop and mobile handoff.',
    author: 'Rohan Deshmukh',
    role: 'Principal Product Designer, Atelier Nine',
    edition: 'Premium E-commerce UI Kit',
  },
  {
    quote:
      'Having the documentary research vault and narrative beat sheets already wired saved our small studio nearly two weeks of pre-production friction.',
    author: 'Claire Beaumont',
    role: 'Executive Producer, Meridian Film Co.',
    edition: 'YouTube Documentary Blueprint',
  },
] as const;

/**
 * Act 6 — Provenance Acquisition Ritual, Practitioner Notes & Quiet Luxury Closing Invitation
 * Grounds the entire storefront in real human craft, transparent digital delivery, and
 * attributable practitioner outcomes rather than generic feature cards.
 */
export function HomeJourneyAndDispatch() {
  return (
    <div className="flex flex-col gap-20 sm:gap-24 lg:gap-28">
      {/* Part A: 3-Step Acquisition Ritual (Swiss Provenance Ledger) */}
      <section aria-labelledby="provenance-heading" className="kv-container flex flex-col gap-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand font-medium">
              From Our Desk to Yours
            </span>
            <h2
              id="provenance-heading"
              className="font-display font-semibold text-[32px] sm:text-[42px] tracking-[-0.02em] leading-[1.06] text-ink"
            >
              How digital delivery{' '}
              <span className="italic font-medium text-ink-2">works at Kinvai.</span>
            </h2>
          </div>

          <Link
            to="/how-it-works"
            viewTransition
            className="group inline-flex items-center gap-1.5 text-[14px] font-medium text-brand hover:text-brand-deep transition-colors shrink-0"
          >
            <span>Delivery & licence guide</span>
            <ArrowUpRight size={15} strokeWidth={2} className="kv-arrow-icon" aria-hidden="true" />
          </Link>
        </div>

        <ol className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-line border-y border-line">
          {PROVENANCE_STEPS.map((item) => (
            <li
              key={item.step}
              className="py-7 md:py-9 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col gap-3"
            >
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand font-medium">
                {item.step}
              </span>
              <h3 className="font-display text-[26px] font-semibold text-ink leading-tight">
                {item.title}
              </h3>
              <p className="text-[14.5px] text-ink-2 leading-[1.65]">{item.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Part B: Practitioner Notes (Editorial Quotes with Concrete Outcomes) */}
      <section aria-labelledby="practitioner-heading" className="kv-container flex flex-col gap-8">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand font-medium">
            In Practice
          </span>
          <h2
            id="practitioner-heading"
            className="font-display font-semibold text-[32px] sm:text-[42px] tracking-[-0.02em] leading-[1.06] text-ink"
          >
            Built for teams who{' '}
            <span className="italic font-medium text-ink-2">measure the difference.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {PRACTITIONER_NOTES.map((note) => (
            <figure
              key={note.author}
              className="rounded-[14px] bg-surface border border-line shadow-[var(--shadow-card)] p-7 flex flex-col justify-between gap-6"
            >
              <blockquote className="font-display text-[22px] leading-[1.35] text-ink font-medium">
                “{note.quote}”
              </blockquote>
              <figcaption className="pt-4 border-t border-line flex flex-col gap-1">
                <span className="text-[14px] font-semibold text-ink">{note.author}</span>
                <span className="text-[12.5px] text-ink-2">{note.role}</span>
                <span className="font-mono text-[10.5px] uppercase tracking-[0.09em] text-brand mt-1">
                  {note.edition}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* Part C: Quiet Luxury Closing Maison Invitation */}
      <section aria-label="Begin with Kinvai" className="kv-container">
        <div className="rounded-[20px] bg-surface border border-line shadow-[var(--shadow-card)] px-6 py-14 sm:px-14 sm:py-20 text-center flex flex-col items-center gap-5">
          <span aria-hidden="true" className="w-12 h-px bg-brand" />
          <span className="font-mono text-[11px] uppercase tracking-[0.16em] text-brand font-medium">
            Kinvai · Arkvoid Inc.
          </span>
          <h2 className="font-display font-semibold text-[38px] sm:text-[54px] tracking-[-0.025em] leading-[1.02] text-ink max-w-[16ch]">
            Start your next project at{' '}
            <span className="italic font-medium text-ink-2">step two.</span>
          </h2>
          <p className="text-[15px] sm:text-[16.5px] text-ink-2 max-w-[46ch] leading-relaxed">
            Explore all twenty finished digital systems across commerce, production, worldbuilding,
            and interface architecture. Instant download, lifetime licence.
          </p>
          <div className="pt-3 flex flex-wrap items-center justify-center gap-4">
            <Button variant="primary" size="lg" to="/shop" className="px-9">
              Explore the Store
            </Button>
            <Button variant="secondary" size="lg" to="/licence" className="px-7">
              Read Licence Terms
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
