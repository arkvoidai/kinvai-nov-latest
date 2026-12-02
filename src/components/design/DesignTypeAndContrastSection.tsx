import { PRECISION_TOOLS } from '../../lib/catalog/toolsSpec';
import { contrastRatio, wcagGrade } from '../../lib/contrast';
import { SectionHeader } from '../primitives';

const CORE_PAIRS = [
  { label: 'Ink on Canvas', fg: '#1D1D1F', bg: '#F5F5F3', note: 'Headlines & body' },
  { label: 'Ink on Surface', fg: '#1D1D1F', bg: '#FFFFFF', note: 'Cards & inputs' },
  { label: 'Ink-2 on Canvas', fg: '#5F5E5A', bg: '#F5F5F3', note: 'Secondary text' },
  { label: 'Ink-2 on Surface', fg: '#5F5E5A', bg: '#FFFFFF', note: 'Descriptions' },
  { label: 'Accent Deep on Canvas', fg: '#C93A0A', bg: '#F5F5F3', note: 'Accent links' },
  { label: 'Accent Deep on Surface', fg: '#C93A0A', bg: '#FFFFFF', note: 'Accent links' },
  { label: 'Success on Canvas', fg: '#1B7A4B', bg: '#F5F5F3', note: 'Verified / Paid' },
  { label: 'Warning on Canvas', fg: '#9A6200', bg: '#F5F5F3', note: 'Pending / Soon' },
  { label: 'Error on Canvas', fg: '#C0262D', bg: '#F5F5F3', note: 'Errors' },
  { label: 'Canvas on Ink', fg: '#F5F5F3', bg: '#1D1D1F', note: 'Primary pill CTA' },
];

export function DesignTypeAndContrastSection() {
  return (
    <div className="space-y-16">
      <section id="typography" className="space-y-8">
        <SectionHeader
          eyebrow="02 · Typography"
          leadClause="Geist Variable."
          keyClause="Weight over italics."
          subtitle="Self-hosted Geist and Geist Mono variable fonts. Zero serif fonts, zero decorative italic accents, tabular numbers everywhere."
        />

        <div className="rounded-[20px] bg-surface border border-hairline divide-y divide-hairline">
          <div className="p-5 md:p-6 space-y-1.5">
            <p className="type-label text-ink-2">Display · clamp(2.5rem, 1.5rem + 4.2vw, 4.75rem) · 400 + 650</p>
            <p className="type-display">
              <span className="font-normal text-ink-2">Software you buy once. </span>
              <span className="font-[650] text-ink">Keep it forever.</span>
            </p>
          </div>
          <div className="p-5 md:p-6 space-y-1.5">
            <p className="type-label text-ink-2">H1 · clamp(2rem, 1.4rem + 2.4vw, 3.25rem) · 650</p>
            <p className="type-h1 text-ink">Twelve tools built for local work.</p>
          </div>
          <div className="p-5 md:p-6 space-y-1.5">
            <p className="type-label text-ink-2">H2 · clamp(1.625rem, 1.25rem + 1.5vw, 2.375rem) · 600</p>
            <p className="type-h2 text-ink">Clear numbers, zero subscriptions.</p>
          </div>
          <div className="p-5 md:p-6 space-y-1.5">
            <p className="type-label text-ink-2">H3 · clamp(1.1875rem, 1.05rem + 0.5vw, 1.4375rem) · 600</p>
            <p className="type-h3 text-ink">Runway models 24 months of cash offline.</p>
          </div>
          <div className="p-5 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-1.5">
              <p className="type-label text-ink-2">Body · 16px · 1.55 line-height</p>
              <p className="type-body text-ink-2 prose-measure">
                Every tool downloads as private files you control. Pay once in USD via Razorpay or
                PayPal, then open locally with zero account lock-in.
              </p>
            </div>
            <div className="space-y-1.5">
              <p className="type-label text-ink-2">Geist Mono · Tabular numerals & labels</p>
              <p className="font-mono text-lg font-medium tabular-nums text-ink">
                $9 · $12 · $14 · $16 · $19 · $34 · $39/yr
              </p>
              <p className="type-label text-ink-2 pt-1">KV-MON-001 · 1 LICENCE · YOURS FOR LIFE</p>
            </div>
          </div>
        </div>
      </section>

      <section id="contrast" className="space-y-8">
        <SectionHeader
          eyebrow="03 · Contrast Verification"
          leadClause="Computed live."
          keyClause="Every text pair passes AA."
          subtitle="Live WCAG 2.1 luminance checks across core tokens and all 12 product --p-ink variants."
        />

        <div className="rounded-[20px] bg-surface border border-hairline overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[600px]">
            <thead>
              <tr className="border-b border-hairline bg-surface-2">
                <th className="py-3 px-4 type-label text-ink-2">Pair</th>
                <th className="py-3 px-4 type-label text-ink-2">Sample</th>
                <th className="py-3 px-4 type-label text-ink-2">Hex</th>
                <th className="py-3 px-4 type-label text-ink-2">Ratio</th>
                <th className="py-3 px-4 type-label text-ink-2">WCAG</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-sm">
              {CORE_PAIRS.map((pair) => {
                const ratio = contrastRatio(pair.fg, pair.bg);
                const grade = wcagGrade(ratio);
                return (
                  <tr key={pair.label}>
                    <td className="py-3 px-4 font-medium text-ink">
                      {pair.label}
                      <span className="block text-xs font-normal text-ink-2">{pair.note}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className="inline-flex items-center px-3 py-1 rounded-[10px] border border-hairline font-medium text-xs"
                        style={{ color: pair.fg, backgroundColor: pair.bg }}
                      >
                        Aa 123
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-ink-2">
                      {pair.fg} / {pair.bg}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-medium tabular-nums text-ink">
                      {ratio.toFixed(2)}:1
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded-[10px] bg-success-bg text-success font-mono text-[11px] font-medium">
                        {grade}
                      </span>
                    </td>
                  </tr>
                );
              })}
              {PRECISION_TOOLS.map((tool) => {
                const onCanvas = contrastRatio(tool.inkColor, '#F5F5F3');
                const onSoft = contrastRatio(tool.inkColor, tool.softColor);
                const minRatio = Math.min(onCanvas, onSoft);
                const grade = wcagGrade(minRatio);
                return (
                  <tr key={tool.slug}>
                    <td className="py-3 px-4 font-medium text-ink">
                      {tool.name} <span className="font-mono text-xs text-ink-2">(--p-ink)</span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className="inline-flex items-center px-3 py-1 rounded-[10px] font-medium text-xs"
                        style={{ color: tool.inkColor, backgroundColor: tool.softColor }}
                      >
                        Learn more
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-ink-2">
                      {tool.inkColor} / {tool.softColor}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs font-medium tabular-nums text-ink">
                      {onSoft.toFixed(2)}:1 <span className="text-ink-2">({onCanvas.toFixed(2)} canvas)</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="inline-flex px-2 py-0.5 rounded-[10px] bg-success-bg text-success font-mono text-[11px] font-medium">
                        {grade}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
