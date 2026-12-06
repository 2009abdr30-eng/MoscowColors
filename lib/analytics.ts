"use client";

type Props = Record<string, string | number | boolean | undefined>;
declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Props }) => void;
    va?: (event: "event", props: { name: string; data?: Props }) => void;
  }
}

/**
 * Privacy-friendly analytics placeholder. No cookies, no consent banner needed.
 * Works with Plausible (window.plausible) or Vercel Analytics (window.va) if either is installed.
 * With neither, events are dropped (and logged in development).
 */
export function track(event: "book_click", props: Props) {
  if (typeof window === "undefined") return;
  try {
    window.plausible?.(event, { props });
    window.va?.("event", { name: event, data: props });
    if (process.env.NODE_ENV === "development") console.info("[analytics]", event, props);
  } catch {
    /* never let analytics break a booking tap */
  }
}
