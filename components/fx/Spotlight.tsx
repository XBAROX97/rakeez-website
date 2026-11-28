"use client";

import { useEffect, useRef } from "react";
import { useFinePointer } from "./motionPrefs";
import s from "./Spotlight.module.css";

/** A soft gold glow that follows the pointer inside its parent section.
 *  Writes --x/--y straight to the DOM — no React re-render per mouse move. */
export function Spotlight() {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();

  useEffect(() => {
    if (!fine) return;
    const parent = ref.current?.parentElement;
    if (!parent) return;
    const host = parent;

    let raf = 0;
    let px = 0;
    let py = 0;
    let pending = false;

    function apply() {
      pending = false;
      host.style.setProperty("--x", `${px}px`);
      host.style.setProperty("--y", `${py}px`);
    }

    function onMove(e: PointerEvent) {
      const rect = host.getBoundingClientRect();
      px = e.clientX - rect.left;
      py = e.clientY - rect.top;
      if (!pending) {
        pending = true;
        raf = requestAnimationFrame(apply);
      }
    }

    host.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      host.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [fine]);

  if (!fine) return null;
  return <div ref={ref} aria-hidden="true" className={s.glow} />;
}
