interface NoiseOverlayProps {
  opacity?: number;
}

export function NoiseOverlay({ opacity = 0.015 }: NoiseOverlayProps) {
  return (
    <svg
      className="fixed inset-0 pointer-events-none"
      style={{
        zIndex: 200,
        opacity,
        mixBlendMode: "overlay" as const,
        width: "100%",
        height: "100%",
      }}
      aria-hidden="true"
    >
      <defs>
        <filter id="noise-filter">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="4"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="100%" height="100%" filter="url(#noise-filter)" />
    </svg>
  );
}
