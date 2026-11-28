"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useCompactMotion, useFinePointer, useReducedMotion } from "./motionPrefs";
import s from "./ServiceHoverPreview.module.css";

export type ServiceHoverItem = {
  id: string;
  images: readonly [string, string, string];
  alt: string;
};

const LERP = 0.15;
const MAX_TILT = 6;
const TILT_FACTOR = 0.4;
const FRAME_MS = 1200;
const OFFSET_X = 48;
const OFFSET_Y = -24;
const CARD_W = 360;
const CARD_H = 270;
const EDGE_PAD = 16;
const LEAVE_MS = 260;

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void) => number;
  cancelIdleCallback?: (id: number) => void;
};

/** A small crossfading slideshow layer: the previous frame stays underneath
 *  until the new one finishes fading in, so a switch never shows a blank gap. */
function Crossfade({ src, alt, fast }: { src: string; alt: string; fast: boolean }) {
  const [prev, setPrev] = useState<string | null>(null);
  const lastSrc = useRef(src);

  useEffect(() => {
    if (lastSrc.current !== src) {
      setPrev(lastSrc.current);
      lastSrc.current = src;
    }
  }, [src]);

  return (
    <div className={s.imgStack}>
      {prev && prev !== src ? <img src={prev} alt="" decoding="async" width={720} height={540} className={s.img} /> : null}
      <img
        key={src}
        src={src}
        alt={alt}
        decoding="async"
        width={720}
        height={540}
        className={cn(s.img, s.imgTop, fast ? s.imgInFast : s.imgInSlide)}
        onAnimationEnd={() => setPrev(null)}
      />
    </div>
  );
}

/**
 * Floating, mouse-following image slideshow for a list of hoverable titles.
 * Wrap the trigger markup and tag each hoverable element with
 * `data-hover-id={item.id}` (matching an id in `items`) — this component
 * never touches that markup, it only watches for pointer events inside it.
 *
 * Desktop (fine pointer) only: touch devices and narrow screens fall back to
 * rendering `children` as-is, so callers handle their own inline fallback.
 */
