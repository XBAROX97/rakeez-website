"use client";

import { useEffect, useRef } from "react";
import s from "./IntroSplash.module.css";

type Dot = { tx: number; ty: number; sx: number; sy: number; x: number; y: number; r: number; o: number };

const FORM_MS = 1500;
const SAMPLE = 6;
const GOLD = "245, 207, 88";

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Full-screen splash shown on every page load: the same gold-dot brand mark
 * from the homepage hero (ParticleMark) scatters and eases into shape, then
 * the whole overlay fades to reveal the page underneath (already rendered —
 * this only ever paints on top of it, never replaces it).
 *
 * The reveal itself is a CSS keyframe (see IntroSplash.module.css) that runs
 * on a fixed timer independent of this component, and `prefers-reduced-motion`
 * hides the overlay outright at the CSS layer — so the page is guaranteed to
 * become visible and interactive even if this script fails to run at all.
 */
export function IntroSplash() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dots: Dot[] = [];
    let raf = 0;
    let startTime = 0;
    let cssW = 0;
    let cssH = 0;

    function buildDots(img: HTMLImageElement) {
      const rect = canvas!.getBoundingClientRect();
      cssW = rect.width;
      cssH = rect.height;
      canvas!.width = Math.round(cssW * dpr);
      canvas!.height = Math.round(cssH * dpr);

      const boxSize = Math.min(cssW, cssH) * 0.34;
      const originX = (cssW - boxSize) / 2;
      const originY = (cssH - boxSize) / 2;

      const sampleW = 160;
      const sampleH = Math.round(sampleW * (img.naturalHeight / img.naturalWidth || 1));
      const off = document.createElement("canvas");
      off.width = sampleW;
      off.height = sampleH;
      const octx = off.getContext("2d");
      if (!octx) return;
      octx.drawImage(img, 0, 0, sampleW, sampleH);
      const data = octx.getImageData(0, 0, sampleW, sampleH).data;

      const scale = boxSize / Math.max(sampleW, sampleH);
      const step = Math.max(1, Math.round(SAMPLE / scale));

      const next: Dot[] = [];
      for (let py = 0; py < sampleH; py += step) {
        for (let px = 0; px < sampleW; px += step) {
          const alpha = data[(py * sampleW + px) * 4 + 3];
          if (alpha < 40) continue;
          const sx = Math.random() * cssW;
          const sy = Math.random() * cssH;
          next.push({
            tx: originX + px * scale,
            ty: originY + py * scale,
            sx,
            sy,
            x: sx,
            y: sy,
            r: Math.random() < 0.5 ? 1.3 : 2.2,
            o: Math.random() < 0.5 ? 0.6 : 1,
          });
        }
      }
      dots = next;
      startTime = performance.now();
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!cssW || !cssH || dots.length === 0) return;

      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.save();
      ctx!.scale(dpr, dpr);

      const eased = easeOutCubic(Math.min(1, (now - startTime) / FORM_MS));
      for (const d of dots) {
        d.x = d.sx + (d.tx - d.sx) * eased;
        d.y = d.sy + (d.ty - d.sy) * eased;
        ctx!.beginPath();
        ctx!.fillStyle = `rgba(${GOLD}, ${d.o})`;
        ctx!.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.restore();
    }

    const img = new Image();
    img.onload = () => buildDots(img);
    img.src = "/brand/mark.png";

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className={s.splash} aria-hidden="true">
      <canvas ref={canvasRef} className={s.canvas} />
    </div>
  );
}
