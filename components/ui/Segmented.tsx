"use client";

import { useCallback, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

type Item<V extends string> = { value: V; label: ReactNode; controls?: string; id?: string };

/**
 * iOS segmented control. The thumb slides with a slightly springy curve (CSS transition, 250ms, interruptible;
 * no slide on first paint or with reduced motion).
 * mode "tabs" → role=tablist with arrow-key navigation; mode "toggle" → buttons with aria-pressed.
 * Thumb uses physical offsets, so it is correct in RTL too.
 */
export function Segmented<V extends string>({
  items, value, onChange, label, mode = "toggle", className = "", size = "md",
}: { items: Item<V>[]; value: V; onChange: (v: V) => void; label: string; mode?: "tabs" | "toggle"; className?: string; size?: "md" | "sm" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [thumb, setThumb] = useState<{ x: number; w: number } | null>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);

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

  // Arm the thumb's slide only after its first measured position is committed without a transition.
  // Without this it slides in from x = 0 on hydration, a full-width sweep in RTL where the first segment is on the right.
  useLayoutEffect(() => {
    const seg = ref.current, el = thumbRef.current;
    if (!thumb || !seg || !el || seg.hasAttribute("data-ready")) return;
    el.getBoundingClientRect(); // flush styles: the first position lands with transition: none
    seg.setAttribute("data-ready", "");
  }, [thumb]);

  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (mode !== "tabs") return;
    const idx = items.findIndex((i) => i.value === value);
    const rtl = getComputedStyle(e.currentTarget).direction === "rtl";
    let next = idx;
    if (e.key === (rtl ? "ArrowLeft" : "ArrowRight")) next = (idx + 1) % items.length;
    else if (e.key === (rtl ? "ArrowRight" : "ArrowLeft")) next = (idx - 1 + items.length) % items.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = items.length - 1;
    else return;
    e.preventDefault();
    const v = items[next]!.value;
    onChange(v);
    requestAnimationFrame(() => ref.current?.querySelector<HTMLElement>(`[data-v="${CSS.escape(v)}"]`)?.focus());
  };

  return (
    <div ref={ref} className={`seg glass glass-thin ${size === "sm" ? "seg-sm" : ""} ${className}`} role={mode === "tabs" ? "tablist" : "group"} aria-label={label}>
      <span
        ref={thumbRef}
        className="seg-thumb"
        aria-hidden
        style={thumb ? { transform: `translateX(${thumb.x}px)`, width: thumb.w, opacity: 1 } : { opacity: 0 }}
      />
      {items.map((it) => {
        const selected = it.value === value;
        return (
          <button
            key={it.value}
            id={it.id}
            type="button"
            data-v={it.value}
            onClick={() => onChange(it.value)}
            onKeyDown={onKey}
            {...(mode === "tabs"
              ? { role: "tab", "aria-selected": selected, "aria-controls": it.controls, tabIndex: selected ? 0 : -1 }
              : { "aria-pressed": selected })}
          >
            {it.label}
          </button>
        );
      })}
    </div>
  );
}
