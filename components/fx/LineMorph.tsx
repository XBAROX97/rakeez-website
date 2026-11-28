"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./motionPrefs";
import s from "./LineMorph.module.css";

const POINTS = 96;
const RINGS = 12;
const MORPH_MS = 800;
const TWO_PI = Math.PI * 2;
const GOLD = "245, 207, 88";

type Shape = (t: number) => readonly [number, number];

/** The six service shapes, in SERVICES order: web, mobile, software,
 *  hosting, marketing, security. */
const SHAPES: Shape[] = [
  (t) => {
    const r = 1 + 0.03 * Math.sin(5 * t);
    return [r * Math.cos(t), r * Math.sin(t)];
  },
  (t) => {
    const n = 5;
    const r = 1 / Math.pow(Math.pow(Math.abs(Math.cos(t)), n) + Math.pow(Math.abs(Math.sin(t)), n), 1 / n);
    return [r * Math.cos(t) * 0.62, r * Math.sin(t)];
  },
  (t) => {
    const r = 1 + 0.32 * Math.cos(3 * t);
    return [r * Math.cos(t), r * Math.sin(t)];
  },
  (t) => {
    const r = 1 + 0.16 * Math.sin(3 * t) + 0.08 * Math.sin(7 * t + 1);
    return [r * Math.cos(t), r * Math.sin(t) * 0.82 - 0.06];
  },
  (t) => {
    const r = 1 + 0.1 * Math.sin(6 * t);
    return [r * Math.cos(t), r * Math.sin(t)];
  },
  (t) => {
    const taper = 1 - 0.42 * Math.pow(Math.max(0, Math.sin(t)), 1.6);
    return [taper * Math.cos(t) * 0.9, taper * Math.sin(t)];
  },
];

function easeInOutCubic(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** 12 concentric gold curves that morph between the active service's shape. */
export function LineMorph({ activeIndex, freeze }: { activeIndex: number; freeze?: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const still = reduced || !!freeze;
  const morphRef = useRef({ from: activeIndex, to: activeIndex, start: 0 });

  useEffect(() => {
    const m = morphRef.current;
    if (m.to === activeIndex) return;
    m.from = m.to;
    m.to = activeIndex;
    m.start = performance.now();
  }, [activeIndex]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let visible = false;
    let cssW = 0;
    let cssH = 0;

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      cssW = rect.width;
      cssH = rect.height;
      canvas!.width = Math.round(cssW * dpr);
      canvas!.height = Math.round(cssH * dpr);
    }
    resize();
    window.addEventListener("resize", resize, { passive: true });

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible || !cssW || !cssH) return;

      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.save();
      ctx!.scale(dpr, dpr);
      ctx!.translate(cssW / 2, cssH / 2);

      const breathe = still ? 1 : 1 + Math.sin(now / 1800) * 0.015;
      if (!still) ctx!.rotate((now / 1000) * 0.03);

      const m = morphRef.current;
      const t = still ? 1 : Math.min(1, (now - m.start) / MORPH_MS);
      const mt = easeInOutCubic(t);
      const fromFn = SHAPES[m.from] ?? SHAPES[0];
      const toFn = SHAPES[m.to] ?? SHAPES[0];
      const base = Math.min(cssW, cssH) * 0.42;

      for (let ring = 0; ring < RINGS; ring++) {
        const ringScale = 0.42 + (ring / (RINGS - 1)) * 0.58;
        const alpha = 0.2 + (ring / (RINGS - 1)) * 0.7;
        ctx!.beginPath();
        for (let i = 0; i <= POINTS; i++) {
          const theta = (i / POINTS) * TWO_PI;
          const [fx, fy] = fromFn(theta);
          const [tx, ty] = toFn(theta);
          const x = (fx + (tx - fx) * mt) * base * ringScale * breathe;
          const y = (fy + (ty - fy) * mt) * base * ringScale * breathe;
          if (i === 0) ctx!.moveTo(x, y);
          else ctx!.lineTo(x, y);
        }
        ctx!.closePath();
        ctx!.lineWidth = 1;
        ctx!.strokeStyle = `rgba(${GOLD}, ${alpha})`;
        ctx!.stroke();
      }
      ctx!.restore();
    }
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [still]);

  return <canvas ref={canvasRef} aria-hidden="true" className={s.canvas} />;
}
