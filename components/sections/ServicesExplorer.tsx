"use client";

import { startTransition, useState, ViewTransition, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Segmented } from "@/components/ui/Segmented";
import type { CategorySlug } from "@/lib/content";

type Cat = { slug: CategorySlug; label: string };

/**
 * Segmented control that swaps category grids.
 * The swap runs inside a React transition, so <ViewTransition> crossfades the outgoing grid
 * and lifts the incoming one in (classes panel-out / panel-in in components.css).
 * Browsers without the View Transitions API get an instant swap. Reduced motion: no animation.
 * The grids are server-rendered and passed in as `panels`, so this component stays tiny.
 */
export function ServicesExplorer({ cats, panels }: { cats: Cat[]; panels: Record<string, ReactNode> }) {
  const t = useTranslations("explorer");
  const [active, setActive] = useState<CategorySlug>(cats[0]!.slug);

  const change = (v: CategorySlug) => {
    if (v !== active) startTransition(() => setActive(v));
  };

  return (
    <div className="explorer">
      <Segmented<CategorySlug>
        mode="tabs"
        label={t("label")}
        value={active}
        onChange={change}
        items={cats.map((c) => ({ value: c.slug, label: c.label, id: `tab-${c.slug}`, controls: `panel-${c.slug}` }))}
        className="explorer-seg"
      />
      {cats.map((c) => (
        <div key={c.slug} id={`panel-${c.slug}`} role="tabpanel" aria-labelledby={`tab-${c.slug}`} hidden={c.slug !== active} tabIndex={0} className="explorer-panel">
          {c.slug === active && (
            <ViewTransition enter="panel-in" exit="panel-out" default="none">
              <div>{panels[c.slug]}</div>
            </ViewTransition>
          )}
        </div>
      ))}
    </div>
  );
}
