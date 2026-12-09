interface DynastyEmblemProps {
  size?: number;
  animated?: boolean;
  className?: string;
}

export function DynastyEmblem({
  size = 28,
  animated = true,
  className = "",
}: DynastyEmblemProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="cd-silver-crest" x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#F4F3EF" />
          <stop offset="55%" stopColor="#AAB7C8" />
          <stop offset="100%" stopColor="#315D91" />
        </linearGradient>
        <linearGradient id="cd-gold-axis" x1="32" y1="10" x2="32" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C8A96B" />
          <stop offset="100%" stopColor="#C8A96B" stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* Outer celestial orbital ring */}
      <g className={animated ? "origin-center cd-orbital-slow" : undefined}>
        <circle
          cx="32"
          cy="32"
          r="27"
          stroke="url(#cd-silver-crest)"
          strokeWidth="1"
          strokeOpacity="0.45"
          strokeDasharray="6 4"
        />
      </g>

      {/* Sovereign faceted diamond arch */}
      <path
        d="M32 9L50 28L32 53L14 28L32 9Z"
        stroke="url(#cd-silver-crest)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />

      {/* Horizon cloud planes */}
      <path
        d="M11 33H53"
        stroke="#AAB7C8"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      <path
        d="M19 39H45"
        stroke="url(#cd-gold-axis)"
        strokeWidth="1.2"
      />

      {/* Zenith gold keystone */}
      <path
        d="M32 17L38 28L32 33L26 28L32 17Z"
        stroke="#C8A96B"
        strokeWidth="1.2"
        fill="#C8A96B"
        fillOpacity="0.14"
      />
    </svg>
  );
}
