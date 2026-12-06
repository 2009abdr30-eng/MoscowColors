"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

/**
 * Before/after comparison. Pointer drag tracks 1:1 (pointer capture, grab offset respected);
 * on release the handle keeps the finger's velocity and settles with a spring (inertia).
 * Keyboard: role=slider, arrows ±5 %, Home/End. Reduced motion: no inertia.
 */
export function BeforeAfter({ before, after, initial = 50 }: { before: ReactNode; after: ReactNode; initial?: number }) {
  const t = useTranslations("a11y");
  const th = useTranslations("huffs");
  const root = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(initial);
  const posRef = useRef(initial);
  const drag = useRef<{ id: number; offset: number; hist: { x: number; t: number }[] } | null>(null);
  const raf = useRef(0);
  const [touched, setTouched] = useState(false);

  const set = useCallback((p: number) => {
    const v = Math.max(0, Math.min(100, p));
    posRef.current = v;
    setPos(v);
  }, []);

  const pctFromClient = (clientX: number) => {
    const r = root.current!.getBoundingClientRect();
    const rtl = getComputedStyle(root.current!).direction === "rtl";
    const p = ((clientX - r.left) / r.width) * 100;
    return rtl ? 100 - p : p;
  };

  const onDown = (e: React.PointerEvent) => {
    if (drag.current) return; // ignore extra touches
    cancelAnimationFrame(raf.current);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    const onHandle = (e.target as HTMLElement).closest(".ba-handle");
    const offset = onHandle ? pctFromClient(e.clientX) - posRef.current : 0;
    if (!onHandle) set(pctFromClient(e.clientX));
    drag.current = { id: e.pointerId, offset, hist: [{ x: e.clientX, t: performance.now() }] };
    setTouched(true);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    set(pctFromClient(e.clientX) - d.offset);
    d.hist.push({ x: e.clientX, t: performance.now() });
    if (d.hist.length > 5) d.hist.shift();
  };
  const onUp = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const a = d.hist[0]!, b = d.hist.at(-1)!;
    const dt = Math.max(1, b.t - a.t);
    const w = root.current!.getBoundingClientRect().width;
    const rtl = getComputedStyle(root.current!).direction === "rtl";
    let v = (((b.x - a.x) / dt) * 1000 / w) * 100; // %/s
    if (rtl) v = -v;
    if (Math.abs(v) < 8) return;
    // project the resting point (Apple's decay projection), then spring there with the release velocity
    const target = Math.max(2, Math.min(98, posRef.current + (v / 1000) * 0.998 / (1 - 0.998) * 0.35));
    let x = posRef.current, vel = v, last = performance.now();
    const k = 170, c = 26;
    const step = (now: number) => {
      const dts = Math.min(0.032, (now - last) / 1000); last = now;
      vel += (-k * (x - target) - c * vel) * dts; x += vel * dts;
      set(x);
      if (Math.abs(x - target) > 0.05 || Math.abs(vel) > 0.5) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onKey = (e: React.KeyboardEvent) => {
    const map: Record<string, number> = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 20, PageDown: -20 };
    const rtl = getComputedStyle(root.current!).direction === "rtl";
    if (e.key === "Home") { e.preventDefault(); set(0); return; }
    if (e.key === "End") { e.preventDefault(); set(100); return; }
    let d = map[e.key];
    if (d === undefined) return;
    if (rtl && (e.key === "ArrowRight" || e.key === "ArrowLeft")) d = -d;
    e.preventDefault();
    set(posRef.current + d);
    setTouched(true);
  };

  return (
    <div
      ref={root}
      className="ba"
      style={{ ["--pos" as string]: `${pos}%` }}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <div className="ba-layer ba-after">{after}<span className="ba-tag ba-tag-after">{t("after")}</span></div>
      <div className="ba-layer ba-before">{before}<span className="ba-tag ba-tag-before">{t("before")}</span></div>
      <div
        className="ba-handle"
        role="slider"
        tabIndex={0}
        aria-label={t("beforeAfter")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)}% ${t("before")}`}
        onKeyDown={onKey}
      >
        <span className="ba-knob glass glass-thick" aria-hidden>
          <svg viewBox="0 0 24 24" width="18" height="18"><path d="M9 6 3 12l6 6M15 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </div>
      {!touched && <span className="ba-hint glass glass-thin" aria-hidden>{th("dragHint")}</span>}
    </div>
  );
}
