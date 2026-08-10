// src/components/DotlibLogo.tsx
// Dotlib brand mark: a minimal, developer-oriented "terminal prompt" glyph
// (a chevron with a cursor underscore) inside a rounded tile. Colors are
// driven by the theme CSS variables so it adapts to light/dark automatically.
interface DotlibLogoProps {
  size?: number;
  className?: string;
  /** Renders the glyph without the surrounding tile (useful inline). */
  bare?: boolean;
}

export function DotlibLogo({ size = 28, className, bare = false }: DotlibLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      role="img"
      aria-label="Dotlib logo"
    >
      {!bare && (
        <rect
          x="2.5"
          y="2.5"
          width="43"
          height="43"
          rx="11"
          fill="var(--logo-tile, var(--bg-elevated))"
          stroke="var(--logo-border, var(--border))"
          strokeWidth="1.5"
        />
      )}
      <path
        d="M19 31 L30 24 L19 17"
        stroke="var(--accent)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="31"
        y="22.4"
        width="7.5"
        height="3.6"
        rx="1.8"
        fill="var(--accent)"
      />
    </svg>
  );
}
