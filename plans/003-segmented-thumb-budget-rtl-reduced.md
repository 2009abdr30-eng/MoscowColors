# 003 — Segmented thumb: fit the duration budget, stop the hydration slide in RTL, honour reduced motion

- **Status**: DONE (2026-12-05)
- **Commit**: no git; audited 2026-12-05
- **Severity**: HIGH
- **Category**: Easing & duration, plus Accessibility and RTL
- **Estimated scope**: 2 files (`app/globals.css`, `components/ui/Segmented.tsx`), about 15 lines

## Problem

`Segmented` is the iOS-style control behind the treatment category tabs on the home page (`components/sections/ServicesExplorer.tsx:27`), the Salon / At-home routine toggle (`components/huffs/RoutineToggle.tsx:14`, on the home page and `/huffs`) and the theme switch in the footer (`components/layout/GlassControls.tsx:58`). The category tabs are among the most-clicked controls on the site, by mouse and by arrow keys (tabs mode supports ←/→/Home/End).

`app/globals.css:373-382` — current:

```css
.seg-thumb {
  position: absolute;
  top: 4px; bottom: 4px;
  left: 0;
  border-radius: 999px;
  background: var(--raised);
  box-shadow: 0 1px 2px oklch(0% 0 0 / 0.08), 0 4px 12px -4px oklch(0% 0 0 / 0.14), inset 0 1px 0 oklch(100% 0 0 / 0.7);
  transition: transform 420ms cubic-bezier(0.32, 1.25, 0.5, 1), width 420ms cubic-bezier(0.32, 1.25, 0.5, 1);
  will-change: transform;
}
```

`components/ui/Segmented.tsx:15-29` and `:47-53` — current:

```tsx
  const ref = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);

  const measure = useCallback(() => {
    const el = ref.current?.querySelector<HTMLElement>(`[data-v="${CSS.escape(value)}"]`);
    if (el) setThumb({ x: el.offsetLeft, w: el.offsetWidth });
  }, [value]);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(measure);
    if (ref.current) ro.observe(ref.current);
    document.fonts?.ready.then(measure).catch(() => {});
    return () => ro.disconnect();
  }, [measure]);
```
```tsx
    <div ref={ref} className={`seg glass glass-thin ${size === "sm" ? "seg-sm" : ""} ${className}`} role={mode === "tabs" ? "tablist" : "group"} aria-label={label}>
      <span
        className="seg-thumb"
        aria-hidden
        style={thumb ? { transform: `translateX(${thumb.x}px)`, width: thumb.w, opacity: 1 } : { opacity: 0 }}
      />
```

Three defects:

1. **Too slow for a control this frequent.** 420 ms is 40% over the 300 ms UI budget. Tabs and selects belong in the 150–250 ms band. Every category click or arrow-key press makes the user wait for the indicator. The curve's slight overshoot (about 2%) is intentional, documented at `Segmented.tsx:8` ("slides with a slightly springy curve"), and is kept. Only the duration changes.
2. **The thumb slides across the control when the page loads, in Arabic.** The server renders the thumb with no transform (`opacity: 0`). After hydration the layout effect sets `transform: translateX(x)` and `opacity: 1`, and the 420 ms transition runs from `translateX(0)` to `x`. In LTR, x is about 4 px, so nothing shows. In RTL the first segment sits at the right end, so the fully opaque thumb sweeps from the left edge across the whole control, with overshoot, on every load of every Arabic page that has one of these controls. (`width` jumps rather than animating because it changes from `auto`.)
3. **No reduced-motion path.** The thumb's slide is a position change, and it is the only transform transition in the shared components without a `prefers-reduced-motion` branch (compare `app/components.css:705-711`).

## Target

```css
/* target — app/globals.css */
.seg-thumb {
  /* …unchanged properties… */
  transition: transform 250ms cubic-bezier(0.32, 1.25, 0.5, 1), width 250ms cubic-bezier(0.32, 1.25, 0.5, 1);
  will-change: transform;
}
/* No slide until the first measured position is on screen (otherwise it sweeps in from x = 0 on hydration; full width in RTL). */
.seg:not([data-ready]) .seg-thumb { transition: none; }
@media (prefers-reduced-motion: reduce) {
  .seg-thumb { transition: none; } /* the thumb jumps; the label colour change (220ms) remains as feedback */
}
```

- Duration: **250 ms** (top of the 150–250 ms band for selects and tabs; UI under 300 ms).
- Curve: unchanged, `cubic-bezier(0.32, 1.25, 0.5, 1)`, per the documented intent.
- `width` keeps animating. It belongs to a single absolutely positioned span, so the layout cost stays local and acceptable here.
- `Segmented` sets `data-ready` on the `.seg` root only after the first measured thumb position has been committed with `transition: none`.

