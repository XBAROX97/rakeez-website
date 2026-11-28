"use client";

import { useState } from "react";
import { ScrollWords } from "@/components/fx/ScrollWords";
import { useCompactMotion, useReducedMotion } from "@/components/fx/motionPrefs";
import { cn } from "@/lib/cn";
import s from "./Statement.module.css";

export type StatementDot = { x: number; y: number; size: number; duration: number; delay: number };

/**
 * Owns the single scroll-progress value and feeds it to both the dots and
 * the text, so the dots light up in the same lockstep as the words do —
 * `ScrollWords` is still the one measuring scroll, this just relays it.
 */
export function StatementScene({
  text,
  highlight,
  dots,
}: {
  text: string;
  highlight: string[];
  dots: StatementDot[];
}) {
  const reduced = useReducedMotion();
  const compact = useCompactMotion();
  const [progress, setProgress] = useState(0);
  // ScrollWords shows fully-lit text immediately under these conditions and
  // never calls onProgress — match that so the dots don't stay stuck dim.
  const displayProgress = reduced || compact ? 1 : progress;
  const litCount = Math.round(displayProgress * dots.length);

  return (
    <>
      <div className={s.dots} aria-hidden="true">
        {dots.map((d, i) => (
          <span
            key={i}
            className={cn(s.dot, i < litCount && s.dotLit)}
            style={{
              insetInlineStart: `${d.x}%`,
              top: `${d.y}%`,
              inlineSize: `${d.size}px`,
              blockSize: `${d.size}px`,
              animationDuration: `${d.duration}s`,
              animationDelay: `${d.delay}s`,
            }}
          />
        ))}
      </div>
      <ScrollWords text={text} highlight={highlight} onProgress={setProgress} />
    </>
  );
}
