/**
 * Brand-made placeholder art (no stock people). Every instance carries data-placeholder="<variant>"
 * so it is easy to find and replace with a real photograph later.
 */
export type ArtVariant = "mesh-jade" | "mesh-blush" | "mesh-linen" | "mesh-champagne" | "mesh-plum" | "lip-swatches" | "caustics" | "hammam";

export function BrandArt({ variant, className = "", label }: { variant: ArtVariant; className?: string; label?: string }) {
  const a11y = label ? { role: "img" as const, "aria-label": label } : { "aria-hidden": true as const };
  if (variant === "lip-swatches") {
    return (
      <div className={`art art-lips ${className}`} data-placeholder={variant} {...a11y}>
        {["#E8A79C", "#D98A84", "#C46F72", "#B65A63", "#9E4655", "#E3B6A6"].map((c, i) => (
          <span key={c} className="art-swatch" style={{ ["--c" as string]: c, ["--i" as string]: i }} />
        ))}
      </div>
    );
  }
  if (variant === "caustics") {
    // Water light: grey noise → luminance as alpha → thin bands just either side of mid-grey (where fractal noise
    // spends most of its range) = a net of white ridges, screened over jade.
    return (
      <div className={`art art-caustics ${className}`} data-placeholder={variant} {...a11y}>
        <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <filter id="mc-caustic" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.011 0.017" numOctaves="3" seed="7" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.33 0.33 0.33 0 0" result="w" />
            <feComponentTransfer in="w">
              <feFuncA type="table" tableValues="0 0 0 0 0 0 0 0 0.05 0.85 0.08 0.75 0.05 0 0 0 0 0 0 0 0" />
            </feComponentTransfer>
            <feGaussianBlur stdDeviation="1.3" />
          </filter>
          <rect width="400" height="400" filter="url(#mc-caustic)" />
        </svg>
      </div>
    );
  }
  if (variant === "hammam") {
    // A horseshoe arch glowing with steam, a copper bowl at its foot: the Moroccan bath, drawn.
    return (
      <div className={`art art-hammam ${className}`} data-placeholder={variant} {...a11y}>
        <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" aria-hidden>
          <defs>
            <linearGradient id="hm-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#EEE5DB" />
              <stop offset="1" stopColor="#E9CFC7" />
            </linearGradient>
            <linearGradient id="hm-room" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#7E9C91" />
              <stop offset="0.65" stopColor="#5F8277" />
              <stop offset="1" stopColor="#3E5D53" />
            </linearGradient>
            <radialGradient id="hm-light" cx="0.5" cy="0.3" r="0.55">
              <stop offset="0" stopColor="#F7F3EE" stopOpacity="0.85" />
              <stop offset="1" stopColor="#F7F3EE" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="hm-bowl" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#C9AE85" />
              <stop offset="1" stopColor="#755E3B" />
            </linearGradient>
            <filter id="hm-steam" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="16" /></filter>
          </defs>
          <rect width="400" height="400" fill="url(#hm-bg)" />
          {/* Drawn inside y 60–345 / x 30–370, the area a slice crop keeps from 4:3 to 4:4.4 frames. */}
          <path d="M128 400V204a90 90 0 1 1 144 0V400Z" fill="none" stroke="#A78F6C" strokeOpacity="0.6" strokeWidth="1.2" />
          <path d="M136 400V198a80 80 0 1 1 128 0V400Z" fill="url(#hm-room)" />
          <path d="M136 400V198a80 80 0 1 1 128 0V400Z" fill="url(#hm-light)" />
          <g filter="url(#hm-steam)" fill="#F7F3EE">
            <ellipse cx="176" cy="286" rx="58" ry="28" opacity="0.55" />
            <ellipse cx="228" cy="246" rx="44" ry="24" opacity="0.45" />
            <ellipse cx="198" cy="196" rx="34" ry="18" opacity="0.35" />
          </g>
          <ellipse cx="200" cy="326" rx="42" ry="11" fill="url(#hm-bowl)" />
          <ellipse cx="200" cy="322" rx="37" ry="6.5" fill="#E8D7BC" opacity="0.8" />
          <rect x="0" y="338" width="400" height="62" fill="#E3D5C6" opacity="0.55" />
        </svg>
      </div>
    );
  }
  return <div className={`art art-${variant} ${className}`} data-placeholder={variant} {...a11y} />;
}
