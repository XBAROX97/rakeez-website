"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useCompactMotion, useReducedMotion } from "./motionPrefs";
import s from "./ScrollWords.module.css";

const STRIP = /[.,،]/g;

/** A sentence that lights up word by word as its pinned section scrolls by.
 *  `onProgress` reports the same 0-1 scroll fraction this uses internally,
 *  so a sibling (e.g. a decorative layer) can stay in lockstep with it. */
export function ScrollWords({
  text,
  highlight,
  onProgress,
}: {
  text: string;
  highlight: string[];
  onProgress?: (progress: number) => void;
}) {
  const words = text.split(/\s+/);
  const ref = useRef<HTMLParagraphElement>(null);
  const reduced = useReducedMotion();
  const compact = useCompactMotion();
  const skip = reduced || compact;
  const [active, setActive] = useState(0);
  const displayActive = skip ? words.length : active;

  useEffect(() => {
    if (skip) return;
    const el = ref.current;
    const section = el?.closest("section");
    if (!el || !section) return;

    let raf = 0;
    let ticking = false;
    let visible = false;

    function compute() {
      ticking = false;
      if (!visible) return;
      const rect = section!.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 1;
      setActive(Math.round(progress * words.length));
      onProgress?.(progress);
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(compute);
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) compute();
      },
      { threshold: 0 },
    );
    io.observe(section);
    window.addEventListener("scroll", onScroll, { passive: true });
    compute();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [skip, words.length, onProgress]);

  return (
    <p ref={ref} className={s.text}>
      {words.map((w, i) => {
        const lit = i < displayActive;
        const isHighlight = highlight.includes(w.replace(STRIP, ""));
        return (
          <span key={i} className={cn(s.word, lit && s.lit, lit && isHighlight && s.gold)}>
            {w}{" "}
          </span>
        );
      })}
    </p>
  );
}
