"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { PinIcon } from "@/components/ui/Icons";

/** Google map that loads only when asked (privacy + performance). Until then: a styled, static placeholder. */
export function MapEmbed({ lat, lng, branchName }: { lat: number; lng: number; branchName: string }) {
  const t = useTranslations();
  const [on, setOn] = useState(false);
  const src = `https://maps.google.com/maps?q=${lat},${lng}&z=16&output=embed`;
  return (
    <div className="map" data-on={on || undefined}>
      {on ? (
        <iframe
          src={src}
          title={t("branches.mapTitle", { branch: branchName })}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <div className="map-placeholder" data-placeholder="map">
          <svg className="map-lines" viewBox="0 0 400 220" preserveAspectRatio="none" aria-hidden>
            <path d="M0 160 C 80 140, 120 60, 220 80 S 360 40, 400 70" />
            <path d="M0 60 C 90 90, 170 150, 260 140 S 360 190, 400 180" />
            <path d="M120 0 C 130 70, 150 140, 140 220" />
            <path d="M300 0 C 280 80, 310 150, 290 220" />
          </svg>
          <span className="map-pin" aria-hidden><PinIcon /></span>
          <button type="button" className="btn btn-glass glass btn-sm" onClick={() => setOn(true)}>
            {t("cta.showMap")}
          </button>
          <p className="meta map-note">{t("branches.mapConsent")}</p>
        </div>
      )}
    </div>
  );
}
