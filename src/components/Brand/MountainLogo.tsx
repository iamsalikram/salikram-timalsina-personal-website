interface MountainLogoProps {
  variant?: 'header' | 'footer';
  className?: string;
}

export function MountainLogo({ variant = 'header', className = 'h-9 w-16' }: MountainLogoProps) {
  const isFooter = variant === 'footer';

  return (
    <svg
      viewBox="0 0 120 62"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left dark/light mountain peak */}
      <path
        d="M8 52L34 18L47 34L62 11L92 52H8Z"
        className={isFooter ? 'fill-white/90' : 'fill-[#0B1E3D] dark:fill-white/95'}
      />
      {/* Right secondary peak */}
      <path
        d="M68 52L88 26L112 52H68Z"
        className={isFooter ? 'fill-white/75' : 'fill-[#132C54] dark:fill-white/75'}
      />
      {/* Shadow facets on peaks */}
      <path
        d="M34 18L42 42L22 52L8 52L34 18Z"
        className={isFooter ? 'fill-[#00132F]/35' : 'fill-[#071A3A]/40 dark:fill-[#040E21]/40'}
      />
      <path
        d="M62 11L67 44L47 34L62 11Z"
        className={isFooter ? 'fill-[#00132F]/25' : 'fill-[#071A3A]/30 dark:fill-[#040E21]/30'}
      />
      {/* Signature golden ridges & sweeping underline */}
      <path
        d="M34 18L45 31L62 11L76 32L88 26L104 46"
        stroke="#FFB900"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M4 54C28 45 58 47 115 55"
        stroke="#FFB900"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <path
        d="M20 48L36 33L49 44L64 26L81 46"
        stroke="#FFB900"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
