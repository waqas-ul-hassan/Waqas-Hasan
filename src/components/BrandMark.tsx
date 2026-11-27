interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  showMonogram?: boolean;
  align?: 'left' | 'center';
  inverted?: boolean;
  className?: string;
}

/**
 * Brand Studio (Created by Waqas) signature editorial identity:
 * Intertwined BS monogram in Deep Botanical Emerald (#0F3D2E) & Charcoal (#141414)
 * paired with high-contrast serif BRAND and wide-tracked sans STUDIO.
 */
export function BrandMark({
  size = 'md',
  showMonogram = true,
  align = 'left',
  inverted = false,
  className = '',
}: BrandMarkProps) {
  const monogramDim = size === 'sm' ? 30 : size === 'lg' ? 52 : 36;
  const wordmarkSize =
    size === 'sm'
      ? 'text-[17px]'
      : size === 'lg'
        ? 'text-[34px] sm:text-[42px]'
        : 'text-[20px] sm:text-[22px]';
  const subSize =
    size === 'sm'
      ? 'text-[8.5px] tracking-[0.34em]'
      : size === 'lg'
        ? 'text-[10.5px] sm:text-[11.5px] tracking-[0.44em]'
        : 'text-[9px] tracking-[0.38em]';

  const emerald = inverted ? '#ECF3F0' : '#0F3D2E';
  const ink = inverted ? '#FFFFFF' : '#141414';
  const subColor = inverted ? 'text-[#ECF3F0]/85' : 'text-[#0F3D2E]';

  return (
    <span
      className={`inline-flex ${
        align === 'center' ? 'flex-col items-center text-center gap-2.5' : 'items-center gap-2.5'
      } select-none ${className}`}
    >
      {showMonogram && (
        <svg
          width={monogramDim}
          height={monogramDim}
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="shrink-0"
        >
          <rect
            x="2.5"
            y="2.5"
            width="59"
            height="59"
            fill={inverted ? 'rgba(236,243,240,0.08)' : '#ECF3F0'}
            stroke={emerald}
            strokeOpacity="0.55"
            strokeWidth="1.4"
          />
          <rect
            x="6.5"
            y="6.5"
            width="51"
            height="51"
            stroke={emerald}
            strokeOpacity="0.22"
            strokeWidth="0.9"
          />
          {/* Crisp Architectural B (Emerald) */}
          <path
            d="M15 46V18H25.5C30.2 18 33 20.3 33 24.1C33 27.1 31.1 29.2 28.2 30.1C31.7 30.9 34 33.4 34 37.2C34 42.3 30.4 46 24.4 46H15Z"
            stroke={emerald}
            strokeWidth="2.3"
            strokeLinejoin="miter"
          />
          <path
            d="M15 30.6H24.6"
            stroke={emerald}
            strokeWidth="1.9"
          />
          {/* Intertwined Editorial S (Charcoal) */}
          <path
            d="M49 23.2C47.8 20.1 45 18.4 41.4 18.4C37.2 18.4 34.4 20.8 34.4 24.2C34.4 27.6 37.1 29.3 41.6 30.6C46.3 32 49.4 34.1 49.4 38.4C49.4 43 45.7 46 40.6 46C36.5 46 33.4 44 32 40.6"
            stroke={ink}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
        </svg>
      )}
      <span className={`flex flex-col leading-none ${align === 'center' ? 'items-center' : ''}`}>
        <span
          className={`font-serif font-medium tracking-[0.22em] uppercase ${wordmarkSize}`}
          style={{ color: ink }}
        >
          BRAND
        </span>
        <span className={`font-sans uppercase mt-1 font-semibold ${subSize} ${subColor}`}>
          STUDIO
        </span>
      </span>
    </span>
  );
}
