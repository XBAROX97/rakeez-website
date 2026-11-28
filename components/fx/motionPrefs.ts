"use client";

import { useEffect, useState } from "react";

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export function useReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}

/** Touch devices and screens under 900px: cursor fx, 3D tilt, magnetic buttons and
 *  pinned (sticky) scroll sections all fall back to a plain stacked layout. */
export function useCompactMotion() {
  const small = useMediaQuery("(max-width: 899px)");
  const coarse = useMediaQuery("(pointer: coarse)");
  return small || coarse;
}

export function useFinePointer() {
  return useMediaQuery("(hover: hover) and (pointer: fine)");
}
