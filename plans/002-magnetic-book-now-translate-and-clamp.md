# 002 — Make the magnetic Book Now compose with its press, stop double-easing, cap the pull

- **Status**: DONE (2026-12-05)
- **Commit**: no git; audited 2026-12-05
- **Severity**: HIGH
- **Category**: Physicality & origin (press feedback) + Performance (spring re-smoothed by a CSS transition)
- **Estimated scope**: 1 file (`components/ui/hooks.ts`, function `useMagnetic`), about 6 changed lines

## Problem

The primary call-to-action, Book Now, has a magnetic pull on the home hero (`components/sections/Hero.tsx:28`, `<BookButtons size="lg" magnetic />`) and on every treatment page hero (`app/[locale]/services/[slug]/page.tsx:74`). It is enabled through `components/ui/BookButtons.tsx:26` (`useMagnetic(magnetic ? callRef : { current: null })`) and applies to desktops with a fine pointer only.

`components/ui/hooks.ts:47-77` — current:

```ts
export function useMagnetic(ref: RefObject<HTMLElement | null>, strength = 0.22, radius = 90) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let tx = 0, ty = 0, x = 0, y = 0, vx = 0, vy = 0, raf = 0, last = 0;
    const k = 300, c = 30; // stiffness / damping (~iOS default feel)
    const step = (t: number) => {
      const dt = Math.min(0.032, last ? (t - last) / 1000 : 0.016);
      last = t;
      const ax = -k * (x - tx) - c * vx, ay = -k * (y - ty) - c * vy;
      vx += ax * dt; vy += ay * dt; x += vx * dt; y += vy * dt;
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      if (Math.abs(x - tx) + Math.abs(y - ty) + Math.abs(vx) + Math.abs(vy) > 0.02) raf = requestAnimationFrame(step);
      else { raf = 0; last = 0; if (tx === 0 && ty === 0) el.style.transform = ""; }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const inside = Math.hypot(dx, dy) < radius + Math.max(r.width, r.height) / 2;
      tx = inside ? dx * strength : 0; ty = inside ? dy * strength : 0;
      kick();
    };
    const reset = () => { tx = 0; ty = 0; kick(); };
    window.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", reset);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", reset); el.style.transform = ""; };
  }, [ref, strength, radius]);
}
```

The button it moves is a `.btn`. `app/globals.css:310` and `:315` — current:

```css
  transition: transform 160ms var(--ease-out), background-color 200ms ease, color 200ms ease, border-color 200ms ease, box-shadow 200ms ease;
```
```css
.btn:active { transform: scale(0.97); transition-duration: 100ms; }
```

Three defects follow from writing the inline `transform`:

1. **No press feedback on the main CTA.** An inline `transform` beats the stylesheet's `.btn:active { transform: scale(0.97) }`. Whenever the pointer is near the button (which it always is when pressing it) the inline value is set, so the button never presses in.
2. **The spring is eased twice.** `.btn` transitions `transform` over 160 ms, so every spring frame starts a new 160 ms CSS transition toward the new value. The motion lags behind the pointer and the spring's velocity is smeared out.
3. **The pull is larger than the gaps around the button.** The pull starts at `radius + max(width, height) / 2` from the centre (90 + about 80 = about 170 px for the hero button) and moves the button by `distance × 0.22`, up to about 35 px. The gap to the WhatsApp button is 12 px (`app/components.css:195`, `.book-buttons { … gap: 12px; }`) and the gap to the lead paragraph above is 22 px (`app/components.css:293`, `.hero-copy { … gap: 22px; }`). Moving the pointer onto the WhatsApp button slides Book Now under it, and resting the pointer on the lead text pulls the button up over it.

## Target

- The hook writes the individual CSS `translate` property, not `transform`. `translate` is not in `.btn`'s transition list, so spring frames apply directly. Individual transform properties combine with `transform`, so `.btn:active { transform: scale(0.97) }` presses the button wherever the pull has put it.
- Each axis of the pull is clamped to ±6 px, half of the 12 px gap between the two booking buttons, so the CTA can never reach its neighbour or the text above it.
- Spring constants (`k = 300, c = 30`), `strength`, `radius`, the fine-pointer and reduced-motion gates stay unchanged.

