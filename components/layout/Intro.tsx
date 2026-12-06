"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * First-visit brand intro (≤600 ms draw-in, then a 300 ms fade).
 * Shown only when the boot script sets html[data-intro] (first visit this session, motion allowed).
 * Pure CSS, never blocks input (pointer-events: none), no layout shift (fixed).
 * html[data-intro] also delays [data-enter] entrances by 560 ms (components.css) so the first page's hero
 * waits for the intro. The flag is cleared on the first client-side route change (language switch included);
 * otherwise every later page would wait for an intro that already ran.
 */
export function Intro() {
  const pathname = usePathname();
  const firstPath = useRef(pathname);
  useLayoutEffect(() => {
    if (pathname !== firstPath.current) delete document.documentElement.dataset.intro;
  }, [pathname]);
  return (
    <div className="intro" aria-hidden>
      <svg viewBox="0 0 320 60" className="intro-mark">
        <text x="160" y="40" textAnchor="middle" fontFamily="var(--ff-display)" fontSize="30" letterSpacing="5" className="intro-text">
          MOSCOW COLORS
        </text>
        <line x1="110" y1="52" x2="210" y2="52" className="intro-line" />
      </svg>
    </div>
  );
}
