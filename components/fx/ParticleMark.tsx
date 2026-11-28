"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "./motionPrefs";
import s from "./ParticleMark.module.css";

type Dot = {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  o: number;
};

const NEAR = 90;
const SPRING = 0.08;
const DAMP = 0.82;
const FORM_MS = 1500;
const SAMPLE = 6;
const GOLD = "245, 207, 88";

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

/** Gold dots sampled from the brand mark, scattered on load and eased into
 *  the logo shape, pushed away by the cursor, and drifted apart on scroll. */
export function ParticleMark({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    let dots: Dot[] = [];
    let raf = 0;
    let visible = false;
    let startTime = 0;
    let mx = -9999;
    let my = -9999;
    let cssW = 0;
    let cssH = 0;

    function buildDots(img: HTMLImageElement) {
      const rect = canvas!.getBoundingClientRect();
      cssW = rect.width;
      cssH = rect.height;
      canvas!.width = Math.round(cssW * dpr);
      canvas!.height = Math.round(cssH * dpr);

      const compact = window.matchMedia("(max-width: 899px)").matches;
      const rtl = document.documentElement.dir === "rtl";

      // Sits behind the copy column (a watermark, not a showcase piece) so it
      // never competes with the product screenshots on the other side.
      const boxSize = compact
        ? Math.min(cssW, cssH) * 0.68
        : Math.min(cssW * 0.44, cssH * 0.8);
      const margin = compact ? (cssW - boxSize) / 2 : cssW * 0.04;
      const originX = rtl ? cssW - boxSize - margin : margin;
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
          const tx = originX + px * scale;
          const ty = originY + py * scale;
          const sx = Math.random() * cssW;
          const sy = Math.random() * cssH;
          next.push({
            tx,
            ty,
            sx,
            sy,
            x: sx,
            y: sy,
            vx: 0,
            vy: 0,
            r: Math.random() < 0.5 ? 1.2 : 2,
            o: Math.random() < 0.5 ? 0.5 : 1,
          });
        }
      }
      dots = next;
      startTime = performance.now();
    }

    function frame(now: number) {
      raf = requestAnimationFrame(frame);
      if (!visible || !cssW || !cssH || dots.length === 0) return;

      ctx!.clearRect(0, 0, canvas!.width, canvas!.height);
      ctx!.save();
      ctx!.scale(dpr, dpr);

      const heroEl = canvas!.closest("section");
      let scrollProgress = 0;
      if (heroEl) {
        const r = heroEl.getBoundingClientRect();
        scrollProgress = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)));
      }

      const formT = Math.min(1, (now - startTime) / FORM_MS);
      const forming = !reduced && formT < 1;
      const eased = easeOutCubic(formT);

      for (const d of dots) {
        const driftX = (d.tx - cssW / 2) * scrollProgress * 0.5;
        const driftY = (d.ty - cssH / 2) * scrollProgress * 0.5;
        const targetX = d.tx + driftX;
        const targetY = d.ty + driftY;

        if (reduced) {
          d.x = targetX;
          d.y = targetY;
        } else if (forming) {
          d.x = d.sx + (targetX - d.sx) * eased;
          d.y = d.sy + (targetY - d.sy) * eased;
        } else {
          if (fine) {
            const dx = d.x - mx;
            const dy = d.y - my;
            const dist = Math.hypot(dx, dy);
            if (dist < NEAR && dist > 0.01) {
              const push = (1 - dist / NEAR) * 6;
              d.vx += (dx / dist) * push;
              d.vy += (dy / dist) * push;
            }
          }
          d.vx += (targetX - d.x) * SPRING;
          d.vy += (targetY - d.y) * SPRING;
          d.vx *= DAMP;
          d.vy *= DAMP;
          d.x += d.vx;
          d.y += d.vy;
        }

        const alpha = (reduced ? 1 : 1 - scrollProgress * 0.9) * d.o;
        if (alpha <= 0.01) continue;
        ctx!.beginPath();
        ctx!.fillStyle = `rgba(${GOLD}, ${alpha})`;
        ctx!.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx!.fill();
      }
      ctx!.restore();
    }

    const img = new Image();
    img.onload = () => buildDots(img);
    img.src = "/brand/mark.png";

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    function onPointerMove(e: PointerEvent) {
      const rect = canvas!.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    }
    function onPointerLeave() {
      mx = -9999;
      my = -9999;
    }
    const parent = canvas.parentElement;
    if (fine && parent) {
      parent.addEventListener("pointermove", onPointerMove, { passive: true });
      parent.addEventListener("pointerleave", onPointerLeave, { passive: true });
    }

    let resizeRaf = 0;
    function onResize() {
      cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        if (img.complete && img.naturalWidth) buildDots(img);
      });
    }
    window.addEventListener("resize", onResize, { passive: true });

    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizeRaf);
      io.disconnect();
      window.removeEventListener("resize", onResize);
      if (fine && parent) {
        parent.removeEventListener("pointermove", onPointerMove);
        parent.removeEventListener("pointerleave", onPointerLeave);
      }
    };
  }, [reduced]);

  return <canvas ref={canvasRef} aria-hidden="true" className={`${s.canvas} ${className ?? ""}`} />;
}
