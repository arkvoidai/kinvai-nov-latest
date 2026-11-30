import type { SVGProps } from 'react';

export interface LogoProps extends SVGProps<SVGSVGElement> {
  inverted?: boolean;
  height?: number;
}

/**
 * Kinvai wordmark: precision lowercase "kinvai" in Plus Jakarta Sans 700,
 * dynamically adapting to Light and Dark themes via currentColor.
 */
export function Logo({ inverted = false, height = 22, className = '', ...rest }: LogoProps) {
  const wordFill = inverted ? '#F9F8F6' : 'currentColor';
  const width = Math.round((height / 24) * 74);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 74 24"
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
        fontFamily="'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif"
        fontWeight="700"
        fontSize="21.5"
        letterSpacing="-0.04em"
      >
        kinvai
      </text>
      <circle cx="66" cy="17.2" r="2.2" fill="var(--brand)" />
    </svg>
  );
}
