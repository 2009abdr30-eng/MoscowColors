"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Segmented } from "@/components/ui/Segmented";
import { MoonIcon, SunIcon, SparkleIcon } from "@/components/ui/Icons";

const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const write = (k: string, v: string | null) => {
  try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* private mode */ }
};
type Theme = "system" | "light" | "dark";

/** iOS 27 nod: Clear ↔ Tinted glass slider, persisted. Plus Auto / Light / Dark theme. */
export function GlassControls() {
  const t = useTranslations("footer");
  const [glass, setGlass] = useState(0); // Clear by default, matching --glass-tint in app/globals.css
  const [theme, setTheme] = useState<Theme>("system");
  const switching = useRef<ViewTransition | null>(null);

  useEffect(() => {
    const g = parseFloat(read("mc-glass") ?? "");
    if (!Number.isNaN(g)) setGlass(g);
    const th = read("mc-theme");
    if (th === "light" || th === "dark") setTheme(th);
  }, []);

  const onGlass = (v: number) => {
    setGlass(v);
    document.documentElement.style.setProperty("--glass-tint", String(v));
    write("mc-glass", String(v));
  };

  const onTheme = (v: Theme) => {
    setTheme(v);
    const root = document.documentElement;
    const apply = () => {
      if (v === "system") { delete root.dataset.theme; write("mc-theme", null); }
      else { root.dataset.theme = v; write("mc-theme", v); }
    };
    // The whole page crossfades between themes (root, 260ms). Without view transitions, or with reduced motion, it snaps.
    if (typeof document.startViewTransition !== "function" || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      apply();
      return;
    }
    // data-theme-switch lifts this control out of the crossfade (components.css), so its thumb slides once
    // instead of leaving a fading copy on the old option. Only the latest switch clears it.
    root.dataset.themeSwitch = "";
    const vt = document.startViewTransition(apply);
    switching.current = vt;
    vt.ready.catch(() => {}); // a quicker second click skips this crossfade; the theme still applies, so not an error
    vt.finished.finally(() => { if (switching.current === vt) delete root.dataset.themeSwitch; });
  };

  return (
    <div className="glass-controls">
      <div className="glass-slider glass glass-thin">
        <label htmlFor="glass-range" className="glass-slider-label">{t("glass")}</label>
        <span aria-hidden className="meta">{t("glassClear")}</span>
        <input
          id="glass-range"
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={glass}
          onChange={(e) => onGlass(parseFloat(e.target.value))}
          aria-valuetext={`${Math.round(glass * 100)}%`}
          style={{ ["--v" as string]: glass }}
        />
        <span aria-hidden className="meta">{t("glassTinted")}</span>
      </div>
      <Segmented<Theme>
        label={t("theme")}
        size="sm"
        value={theme}
        onChange={onTheme}
        items={[
          { value: "system", label: <><SparkleIcon width={16} height={16} /><span>{t("themeSystem")}</span></> },
          { value: "light", label: <><SunIcon width={16} height={16} /><span>{t("themeLight")}</span></> },
          { value: "dark", label: <><MoonIcon width={16} height={16} /><span>{t("themeDark")}</span></> },
        ]}
      />
    </div>
  );
}
