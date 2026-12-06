"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import type { Review } from "@/lib/content";
import { ReviewCard } from "./ReviewCard";

/** Every review, filterable by treatment. Static columns, no motion beyond the chips' press. */
export function ReviewsWall({ reviews, filters }: { reviews: Review[]; filters: { id: string; label: string }[] }) {
  const t = useTranslations();
  const [filter, setFilter] = useState("all");
  const list = filter === "all" ? reviews : reviews.filter((r) => r.tags.includes(filter) || (filter === "massage" && r.tags.includes("scalp")));
  return (
    <div className="reviews-ui">
      <div className="chips" role="group" aria-label={t("reviews.filterLabel")}>
        {filters.map((f) => (
          <button key={f.id} type="button" className="chip" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{t("reviews.count", { count: list.length })}</p>
      <ul className="wall" role="list">
        {list.map((r) => (
          <li key={r.id}><ReviewCard r={r} localGuide={t("reviews.localGuide")} source={t("reviews.fromGoogle")} /></li>
        ))}
      </ul>
    </div>
  );
}
