# Animation plans

Written by a read-only animation audit (improve-animations skill) on 2026-12-05. The project is not a git repository, so plans carry "no git; audited 2026-12-05" instead of a commit stamp. Each plan is self-contained and written for an executor with no prior context.

Settled decisions in `DECISIONS.md` were respected and are not planned against: no GSAP or Motion library (JS budget), the hero caustics shader and its lazy start, Lenis on fine-pointer desktops only, the HUFFS story's colour focus, and the marquee pausing on focus.

| # | Plan | Severity | Status |
| --- | --- | --- | --- |
| 001 | [Clear the intro flag after the first route change](001-clear-intro-flag-after-first-route.md) | HIGH | DONE |
| 002 | [Magnetic Book Now: compose with press, stop double-easing, cap the pull](002-magnetic-book-now-translate-and-clamp.md) | HIGH | DONE |
| 003 | [Segmented thumb: 250 ms, no hydration slide in RTL, reduced motion](003-segmented-thumb-budget-rtl-reduced.md) | HIGH | DONE |
| 004 | [Re-render nav and tab bar only when their scroll state flips](004-scroll-state-booleans.md) | MEDIUM | DONE |
| 005 | [Motion polish bundle: keyframe end states, view-transition timing, press scales, chrome durations](005-motion-polish-bundle.md) | LOW | DONE (A changed, see below) |

## Recommended order

1. **001**: one file, removes 440 ms of dead wait from every page after the first.
2. **002**: one function, restores press feedback on the main CTA and stops it overlapping its neighbours.
3. **003**: the most-clicked control on the home page, plus an Arabic-only load glitch.
4. **004**: confirm with the profiler before and after.
5. **005**: last, because it touches lines near 003's edit in `app/globals.css`. Match edits by quoted text, not line number.

## Dependencies

- None of the plans depends on another. They can run in any order.
- 003 and 005 both edit `app/globals.css` (003 around `.seg-thumb`; 005 further down). Running 003 first shifts 005's line numbers by 5, which is why 005 says to match by text.
- 001 and 005 both touch the first-visit intro, in different files (001: `components/layout/Intro.tsx`; 005: one easing in `app/components.css`). They do not conflict.
- 002 relies on `.btn:active { transform: scale(0.97); … }` (`app/globals.css:315`) staying as it is. No plan changes it.
- After each plan, run `pnpm lint` and `pnpm build`. After 001, also run `pnpm qa:budget` (it adds a small client component; the home page must stay under 180 KB gzip).

## Not planned (see the audit summary)

- The theme switch fades only `body` (`app/globals.css:109`) while every surface snaps. Fixing it is paired with an optional theme crossfade (`document.startViewTransition`), which is the owner's call. **Done 2026-12-06, see below.**
- Feel-only questions (the per-navigation entrance length, the 700 ms image zoom on card hover) need a person to judge in the browser before anyone plans them.

## Applied 2026-12-05

All five plans are applied. One change from the plans:

- **005 A.** A keyframe list without a `to` frame, filled with `both`, still holds `filter: blur(0px)` in Chromium (the value interpolates to `none`'s identity function, not to `none`). Only the hero children that hold glass now use `animation-fill-mode: backwards` (`[data-enter] > :has(.glass)`), so their filter is `none` once the entrance ends. Switching every child to `backwards` moved Lighthouse's mobile LCP from about 1.1 s to 4.5 s: releasing the filter repaints the heading, and Chrome logs the LCP at that repaint. `reveal-focus` keeps the `from`-only keyframe; its headings hold no glass.
- **001** uses `usePathname` from `next/navigation` (full path, locale included) rather than `@/i18n/navigation`, so switching language also clears the flag.

Browser checks (Edge, production build): first page flagged, flag gone after a client navigation, treatment-page entrance delays 120–540 ms; Book Now `translate` within ±6 px and presses to `matrix(0.97 …)`; no thumb transition on load in EN and AR at 1280 and 390 px, 250 ms on click, none with reduced motion; nav condenses and the phone tab bar compacts and expands; hero children that hold glass end with `filter: none`, and observed LCP stays on the first paint; the skip link has no transition.


## Added 2026-12-06 (owner's go-ahead, no plan files)

The three optional additions from the audit, written straight into the code:

- **Theme crossfade.** `components/layout/GlassControls.tsx` wraps the theme change in `document.startViewTransition` (skipped without support or with reduced motion). The `body` colour transition in `app/globals.css` is removed. While `html[data-theme-switch]` is set, the footer theme control has `view-transition-name: theme-switch` (old image hidden, new shown live without animation), and `transition: none !important` applies to everything except `.glass-controls .seg-thumb`.
- **FAQ height.** `app/components.css`: `.faq-item::details-content` transitions `block-size` and `content-visibility` (allow-discrete) over 260 ms on `--ease-out`, inside `@supports (interpolate-size: allow-keywords)` and `prefers-reduced-motion: no-preference`.
- **Reviews filter fade.** `components/sections/ReviewsMarquee.tsx` sets `data-swap` on the marquee after the first chip press; `app/components.css` fades `.marquee[data-swap]` in from `@starting-style` (opacity 0, 200 ms).

Browser checks (Edge, production build, EN and AR at 1280 px, plus reduced motion): one view transition per theme click with the control lifted out, links at `0s` and the thumb at `0.25s` during the switch, the flag cleared after, rapid clicks end on the last choice with no console errors, `body` has no transition; FAQ height moves through intermediate values on open, on close and when a second answer closes the first, and snaps with reduced motion; reviews don't fade on load, fade from opacity 0 over 200 ms after a chip press, and don't fade with reduced motion. The five earlier plans' 20 checks still pass.
