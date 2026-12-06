import type { CSSProperties } from "react";

/**
 * The owner's logo (image "logo": assets/raw/user-provided/logo-moscow-colors-round.png, a 1340 px square the owner
 * cut to sit in a circle) on a white disc inside a gold ring. The square fills the disc inside the ring, exactly as
 * supplied (no crop, no re-centring); its artwork reaches 92% of the square's width, so it clears the ring.
 * The image data comes in as a prop (`logoFor()` in lib/content.ts) because the nav is a client component:
 * importing lib/content here would ship Zod and every content file to the browser (about 55 KB gzip).
 * With `alt` the image names the brand (where nothing else on screen does); without it, it is decorative because the
 * wordmark text beside it says the name.
 */
export type LogoImage = { width: number; height: number; widths: number[]; alt?: string };

export function LogoBadge({ logo, size = 48, className = "" }: { logo: LogoImage; size?: number; className?: string }) {
  const { width, height, widths, alt = "" } = logo;
  const set = (ext: string) => widths.map((w) => `/img/logo-${w}.${ext} ${w}w`).join(", ");
  const sizes = `${size}px`;
  return (
    <span className={`logo-badge ${className}`} style={{ "--d": `${size}px` } as CSSProperties}>
      <picture>
        <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
        <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
        <img src={`/img/logo-${widths[0]}.webp`} alt={alt} width={width} height={height} sizes={sizes} decoding="async" />
      </picture>
    </span>
  );
}

export function Wordmark({ logo, compact = false, logoSize = 48 }: { logo: LogoImage; compact?: boolean; logoSize?: number }) {
  return (
    <span className="wordmark" data-compact={compact || undefined}>
      <LogoBadge className="wordmark-mark" logo={logo} size={logoSize} />
      <span className="wordmark-text">
        <span className="wordmark-name">Moscow Colors</span>
        <span className="wordmark-sub">Beauty Lounge &amp; Spa</span>
      </span>
    </span>
  );
}
