"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./motionPrefs";
import s from "./CountUp.module.css";

const DURATION_MS = 1600;

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/** Counts up to `value` once it scrolls into view. The server-rendered text
 *  is already the final number, so SEO and no-JS visitors see the real figure. */
export function CountUp({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;

    let raf = 0;
    const io = new IntersectionObserver(
      ([entry], obs) => {
        if (!entry.isIntersecting) return;
        obs.disconnect();
        const start = performance.now();
        function frame(now: number) {
          const t = Math.min(1, (now - start) / DURATION_MS);
          el!.textContent = String(Math.round(easeOutCubic(t) * value));
          if (t < 1) raf = requestAnimationFrame(frame);
        }
        raf = requestAnimationFrame(frame);
      },
      { threshold: 0.4 },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, reduced]);

  return (
    <span ref={ref} className={s.num}>
      {value}
    </span>
  );
}
