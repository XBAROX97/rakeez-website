"use client";

import { useEffect, useRef } from "react";
import { useFinePointer } from "./motionPrefs";
import s from "./Cursor.module.css";

const LERP = 0.18;
const INTERACTIVE = "a, button, [role='button'], input, textarea, select, summary";

/** A gold ring that trails the pointer and grows over interactive elements.
 *  The system cursor stays visible — this is an accent, not a replacement. */
export function Cursor() {
  const ref = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();

  useEffect(() => {
    const el = ref.current;
    if (!el || !fine) return;

    let raf = 0;
    let mx = window.innerWidth / 2;
    let my = window.innerHeight / 2;
    let x = mx;
    let y = my;

    function onMove(e: PointerEvent) {
      mx = e.clientX;
      my = e.clientY;
      const target = e.target;
      const hovering = target instanceof Element && !!target.closest(INTERACTIVE);
      el!.classList.toggle(s.big, hovering);
    }
    function tick() {
      x += (mx - x) * LERP;
      y += (my - y) * LERP;
      el!.style.transform = `translate(${x}px, ${y}px)`;
      raf = requestAnimationFrame(tick);
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [fine]);

  if (!fine) return null;
  return <div ref={ref} aria-hidden="true" className={s.cursor} />;
}
