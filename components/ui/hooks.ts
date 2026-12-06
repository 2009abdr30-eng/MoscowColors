"use client";

import { useEffect, useState, type RefObject } from "react";

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Pointer-tracked specular highlight for .glass[data-specular]. Fine pointers only. */
export function useSpecular(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
        el.style.setProperty("--spec", "1");
      });
    };
    const leave = () => el.style.setProperty("--spec", "0");
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [ref]);
}

/**
 * Magnetic pull toward the pointer, critically damped spring, interruptible.
 * Writes the individual `translate` property on the element (not `transform`), so it is not re-eased by
 * `.btn`'s `transition: transform` and it composes with `.btn:active { transform: scale(0.97) }`.
 * The pull is clamped to ±MAX_PULL px per axis: half the 12px gap in `.book-buttons`, so it never reaches a neighbour.
 */
const MAX_PULL = 6; // px, half of .book-buttons' 12px gap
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
      el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
      if (Math.abs(x - tx) + Math.abs(y - ty) + Math.abs(vx) + Math.abs(vy) > 0.02) raf = requestAnimationFrame(step);
      else { raf = 0; last = 0; if (tx === 0 && ty === 0) el.style.translate = ""; }
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(step); };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const inside = Math.hypot(dx, dy) < radius + Math.max(r.width, r.height) / 2;
      const clamp = (v: number) => Math.max(-MAX_PULL, Math.min(MAX_PULL, v));
      tx = inside ? clamp(dx * strength) : 0; ty = inside ? clamp(dy * strength) : 0;
      kick();
    };
    const reset = () => { tx = 0; ty = 0; kick(); };
    window.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", reset);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("pointermove", onMove); el.removeEventListener("pointerleave", reset); el.style.translate = ""; };
  }, [ref, strength, radius]);
}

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
