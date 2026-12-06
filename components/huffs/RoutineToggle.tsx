"use client";

import { useState } from "react";
import { Segmented } from "@/components/ui/Segmented";

type Routine = { key: "salon" | "home"; label: string; title: string; promise: string; steps?: string[]; note?: string };

/** Salon ↔ At-home toggle. Text crossfades with a short blur to mask the swap. */
export function RoutineToggle({ routines, label, showSteps = false, stepsTitle }: { routines: Routine[]; label: string; showSteps?: boolean; stepsTitle?: string }) {
  const [active, setActive] = useState<Routine["key"]>(routines[0]!.key);
  const r = routines.find((x) => x.key === active)!;
  return (
    <div className="routine">
      <Segmented<Routine["key"]>
        mode="tabs"
        label={label}
        value={active}
        onChange={setActive}
        items={routines.map((x) => ({ value: x.key, label: x.label, id: `routine-tab-${x.key}`, controls: `routine-panel` }))}
      />
      <div id="routine-panel" role="tabpanel" aria-labelledby={`routine-tab-${active}`} aria-live="polite" className="routine-panel" key={active}>
        <p className="routine-title">{r.title}</p>
        <p className="lead">{r.promise}</p>
        {showSteps && r.steps && (
          <>
            {stepsTitle && <h3 className="h3 routine-steps-title">{stepsTitle}</h3>}
            <ol className="routine-steps" role="list">
              {r.steps.map((s, i) => (
                <li key={s} style={{ ["--i" as string]: i }}>
                  <span className="routine-step-n tnum" aria-hidden>{String(i + 1).padStart(2, "0")}</span>
                  <span>{s}</span>
                </li>
              ))}
            </ol>
            {r.note && <p className="meta routine-note">{r.note}</p>}
          </>
        )}
      </div>
    </div>
  );
}
