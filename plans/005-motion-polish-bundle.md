# 005 — Motion polish bundle: keyframe end states, view-transition timing, press scales, chrome durations

- **Status**: DONE (2026-12-05)
- **Commit**: no git; audited 2026-12-05
- **Severity**: LOW
- **Category**: Cohesion & tokens, Easing & duration, Physicality, Purpose & frequency
- **Estimated scope**: 2 files (`app/globals.css`, `app/components.css`), 10 one-line CSS edits

Line numbers below were taken before plans 003 and 004. If plan 003 has run, `globals.css` lines after 382 have moved down by 5. **Find each edit by its quoted text, not by its number.**

## Problem

Ten small deviations, all CSS-only, grouped because they share two files and the same kind of fix.

**A. The entrance keyframe leaves a filter on its elements forever.** `app/globals.css:454`, current:

```css
@keyframes enter { from { opacity: 0; transform: translateY(18px); filter: blur(6px); } to { opacity: 1; transform: none; filter: blur(0); } }
```

It runs with `animation: enter 900ms var(--ease-ios) both` (`globals.css:447`). The `both` fill keeps `filter: blur(0)` on every `[data-enter] > *` after the entrance ends. Any filter other than `none` turns the element into a backdrop root, so a Liquid Glass element nested inside it can only blur what is painted inside the wrapper, not the page behind. That affects the WhatsApp `.btn-glass` inside the hero's button wrapper (`components/sections/Hero.tsx:27-29`) and inside the treatment-page wrapper (`app/[locale]/services/[slug]/page.tsx:73-75`). The same pattern appears in `globals.css:442`:

```css
@keyframes reveal-focus { from { opacity: 0; filter: blur(10px); transform: translateY(14px); } to { opacity: 1; filter: blur(0); transform: none; } }
```

**B. The treatment-tab view transition runs past budget and hard-codes a token.** `app/components.css:381-382`, current:

```css
::view-transition-old(.panel-out) { animation: 160ms cubic-bezier(0.23, 1, 0.32, 1) both vt-out; }
::view-transition-new(.panel-in) { animation: 300ms cubic-bezier(0.23, 1, 0.32, 1) 40ms both vt-in; }
```

The new panel finishes at 340 ms, over the 300 ms UI budget for a control clicked repeatedly, and the curve is a hand-typed copy of `--ease-out` (`globals.css:35`).

**C. The card-to-detail morph hard-codes a token.** `app/globals.css:458`, current:

```css
::view-transition-group(.morph) { animation-duration: 460ms; animation-timing-function: cubic-bezier(0.32, 0.72, 0, 1); }
```

`cubic-bezier(0.32, 0.72, 0, 1)` is `--ease-ios` (`globals.css:36`). The 460 ms stays (a full-hero morph sits within the modal/drawer allowance).

**D. Press scales outside the subtle range.** `app/components.css:78` and `:138`, current:

```css
.nav-menu-btn:active { transform: scale(0.94); }
```
```css
  .tab:active { transform: scale(0.94); }
```

Press feedback should stay between 0.95 and 0.98. The target is `scale(0.97)`, matching `.btn:active` and `.chip:active`.

**E. Card press uses the slow hover timing.** `app/globals.css:393` and `:398`, current:

```css
.card-link { transition: transform 260ms var(--ease-out), box-shadow 260ms var(--ease-out), border-color 260ms ease; }
```
```css
.card-link:active { transform: scale(0.985); }
```

Press feedback should run in 100–160 ms. `.btn:active` already shortens its duration (`globals.css:315`). Cards do not, so a tap presses in over 260 ms.

**F. The phone tab bar's shrink is over budget.** `app/components.css:127`, current:

```css
    transition: transform 360ms var(--ease-ios);
```

This runs on every scroll-direction change on phones. UI animations stay under 300 ms.

**G. The skip link animates on a keyboard action.** `app/components.css:10-17`, current:

```css
.skip-link {
  position: fixed; top: 12px; inset-inline-start: 12px; z-index: 300;
  padding: 12px 18px; border-radius: 999px;
  background: var(--ink); color: var(--bg); font-weight: 600; font-size: var(--t-sm);
  transform: translateY(-160%);
  transition: transform 200ms var(--ease-out);
}
```

It slides in when the user presses Tab. Keyboard-initiated actions should not animate, and this one has no reduced-motion branch either.

**H. The intro exit uses a bare `ease`.** `app/components.css:27`, current:

```css
  animation: intro-out 300ms ease 520ms forwards;
```

Exits use ease-out. The repo token is `var(--ease-out)`.

## Target

| Edit | File | Result |
| --- | --- | --- |
| A1 | globals.css | `@keyframes enter { from { opacity: 0; transform: translateY(18px); filter: blur(6px); } }` |
| A2 | globals.css | `@keyframes reveal-focus { from { opacity: 0; filter: blur(10px); transform: translateY(14px); } }` |
| B1 | components.css | `::view-transition-old(.panel-out) { animation: 150ms var(--ease-out) both vt-out; }` |
| B2 | components.css | `::view-transition-new(.panel-in) { animation: 250ms var(--ease-out) both vt-in; }` |
| C | globals.css | `::view-transition-group(.morph) { animation-duration: 460ms; animation-timing-function: var(--ease-ios); }` |
| D1 | components.css | `.nav-menu-btn:active { transform: scale(0.97); }` |
| D2 | components.css | `  .tab:active { transform: scale(0.97); }` |
| E | globals.css | `.card-link:active { transform: scale(0.985); transition-duration: 160ms; }` |
| F | components.css | `    transition: transform 250ms var(--ease-ios);` |
| G | components.css | delete the line `  transition: transform 200ms var(--ease-out);` from `.skip-link` |
| H | components.css | `  animation: intro-out 300ms var(--ease-out) 520ms forwards;` |