## Repo conventions to follow

- Reduced-motion overrides live in a `@media (prefers-reduced-motion: reduce)` block next to the rule (as `globals.css:451-453` does for `[data-enter]`).
- Components already write imperatively to their own DOM node in effects (for example `components/layout/ScrollEdge.tsx:12`, `style.setProperty` on its ref).
- Physical offsets are used deliberately so RTL stays correct (`Segmented.tsx:10`, "Thumb uses physical offsets"). Keep `offsetLeft` and `translateX`.

## Steps

1. In `app/globals.css`, inside `.seg-thumb` (line 380), replace

```css
  transition: transform 420ms cubic-bezier(0.32, 1.25, 0.5, 1), width 420ms cubic-bezier(0.32, 1.25, 0.5, 1);
```

with

```css
  transition: transform 250ms cubic-bezier(0.32, 1.25, 0.5, 1), width 250ms cubic-bezier(0.32, 1.25, 0.5, 1);
```

2. In `app/globals.css`, directly after the closing `}` of `.seg-thumb` (after line 382) and before the `[data-theme="dark"] .seg-thumb` line, insert:

```css
/* No slide until the first measured position is on screen (otherwise it sweeps in from x = 0 on hydration; full width in RTL). */
.seg:not([data-ready]) .seg-thumb { transition: none; }
@media (prefers-reduced-motion: reduce) {
  .seg-thumb { transition: none; } /* the thumb jumps; the label colour change (220ms) remains as feedback */
}
```

3. In `components/ui/Segmented.tsx`, below `const [thumb, setThumb] = useState<…>(null);` (line 16), add:

```tsx
  const thumbRef = useRef<HTMLSpanElement>(null);
```

4. In `components/ui/Segmented.tsx`, directly after the existing `useLayoutEffect(() => { measure(); … }, [measure]);` block (ends at line 29), add:

```tsx
  // Arm the thumb's slide only after its first measured position is committed without a transition.
  // Without this it slides in from x = 0 on hydration, a full-width sweep in RTL where the first segment is on the right.
  useLayoutEffect(() => {
    const seg = ref.current, el = thumbRef.current;
    if (!thumb || !seg || !el || seg.hasAttribute("data-ready")) return;
    el.getBoundingClientRect(); // flush styles: the first position lands with transition: none
    seg.setAttribute("data-ready", "");
  }, [thumb]);
```

5. In `components/ui/Segmented.tsx`, add `ref={thumbRef}` to the thumb span so it reads:

```tsx
      <span
        ref={thumbRef}
        className="seg-thumb"
        aria-hidden
        style={thumb ? { transform: `translateX(${thumb.x}px)`, width: thumb.w, opacity: 1 } : { opacity: 0 }}
      />
```

6. Update the doc comment at `Segmented.tsx:8` to: `* iOS segmented control. The thumb slides with a slightly springy curve (CSS transition, 250ms, interruptible; no slide on first paint or with reduced motion).`

## Boundaries

- Do NOT change the cubic-bezier values, the `.seg` / `.seg button` rules, keyboard handling, `measure`, the ResizeObserver or the `fonts.ready` re-measure.
- Do NOT switch to `left`/`inset-inline-start` positioning, and do NOT replace `width` with `scale`. Keep physical `offsetLeft` + `translateX` (RTL depends on it).
- Do NOT touch `ServicesExplorer`, `RoutineToggle` or `GlassControls`.
- Do NOT add dependencies.
- If the code does not match the excerpts above, STOP and report instead of improvising.

## Verification

- **Mechanical**: `pnpm lint` passes. `pnpm build` succeeds.
- **Feel check** (home page, treatments section):
  - Click across the category tabs quickly: the thumb settles in about a quarter second, keeps its slight settle, and clicking mid-slide retargets from where it is (never restarts from the old tab).
  - Arrow-key through the tabs (focus a tab, press → repeatedly): the thumb keeps up with focus.
  - DevTools Animations panel at 10% playback: each click records one `transform` and one `width` transition of 250 ms on `.seg-thumb`.
  - Toggle `prefers-reduced-motion: reduce`: the thumb jumps to the new tab, and the label colour still fades.
  - If the thumb now feels like it starts late or bounces visibly at 250 ms, report it. Do NOT change the curve.
- **RTL check**: load `/ar` with DevTools Performance → CPU 6× slowdown, Animations panel recording, and reload. Scroll to the treatments tabs and the HUFFS routine toggle: the thumb is already under the first (rightmost) segment and **no** `transform` transition is recorded on `.seg-thumb` during load. Then click a tab: it slides leftward normally. Repeat on `/en`: no load transition either.
- **Done when**: thumb transitions are 250 ms, `.seg` gains `data-ready` after hydration, no load-time slide appears in RTL, and reduced motion removes the slide.
