import {
  BookOpen,
  Box,
  Calculator,
  Dice5,
  FileSpreadsheet,
  Gauge,
  Hammer,
  KeyRound,
  Landmark,
  PieChart,
  Scissors,
  TrendingUp,
  Workflow,
  type LucideIcon,
} from 'lucide-react';
import { resolveToolSpec, type ToolGlyphName } from '../../lib/catalog/toolsSpec';

const GLYPH_MAP: Record<ToolGlyphName, LucideIcon> = {
  TrendingUp,
  Scissors,
  KeyRound,
  Gauge,
  Dice5,
  Hammer,
  PieChart,
  Calculator,
  FileSpreadsheet,
  Landmark,
  Workflow,
  BookOpen,
};

export interface AppIconProps {
  /** Product or tool slug (e.g. "runway", "prompt-vault") */
  slug?: string;
  /** Optional stored image URL; when absent, renders product colour + Lucide glyph */
  src?: string | null;
  alt?: string;
  /** Pixel dimension (e.g. 32, 40, 56, 64) */
  size?: number;
  glyph?: ToolGlyphName;
  color?: string;
  className?: string;
}

/**
 * Apple-style squircle app icon (border-radius: 22.37%).
 * Shows stored image when present; otherwise renders product --p colour + crisp Lucide glyph.
 */
export function AppIcon({
  slug,
  src,
  alt = '',
  size = 40,
  glyph,
  color,
  className = '',
}: AppIconProps) {
  const spec = resolveToolSpec(slug);
  const resolvedGlyphName = glyph ?? spec?.glyph;
  const IconComp = resolvedGlyphName ? GLYPH_MAP[resolvedGlyphName] : Box;
  const resolvedBg = color ?? spec?.color ?? '#1D1D1F';
  const iconPixelSize = Math.max(14, Math.round(size * 0.48));

  return (
    <span
      data-product={spec?.slug}
      style={{
        width: size,
        height: size,
        borderRadius: '22.37%',
        backgroundColor: src ? 'var(--sunken)' : resolvedBg,
      }}
      className={`relative inline-flex items-center justify-center shrink-0 overflow-hidden select-none shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_1px_2px_rgba(29,29,31,0.12)] ${className}`.trim()}
      aria-hidden={alt ? undefined : true}
    >
      {src ? (
        <img
          src={src}
          alt={alt}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover"
        />
      ) : (
        <IconComp
          size={iconPixelSize}
          strokeWidth={1.9}
          className="text-white"
          aria-hidden="true"
        />
      )}
    </span>
  );
}
