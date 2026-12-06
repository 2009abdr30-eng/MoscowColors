"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import type { Review } from "@/lib/content";
import { PauseIcon, PlayIcon } from "@/components/ui/Icons";
import { ReviewCard } from "./ReviewCard";

type Filter = { id: string; label: string };

/** Slow, pausable marquee of verbatim reviews with filter chips. Reduced motion → plain horizontal scroller. */
export function ReviewsMarquee({ reviews, filters }: { reviews: Review[]; filters: Filter[] }) {
  const t = useTranslations();
  const locale = useLocale();
  const [filter, setFilter] = useState("all");
  const [paused, setPaused] = useState(false);
  const [swapped, setSwapped] = useState(false); // after the first chip press the remounted list fades in
  const list = useMemo(
    () => (filter === "all" ? reviews : reviews.filter((r) => r.tags.includes(filter) || (filter === "massage" && r.tags.includes("scalp")))),
    [filter, reviews],
  );
  // Keep the loop long enough to read on wide screens.
  const loop = list.length < 4 ? [...list, ...list] : list;
  const dur = Math.max(40, loop.length * 11);

  return (
    <div className="reviews-ui">
      <div className="reviews-controls">
        <div className="chips" role="group" aria-label={t("reviews.filterLabel")}>
          {filters.map((f) => (
            <button key={f.id} type="button" className="chip" aria-pressed={filter === f.id} onClick={() => { setFilter(f.id); setSwapped(true); }}>
              {f.label}
            </button>
          ))}
        </div>
        <button type="button" className="chip chip-icon" onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? t("a11y.play") : t("a11y.pause")}>
          {paused ? <PlayIcon width={16} height={16} /> : <PauseIcon width={16} height={16} />}
        </button>
      </div>
      <p className="sr-only" aria-live="polite">{t("reviews.count", { count: list.length })}</p>
      <div className="marquee" role="region" tabIndex={0} aria-label={t("reviews.title")} data-paused={paused} data-swap={swapped ? "" : undefined} style={{ ["--dur" as string]: `${dur}s` }} dir={locale === "ar" ? "rtl" : "ltr"} key={filter}>
        <ul className="marquee-track" role="list">
          {loop.map((r, i) => (
            <li key={`${r.id}-${i}`}><ReviewCard r={r} localGuide={t("reviews.localGuide")} source={t("reviews.fromGoogle")} /></li>
          ))}
        </ul>
        <ul className="marquee-track" role="list" aria-hidden="true">
          {loop.map((r, i) => (
            <li key={`dup-${r.id}-${i}`}><ReviewCard r={r} localGuide={t("reviews.localGuide")} source={t("reviews.fromGoogle")} /></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
