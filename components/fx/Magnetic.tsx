"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useFinePointer, useReducedMotion } from "./motionPrefs";

const MAX = 8;
const PULL = 0.3;

/** Wraps a button so it drifts a few px toward the cursor, then springs back.
 *  Desktop only — the wrapper is a plain static box everywhere else. */
export function Magnetic({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => {
    const node = ref.current;
    if (!node || !fine || reduced) return;

    function onMove(e: PointerEvent) {
      const rect = node!.getBoundingClientRect();
      const dx = e.clientX - (rect.left + rect.width / 2);
      const dy = e.clientY - (rect.top + rect.height / 2);
      const tx = Math.max(-MAX, Math.min(MAX, dx * PULL));
      const ty = Math.max(-MAX, Math.min(MAX, dy * PULL));
      node!.style.transform = `translate(${tx}px, ${ty}px)`;
    }
    function onLeave() {
      node!.style.transform = "";
    }

    node.addEventListener("pointermove", onMove, { passive: true });
    node.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      node.removeEventListener("pointermove", onMove);
      node.removeEventListener("pointerleave", onLeave);
    };
  }, [fine, reduced]);

  return (
    <span ref={ref} style={{ display: "inline-block", transition: "transform 0.3s var(--ease)" }}>
      {children}
    </span>
  );
}
