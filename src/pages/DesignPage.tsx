import { DesignComponentsSection } from '../components/design/DesignComponentsSection';
import { DesignMotionLab } from '../components/design/DesignMotionLab';
import { DesignTokensSection } from '../components/design/DesignTokensSection';
import { DesignTypeAndContrastSection } from '../components/design/DesignTypeAndContrastSection';
import { GridBackdrop, SectionHeader } from '../components/primitives';
import { usePageMeta } from '../lib/seo/usePageMeta';

const ANCHORS = [
  { href: '#tokens', label: 'Tokens' },
  { href: '#typography', label: 'Typography' },
  { href: '#contrast', label: 'Contrast' },
  { href: '#components', label: 'Components' },
  { href: '#motion', label: 'Motion Lab' },
];

export function DesignPage() {
  usePageMeta({
    title: 'Design System — Kinvai Precision',
    description: 'Living specification for Kinvai Precision tokens, typography, contrast, components, and motion.',
    noindex: true,
  });

  return (
    <div className="relative">
      <section className="relative overflow-hidden border-b border-hairline bg-surface-2">
        <GridBackdrop fade="bottom" />
        <div className="kv-container relative z-10 py-14 md:py-20 space-y-8">
          <SectionHeader
            eyebrow="Living Spec · /docs/DESIGN.md"
            leadClause="Kinvai Precision."
            keyClause="One disciplined system."
            subtitle="Tokens, Geist variable typography, computed WCAG 2.1 contrast ratios, interactive primitives, and a reduced-motion lab."
            as="h1"
            size="display"
          />

          <nav aria-label="Design spec sections" className="flex flex-wrap gap-2">
            {ANCHORS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="inline-flex items-center min-h-[44px] md:min-h-[38px] px-4 rounded-full bg-surface border border-hairline text-sm font-medium text-ink hover:bg-sunken hover:border-hairline-strong transition-colors"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <div className="kv-container py-14 md:py-20 space-y-20">
        <DesignTokensSection />
        <DesignTypeAndContrastSection />
        <DesignComponentsSection />
        <DesignMotionLab />
      </div>
    </div>
  );
}
