"use client";

import Lenis from "lenis";
import { useEffect } from "react";
import { useCompactMotion, useReducedMotion } from "./motionPrefs";

/** Matches globals.css's scroll-padding-top — the floating header's clearance. */
const HEADER_OFFSET = 96;

/** Buttery page scroll. Off on touch devices and prefers-reduced-motion, where
 *  the native `scroll-behavior: smooth` in globals.css already does the job. */
export function SmoothScroll() {
  const reduced = useReducedMotion();
  const compact = useCompactMotion();

  useEffect(() => {
    if (reduced || compact) return;
    const lenis = new Lenis({
      lerp: 0.1,
      autoRaf: true,
      anchors: { offset: -HEADER_OFFSET },
      // Lenis's default `content` (<html>) keeps the viewport's own box size,
      // so its auto-resize ResizeObserver never fires when content below the
      // fold grows (pinned sections settling, late images, font swaps) — it
      // then caches a scroll limit shorter than the real page and refuses to
      // scroll past it. `<body>` actually grows with its content.
      content: document.body,
    });
    return () => lenis.destroy();
  }, [reduced, compact]);

  return null;
}
