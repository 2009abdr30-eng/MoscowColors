"use client";

import { useEffect } from "react";
import { usePathname } from "@/i18n/navigation";

/**
 * Lenis smooth scroll on fine-pointer desktops only (off on touch, off with reduced motion).
 * Loaded lazily so it never weighs on first paint.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let lenis: import("lenis").default | null = null;
    let raf = 0;
    let cancelled = false;
    const onLock = (e: Event) => ((e as CustomEvent<boolean>).detail ? lenis?.stop() : lenis?.start());
    import("lenis").then(({ default: Lenis }) => {
      if (cancelled) return;
      lenis = new Lenis({ duration: 1.05, easing: (t) => 1 - Math.pow(1 - t, 3.2), smoothWheel: true, anchors: { offset: -96 } });
      (window as unknown as { __lenis?: unknown }).__lenis = lenis;
      const loop = (time: number) => { lenis?.raf(time); raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
      window.addEventListener("mc:scroll-lock", onLock);
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("mc:scroll-lock", onLock);
      lenis?.destroy();
    };
  }, []);

  // New page → top (Lenis keeps its own position otherwise).
  useEffect(() => {
    const l = (window as unknown as { __lenis?: { scrollTo: (y: number, o: object) => void } }).__lenis;
    l?.scrollTo(0, { immediate: true });
  }, [pathname]);
  return null;
}
