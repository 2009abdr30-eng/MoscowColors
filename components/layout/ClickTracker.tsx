"use client";

import { useEffect } from "react";
import { useLocale } from "next-intl";
import { track } from "@/lib/analytics";

/**
 * One delegated listener for server-rendered booking links marked data-track="call" | "whatsapp"
 * (the /book cards). Client buttons (BookButtons, nav, tab bar) call track() themselves.
 */
export function ClickTracker() {
  const locale = useLocale();
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest<HTMLElement>("[data-track]");
      if (!el) return;
      track("book_click", { method: el.dataset.track, service: el.dataset.service ?? "general", branch: el.dataset.branch ?? "any", lang: locale, from: location.pathname });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [locale]);
  return null;
}