Why A works: a keyframe list with no `to` frame ends on the element's own value (`opacity: 1`, `transform: none`, `filter: none`), so nothing is left behind after the fill. The repo's `fade` keyframe (`globals.css:455`, `@keyframes fade { from { opacity: 0; } }`) already uses this pattern. Visually nothing changes.

Why B and C can use `var()`: view-transition pseudo-elements inherit custom properties from `<html>`, where the `--ease-*` tokens are defined.

## Repo conventions to follow

- Easing tokens are defined in `app/globals.css:35-37` (inside `@theme inline`) and are emitted on `:root`: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-ios: cubic-bezier(0.32, 0.72, 0, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`. Use the token, never a copy.
- Exemplar of a fast press on a slower element: `globals.css:315`, `.btn:active { transform: scale(0.97); transition-duration: 100ms; }`.
- Exemplar of a `from`-only keyframe: `globals.css:455`.

## Steps

1. `app/globals.css`: replace the `@keyframes enter` line (A, current text above) with A1.
2. `app/globals.css`: replace the `@keyframes reveal-focus` line with A2.
3. `app/globals.css`: replace the `::view-transition-group(.morph)` line with C.
4. `app/globals.css`: replace `.card-link:active { transform: scale(0.985); }` with E.
5. `app/components.css`: replace the two `::view-transition-old(.panel-out)` / `::view-transition-new(.panel-in)` lines with B1 and B2. Leave `@keyframes vt-out` and `vt-in` (lines 383-384) unchanged.
6. `app/components.css`: replace `.nav-menu-btn:active { transform: scale(0.94); }` with D1.
7. `app/components.css`: inside the `@media (max-width: 767.98px)` block, replace `  .tab:active { transform: scale(0.94); }` with D2.
8. `app/components.css`: inside the same block, in `.tabbar`, replace `    transition: transform 360ms var(--ease-ios);` with F.
9. `app/components.css`: in `.skip-link`, delete the line `  transition: transform 200ms var(--ease-out);` (G). Keep `transform: translateY(-160%);` and `.skip-link:focus-visible { transform: none; }`.
10. `app/components.css`: in `html[data-intro] .intro`, replace the `animation:` line with H.

## Boundaries

- Only the ten lines named above change. Do NOT touch `@keyframes reveal-rise`, `reveal-wipe`, `fade`, `vt-out`, `vt-in`, `swap-in`, or any `animation-timeline` / `animation-range`.
- Do NOT change the 900 ms entrance, the 70 ms stagger, the 460 ms morph duration, the HUFFS story, the marquee or the shader.
- Do NOT change `.tabbar[data-compact]` values (`translateY(6px) scale(0.94)`): that is a state, not press feedback.
- Do NOT add dependencies or change markup.
- If any quoted line is not found, STOP and report instead of improvising.

## Verification

- **Mechanical**: `pnpm build` succeeds (it also runs the contrast and content checks). `grep -n "cubic-bezier" app/components.css` returns nothing, and `grep -n "cubic-bezier" app/globals.css` returns only the three token definitions and the `.seg-thumb` line.
- **Feel check**:
  - Home hero, desktop: after the entrance, select the wrapper `<div>` around Book Now / WhatsApp. In Computed styles, `filter` is `none` (before: `blur(0px)`). The WhatsApp glass button now frosts the hero background behind it. Compare a screenshot before and after: the colour behind the pill should look softened, not sharp.
  - The hero entrance and the section-heading reveals look identical to before at 10% playback in the Animations panel (same start frame, same end frame).
  - Treatment tabs: switch categories. The old grid fades out in 150 ms and the new one lifts in over 250 ms with no delay. At 10% playback, check that the two grids never show as a hard double image (the 4 px blur should mask the overlap). If they do, report it; do not add a delay back.
  - Signature card → treatment page: the image morph still takes 460 ms with the same curve.
  - Phone (375 px): tapping a tab-bar item or the menu button presses in slightly (0.97). Scroll direction changes shrink and expand the tab bar in a quarter second. Tapping a service card presses in quickly.
  - Keyboard: load any page and press Tab once. The skip link appears instantly at the top start corner.
  - First visit (clear `mc-intro` in Session Storage, reload): the intro fades out promptly, with no slow tail at the start of the fade.
  - With `prefers-reduced-motion: reduce`: view transitions stay off (existing rule), the skip link appears instantly, and the tab bar does not shrink.
- **RTL check**: on `/ar`, the skip link appears instantly at the top right (`inset-inline-start`), the tab bar and menu button press the same way, and the treatment tabs' panel swap lifts vertically (no horizontal motion to mirror).
- **Done when**: all ten edits are present, no hand-typed cubic-bezier remains outside the token definitions and `.seg-thumb`, and the hero wrapper's computed `filter` is `none` after the entrance.
