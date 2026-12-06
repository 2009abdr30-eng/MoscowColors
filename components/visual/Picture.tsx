import type { CSSProperties } from "react";
import { images } from "@/lib/content";
import type { Locale } from "@/i18n/routing";

type Props = {
  id: string;
  locale: Locale;
  sizes: string;
  className?: string;
  imgClassName?: string;
  priority?: boolean;
  alt?: string; // override; "" for decorative
  fit?: "cover" | "contain";
  position?: string; // object-position
  style?: CSSProperties;
};

/** <picture> with AVIF + WebP srcsets from scripts/process-images.mjs, blur placeholder and intrinsic size (no CLS). */
export function Picture({ id, locale, sizes, className = "", imgClassName = "", priority = false, alt, fit = "cover", position, style }: Props) {
  const img = images[id];
  if (!img) {
    if (process.env.NODE_ENV !== "production") console.warn(`Picture: unknown image "${id}"`);
    return null;
  }
  const set = (ext: string) => img.widths.map((w) => `/img/${id}-${w}.${ext} ${w}w`).join(", ");
  const largest = img.widths.at(-1);
  return (
    <picture className={className} style={style} data-placeholder={img.generated ? "generated-photo" : undefined}>
      <source type="image/avif" srcSet={set("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={set("webp")} sizes={sizes} />
      <img
        src={`/img/${id}-${largest}.webp`}
        alt={alt ?? img.alt[locale]}
        width={img.width}
        height={img.height}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        fetchPriority={priority ? "high" : "auto"}
        className={imgClassName}
        style={{
          objectFit: fit,
          objectPosition: position,
          backgroundColor: img.alpha ? undefined : img.color,
          backgroundImage: img.alpha ? undefined : `url("${img.blur}")`,
          backgroundSize: "cover",
        }}
      />
    </picture>
  );
}