export function ServiceHoverPreview({ items, children }: { items: ServiceHoverItem[]; children: ReactNode }) {
  const fine = useFinePointer();
  const compact = useCompactMotion();
  const reduced = useReducedMotion();
  const enabled = fine && !compact;

  const zoneRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  const [activeItem, setActiveItem] = useState<ServiceHoverItem | null>(null);
  const [frame, setFrame] = useState(0);
  const [jump, setJump] = useState(false);
  const [entering, setEntering] = useState(false);

  const activeIdRef = useRef<string | null>(null);
  const posRef = useRef({ mouseX: 0, mouseY: 0, x: 0, y: 0, rtl: false });
  const rafRef = useRef(0);
  const frameTimerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    posRef.current.rtl = document.documentElement.dir === "rtl";
  }, []);

  useEffect(() => {
    const preload = () => {
      for (const item of items) {
        for (const src of item.images) {
          const img = new Image();
          img.src = src;
        }
      }
    };
    const w = window as IdleWindow;
    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    if (w.requestIdleCallback) idleId = w.requestIdleCallback(preload);
    else timeoutId = setTimeout(preload, 200);
    return () => {
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
      if (timeoutId !== undefined) clearTimeout(timeoutId);
    };
  }, [items]);

  useEffect(() => {
    if (!enabled) return;
    const zone = zoneRef.current;
    if (!zone) return;

    function findItem(target: EventTarget | null): ServiceHoverItem | null {
      if (!(target instanceof Element)) return null;
      const el = target.closest<HTMLElement>("[data-hover-id]");
      if (!el) return null;
      return items.find((i) => i.id === el.dataset.hoverId) ?? null;
    }

    function stopFrameTimer() {
      clearInterval(frameTimerRef.current);
      frameTimerRef.current = undefined;
    }
    function startFrameTimer() {
      stopFrameTimer();
      if (reduced) return;
      frameTimerRef.current = setInterval(() => {
        setJump(false);
        setFrame((f) => (f + 1) % 3);
      }, FRAME_MS);
    }

    function stopRaf() {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    function startRaf() {
      if (rafRef.current || reduced) return;
      const tick = () => {
        const st = posRef.current;
        st.x += (st.mouseX - st.x) * LERP;
        st.y += (st.mouseY - st.y) * LERP;
        const card = cardRef.current;
        if (card) {
          const halfW = CARD_W / 2;
          const halfH = CARD_H / 2;
          const cx = Math.max(halfW + EDGE_PAD, Math.min(window.innerWidth - halfW - EDGE_PAD, st.x));
          const cy = Math.max(halfH + EDGE_PAD, Math.min(window.innerHeight - halfH - EDGE_PAD, st.y));
          const tilt = Math.max(-MAX_TILT, Math.min(MAX_TILT, (st.mouseX - st.x) * TILT_FACTOR));
          card.style.transform = `translate3d(${cx - halfW}px, ${cy - halfH}px, 0) rotate(${tilt}deg)`;
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    }

    function setTarget(x: number, y: number) {
      const st = posRef.current;
      const sign = st.rtl ? -1 : 1;
      st.mouseX = x + sign * OFFSET_X;
      st.mouseY = y + OFFSET_Y;
    }

    function enter(item: ServiceHoverItem, x: number, y: number) {
      clearTimeout(leaveTimerRef.current);
      activeIdRef.current = item.id;
      setTarget(x, y);
      const st = posRef.current;
      if (reduced) {
        st.x = st.mouseX;
        st.y = st.mouseY;
        const card = cardRef.current;
        if (card) {
          const halfW = CARD_W / 2;
          const halfH = CARD_H / 2;
          const cx = Math.max(halfW + EDGE_PAD, Math.min(window.innerWidth - halfW - EDGE_PAD, st.x));
          const cy = Math.max(halfH + EDGE_PAD, Math.min(window.innerHeight - halfH - EDGE_PAD, st.y));
          card.style.transform = `translate3d(${cx - halfW}px, ${cy - halfH}px, 0)`;
        }
      } else {
        st.x = st.mouseX;
        st.y = st.mouseY;
      }
      setJump(true);
      setFrame(0);
      setActiveItem(item);
      setEntering(true);
      startRaf();
      startFrameTimer();
    }

    function leave() {
      activeIdRef.current = null;
      stopFrameTimer();
      setEntering(false);
      leaveTimerRef.current = setTimeout(() => {
        stopRaf();
        setActiveItem(null);
      }, LEAVE_MS);
    }

    function onPointerMove(e: PointerEvent) {
      const item = findItem(e.target);
      if (!item) {
        if (activeIdRef.current) leave();
        return;
      }
      if (item.id === activeIdRef.current) {
        setTarget(e.clientX, e.clientY);
      } else {
        enter(item, e.clientX, e.clientY);
      }
    }
    function onPointerLeave() {
      if (activeIdRef.current) leave();
    }

    zone.addEventListener("pointermove", onPointerMove, { passive: true });
    zone.addEventListener("pointerleave", onPointerLeave, { passive: true });
    return () => {
      zone.removeEventListener("pointermove", onPointerMove);
      zone.removeEventListener("pointerleave", onPointerLeave);
      stopRaf();
      stopFrameTimer();
      clearTimeout(leaveTimerRef.current);
    };
  }, [enabled, items, reduced]);

  if (!enabled) return <>{children}</>;

  return (
    <div ref={zoneRef} className={s.zone}>
      {children}
      {activeItem ? (
        <div ref={cardRef} className={cn(s.card, entering && s.cardIn)} aria-hidden="true">
          <Crossfade src={activeItem.images[frame]} alt={activeItem.alt} fast={jump} />
          {!reduced ? (
            <div className={s.dots}>
              {activeItem.images.map((_, i) => (
                <span key={i} className={cn(s.dot, i === frame && s.dotActive)} />
              ))}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
