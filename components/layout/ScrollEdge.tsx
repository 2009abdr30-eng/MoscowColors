"use client";

import { useEffect, useRef } from "react";

/** Progressive frosted band under the floating nav, only once content scrolls beneath it. */
export function ScrollEdge() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ref.current?.style.setProperty("--edge", window.scrollY > 12 ? "1" : "0"));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", update); };
  }, []);
  return (
    <div ref={ref} className="scroll-edge" aria-hidden>
      <i /><i /><i /><i />
    </div>
  );
}
