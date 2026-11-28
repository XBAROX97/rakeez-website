"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useFinePointer, useReducedMotion } from "./motionPrefs";
import s from "./TiltCard.module.css";

const MAX_DEG = 6;

/** Tilts its content toward the cursor in 3D with a soft shine. Desktop only. */
export function TiltCard({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const shineRef = useRef<HTMLDivElement>(null);
  const fine = useFinePointer();
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    const shine = shineRef.current;
    if (!el || !shine || !fine || reduced) return;

    function onMove(e: PointerEvent) {
      const rect = el!.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      const rx = (py - 0.5) * -2 * MAX_DEG;
      const ry = (px - 0.5) * 2 * MAX_DEG;
      el!.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
      shine!.style.setProperty("--sx", `${px * 100}%`);
      shine!.style.setProperty("--sy", `${py * 100}%`);
      shine!.style.opacity = "1";
    }
    function onLeave() {
      el!.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg)";
      shine!.style.opacity = "0";
    }

    el.addEventListener("pointermove", onMove, { passive: true });
    el.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [fine, reduced]);

  return (
    <div ref={ref} className={cn(s.tilt, className)}>
      {children}
      <div ref={shineRef} className={s.shine} aria-hidden="true" />
    </div>
  );
}
