import type { Locale } from "@/i18n/routing";
import type { Service } from "@/lib/content";
import { Picture } from "./Picture";
import { BrandArt, type ArtVariant } from "./BrandArt";

/**
 * Resolves a service's `image` field: an image id ("ig-01", "svc-massage"), "huffs:before-after-res_2" (real photo)
 * or "art:<variant>" (brand art). "svc-*" images are generated stand-ins; Picture marks them data-placeholder.
 */
export function ServiceMedia({ service, locale, sizes, className = "", priority = false }: { service: Service; locale: Locale; sizes: string; className?: string; priority?: boolean }) {
  const src = service.image;
  if (src.startsWith("art:")) return <BrandArt variant={src.slice(4) as ArtVariant} className={className} />;
  const id = src === "huffs:before-after-res_2" ? "ba-2-after" : src.replace(/^huffs:/, "");
  return <Picture id={id} locale={locale} sizes={sizes} className={`media-fill ${className}`} priority={priority} position={service.imageFocus} />;
}
