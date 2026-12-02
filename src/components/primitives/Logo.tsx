import type { SVGProps } from 'react';

export interface LogoProps extends SVGProps<SVGSVGElement> {
  inverted?: boolean;
  height?: number;
}

/**
 * Kinvai wordmark: lowercase "kinvai" in Geist Variable 650 with #FF5B1F accent dot.
 */
export function Logo({ inverted = false, height = 22, className = '', ...rest }: LogoProps) {
  const wordFill = inverted ? '#F5F5F3' : 'currentColor';
  const width = Math.round((height / 24) * 72);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 72 24"
      width={width}
      height={height}
      role="img"
      aria-label="Kinvai"
      className={`inline-block shrink-0 text-ink ${className}`}
      {...rest}
    >
      <text
        x="0"
        y="19"
        fill={wordFill}
        fontFamily="'Geist Variable', -apple-system, BlinkMacSystemFont, sans-serif"
        fontWeight="650"
        fontSize="21"
        letterSpacing="-0.04em"
      >
        kinvai
      </text>
      <circle cx="64.5" cy="17.2" r="2.2" fill="var(--accent)" />
    </svg>
  );
}