## Repo conventions to follow

- The repo already uses individual transform properties wherever a `transform` is owned by something else. The header comment of `app/components.css:5-6` says "scale/translate/rotate properties where a transform is already owned by another animation". Exemplars: `app/components.css:298` (`.hero-explore svg … { transition: translate 220ms var(--ease-out); }`) and `app/components.css:463-464` (`.ba-knob` uses `scale`).
- Hooks write styles directly on the element (no inherited CSS variables). The doc comment at `hooks.ts:43-46` says so; keep it that way.

## Steps

1. In `components/ui/hooks.ts`, replace the doc comment above `useMagnetic` (lines 43-46) with:

```ts
/**
 * Magnetic pull toward the pointer, critically damped spring, interruptible.
 * Writes the individual `translate` property on the element (not `transform`), so it is not re-eased by
 * `.btn`'s `transition: transform` and it composes with `.btn:active { transform: scale(0.97) }`.
 * The pull is clamped to ±MAX_PULL px per axis: half the 12px gap in `.book-buttons`, so it never reaches a neighbour.
 */
```

2. Directly above `export function useMagnetic`, add:

```ts
const MAX_PULL = 6; // px, half of .book-buttons' 12px gap
```

3. Inside `step`, replace

```ts
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
```

with

```ts
      el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
```

4. In the same function, replace

```ts
      else { raf = 0; last = 0; if (tx === 0 && ty === 0) el.style.transform = ""; }
```

with

```ts
      else { raf = 0; last = 0; if (tx === 0 && ty === 0) el.style.translate = ""; }
```

5. Inside `onMove`, replace

```ts
      tx = inside ? dx * strength : 0; ty = inside ? dy * strength : 0;
```

with

```ts
      const clamp = (v: number) => Math.max(-MAX_PULL, Math.min(MAX_PULL, v));
      tx = inside ? clamp(dx * strength) : 0; ty = inside ? clamp(dy * strength) : 0;
```

6. In the cleanup `return () => { … }`, replace `el.style.transform = "";` with `el.style.translate = "";`.

## Boundaries

- Only `useMagnetic` in `components/ui/hooks.ts` changes. Do NOT touch `useSpecular`, `useScrollState`, `useReducedMotion`, `BookButtons.tsx`, or any CSS.
- Do NOT change `k`, `c`, `strength`, `radius`, or the two `matchMedia` gates.
- Do NOT add `translate` to `.btn`'s transition list.
- Do NOT add dependencies. Do NOT change markup.
- If the code does not match the "current" excerpt above, STOP and report instead of improvising.

## Verification

- **Mechanical**: `pnpm lint` passes. `pnpm build` succeeds.
- **Feel check** (desktop, mouse, motion allowed, `/en` home hero, then any `/en/services/<slug>` page):
  - Move the pointer slowly from the lead paragraph down onto Book Now: the button leans toward the pointer by at most 6 px and never overlaps the paragraph. Measure in DevTools: the button's inline style is `translate: …px …px` with both values between -6 and 6.
  - Move the pointer from Book Now across the WhatsApp button: Book Now never slides under WhatsApp, and at least 6 px of gap stays visible.
  - Press and hold Book Now: it visibly scales to 0.97 and springs back on release. The Elements panel shows `transform: scale(0.97)` from `.btn:active` combining with the inline `translate`.
  - In the Animations panel, while moving the pointer around the button, no CSS transition on `transform` is recorded for the button (before the fix there was one per frame).
  - Set the Animations playback to 10%: the button follows the spring smoothly, with no stair-stepping.
  - Toggle `prefers-reduced-motion: reduce` and reload: the button does not move (unchanged gate) and still presses to 0.97.
- **RTL check**: on `/ar` the two buttons are mirrored (WhatsApp sits to the left of Book Now). Repeat the first three checks: the pull follows the physical pointer direction and still never reaches WhatsApp or the lead text.
- **Done when**: `hooks.ts` contains no `style.transform` in `useMagnetic`, the pull is clamped to ±6 px, and Book Now presses to 0.97 on both the home and treatment heroes.
