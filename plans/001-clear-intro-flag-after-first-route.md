# 001 — Clear the intro flag after the first route change

- **Status**: DONE (2026-12-05)
- **Commit**: no git; audited 2026-12-05
- **Severity**: HIGH
- **Category**: Purpose & frequency (entrance timing on every navigation)
- **Estimated scope**: 1 file (`components/layout/Intro.tsx`), about 10 lines

## Problem

On a visitor's first page of the session the boot script sets `html[data-intro]` so the hero waits for the brand intro to finish. Nothing ever removes that attribute. The `<html>` element survives client-side navigation (Next.js App Router keeps the layout), so every page the visitor opens afterwards still matches the intro rule and its whole page-hero entrance waits an extra 440 ms for an intro that already ended.

`app/[locale]/layout.tsx:55` — current (boot script, sets the flag, never clears it):

```js
if(!sessionStorage.getItem('mc-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='1';sessionStorage.setItem('mc-intro','1')}
```

`app/components.css:35-38` — current (the delay the flag switches on):

```css
/* the hero waits for the intro to clear */
@media (prefers-reduced-motion: no-preference) {
  html[data-intro] [data-enter] > * { animation-delay: calc(var(--i, 0) * 70ms + 560ms); }
}
```

`app/globals.css:445-450` — current (the normal entrance):

```css
@media (prefers-reduced-motion: no-preference) {
  [data-enter] > * {
    animation: enter 900ms var(--ease-ios) both;
    animation-delay: calc(var(--i, 0) * 70ms + 120ms);
  }
}
```

`[data-enter]` is used by the home hero (`components/sections/Hero.tsx:21,35`), every inner page hero (`components/layout/PageHero.tsx:35`), the HUFFS page (`app/[locale]/huffs/page.tsx:40`) and every treatment page (`app/[locale]/services/[slug]/page.tsx:61`). On a treatment page the Book Now / WhatsApp row is child `--i: 5`, so after any client navigation it starts at 910 ms instead of 470 ms and settles at about 1.8 s. The site feels slow on exactly the flow that matters: home, then a treatment, then booking.

`components/layout/Intro.tsx` — current (whole file, server component):

```tsx
/**
 * First-visit brand intro (≤600 ms draw-in, then a 300 ms fade).
 * Shown only when the boot script sets html[data-intro] (first visit this session, motion allowed).
 * Pure CSS, never blocks input (pointer-events: none), no layout shift (fixed).
 */
export function Intro() {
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
```

## Target

`html[data-intro]` applies only to the page the intro played on. On the first client-side route change it is removed, so every later page uses the normal `calc(var(--i, 0) * 70ms + 120ms)` delay. The intro, its CSS, the 560 ms first-page delay and the 900 ms entrance stay exactly as they are.

Remove it in a layout effect, before the new page's first style pass, so the new page's animations start with the correct delay. Even if one frame slipped through, the new elements are still inside their delay phase (`fill-mode: both` keeps them at the `from` frame), so nothing jumps.

## Repo conventions to follow

- Route-change effects already use `usePathname` from `@/i18n/navigation` (locale-free path): see `components/layout/SmoothScroll.tsx:11` and `:36-39`.
- Client components start with `"use client";` and import hooks from `react` (see `components/layout/ScrollEdge.tsx:1-3`).
- The home page JS budget is 180 KB gzip (currently 163.9 KB). This change adds well under 1 KB. Add no dependency.

## Steps

1. Replace the whole of `components/layout/Intro.tsx` with:

```tsx
"use client";

import { useLayoutEffect, useRef } from "react";
import { usePathname } from "@/i18n/navigation";

/**
 * First-visit brand intro (≤600 ms draw-in, then a 300 ms fade).
 * Shown only when the boot script sets html[data-intro] (first visit this session, motion allowed).
 * Pure CSS, never blocks input (pointer-events: none), no layout shift (fixed).
 * html[data-intro] also delays [data-enter] entrances by 560 ms (components.css) so the first page's hero
 * waits for the intro. The flag is cleared on the first client-side route change; otherwise every later
 * page would wait for an intro that already ran.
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
```

2. Leave `app/[locale]/layout.tsx` (it already renders `<Intro />` at line 88), `app/components.css` and `app/globals.css` unchanged.

## Boundaries

- Do NOT touch the boot script, the intro keyframes, the 560 ms / 120 ms / 70 ms / 900 ms values or `--ease-ios`.
- Do NOT clear the flag on a timer or on `animationend`: the home hero is still animating when the intro ends (until about 1.8 s), and changing `animation-delay` on a running animation makes it jump.
- Do NOT change markup other than the file above. Do NOT add dependencies.
- If `Intro.tsx` does not match the "current" excerpt above, STOP and report instead of improvising.

## Verification

- **Mechanical**: `pnpm lint` (runs `tsc --noEmit`) passes. `pnpm build` succeeds. `pnpm qa:budget` keeps the home page under 180 KB gzip.
- **Feel check** (desktop Chrome or Edge, motion allowed):
  - DevTools → Application → Session Storage: delete `mc-intro`, then reload `/en`. The intro plays and the hero enters after it, exactly as before.
  - Elements panel: `<html>` has `data-intro="1"`. Click a Signature card or any treatment link. On the treatment page `<html>` no longer has `data-intro`.
  - On that treatment page the breadcrumb starts fading in at about 120 ms and the Book Now row at about 470 ms. In the Animations panel, the `enter` animations show delays of 120, 190, 260, 330, 400, 470, 540 ms (not 560 + …).
  - Set Animations playback to 10% and navigate again: no hero element jumps or restarts mid-fade.
  - Reload the page (full load, same session): no intro, no extra delay (the boot script sees `mc-intro`).
  - Turn on `prefers-reduced-motion: reduce` (Rendering panel), clear `mc-intro`, reload: no intro, entrances use the short `fade`, nothing changes from before.
- **RTL check**: repeat the first three checks on `/ar` (home, then an Arabic treatment page). Same delays; the intro wordmark stays a left-to-right Latin wipe.
- **Done when**: after the first client navigation `<html>` has no `data-intro`, later page heroes use the 120 ms base delay, and the first page's intro and hero are unchanged.
