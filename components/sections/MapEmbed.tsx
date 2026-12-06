import { useTranslations } from "next-intl";

/**
 * The branch's live Google map, shown straight away on every screen size (the owner asked for no click-to-load step,
 * 6 December 2026). `loading="lazy"` keeps it from loading until the visitor scrolls near it, so it never slows the
 * first view; until it arrives the frame shows the surface colour.
 */
export function MapEmbed({ lat, lng, branchName }: { lat: number; lng: number; branchName: string }) {
  const t = useTranslations();
  const src = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
  return (
    <div className="map">
      <iframe
        src={src}
        title={t("branches.mapTitle", { branch: branchName })}
        loading="lazy"
        referrerPolicy="no-referrer-when-downgrade"
        allowFullScreen
      />
    </div>
  );
}
