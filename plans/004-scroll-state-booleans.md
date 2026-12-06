# 004 — Re-render the nav and tab bar only when their scroll state flips

- **Status**: DONE (2026-12-05)
- **Commit**: no git; audited 2026-12-05
- **Severity**: MEDIUM
- **Category**: Performance (main-thread work during scroll)
- **Estimated scope**: 2 files (`components/ui/hooks.ts`, `components/layout/Nav.tsx`), about 20 lines

## Problem

`useScrollState` stores the raw scroll position in React state and replaces the state object on almost every animation frame while scrolling.

`components/ui/hooks.ts:79-100` — current:

```ts
/** Direction-aware scroll state: { y, down } with rAF throttling. */
export function useScrollState() {
  const [state, setState] = useState({ y: 0, down: false });
  useEffect(() => {
    let lastY = window.scrollY, frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        const delta = y - lastY;
        if (Math.abs(delta) > 6) {
          setState({ y, down: delta > 0 && y > 120 });
          lastY = y;
        } else if (y < 8) setState({ y, down: false });
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); };
  }, []);
  return state;
}
```

Consumers only need two booleans:

- `components/layout/Nav.tsx:25` `const { y } = useScrollState();` and `:33` `const condensed = y > 24;` (drives `data-condensed`, which runs the 300 ms box-shadow transition at `app/components.css:54-58`).
- `components/layout/TabBar.tsx:15` `const { down } = useScrollState();` (drives `data-compact`, the tab bar shrink at `app/components.css:127-129`).

Each `setState` creates a new object, so React re-renders `Nav` (about 30 elements, translations, links) and `TabBar` on every scroll step of more than 6 px. That is about every frame during a scroll, on every page. On desktop, Lenis smooth scroll (`components/layout/SmoothScroll.tsx:21-24`) drives scrolling from JavaScript on the same main thread, so these renders compete with it for frame time. On phones the cost lands while the scroll-driven reveals and the HUFFS story are running.

## Target

The hook holds two boolean states, `condensed` (`scrollY > 24`) and `down` (same rule as today), and returns `{ condensed, down }`. React skips the re-render when a state setter receives the value it already has, so `Nav` and `TabBar` re-render only when a boolean actually flips. The user-visible behaviour (thresholds 24 px, 6 px, 120 px, 8 px) is unchanged.

## Repo conventions to follow

- rAF-throttled passive scroll listeners, as already written in this hook and in `components/layout/ScrollEdge.tsx:9-16`.
- Hooks live in `components/ui/hooks.ts` with a one-line doc comment.

## Steps

1. In `components/ui/hooks.ts`, replace the whole `useScrollState` function (lines 79-100, quoted above) with:

```ts
/**
 * Scroll-derived chrome state: { condensed, down } with rAF throttling.
 * Booleans only, so consumers re-render when one flips, not on every scroll frame.
 */
export function useScrollState() {
  const [condensed, setCondensed] = useState(false);
  const [down, setDown] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY, frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const y = window.scrollY;
        setCondensed(y > 24);
        const delta = y - lastY;
        if (Math.abs(delta) > 6) {
          setDown(delta > 0 && y > 120);
          lastY = y;
        } else if (y < 8) setDown(false);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", onScroll); };
  }, []);
  return { condensed, down };
}
```

2. In `components/layout/Nav.tsx`, replace line 25

```tsx
  const { y } = useScrollState();
```

with

```tsx
  const { condensed } = useScrollState();
```

and delete line 33:

```tsx
  const condensed = y > 24;
```

(`data-condensed={condensed || undefined}` at line 67 stays as it is.)

3. `components/layout/TabBar.tsx` needs no change (`const { down } = useScrollState();` still works).

## Boundaries

- Do NOT change the thresholds (24, 6, 120, 8), the rAF throttling, or any CSS.
- Do NOT replace this with CSS scroll-driven animations or IntersectionObserver in this plan.
- Do NOT touch `useSpecular`, `useMagnetic`, `ScrollEdge` or `SmoothScroll`.
- Do NOT add dependencies.
- If the code does not match the excerpts above, STOP and report instead of improvising.

## Verification

- **Mechanical**: `pnpm lint` passes (TypeScript will flag any remaining `y` usage). `pnpm build` succeeds.
- **Profiling**: React DevTools → Profiler → "Highlight updates when components render". Scroll the home page slowly, then quickly. Before the change `Nav` flashes continuously. After it, `Nav` flashes only when crossing 24 px, and `TabBar` (phone width) only when the scroll direction changes. In Chrome Performance (CPU 4× slowdown), record a 3-second wheel scroll on desktop: scripting time per frame drops and no frame exceeds 16.7 ms because of React commits from `Nav`.
- **Feel check**:
  - Desktop: scroll down past the hero. The nav pill gains its deeper shadow (300 ms fade) at the same point as before. Scroll back to the top: it loses it.
  - Phone width (375 px): scroll down. The tab bar shrinks (`translateY(6px) scale(0.94)`). Scroll up a little: it expands again. Near the top it is always expanded.
  - Reduced motion: the tab bar never shrinks (existing CSS) and nothing else changes.
- **RTL check**: repeat both feel checks on `/ar`. The nav pill and the tab bar behave identically (both effects are direction-neutral).
- **Done when**: the hook returns `{ condensed, down }`, `Nav` no longer reads `y`, and the profiler shows no per-frame `Nav`/`TabBar` renders while scrolling.
