"use client";

import { useEffect, useRef } from "react";
import s from "./Marquee.module.css";

const FAST = "8s";
const SLOW = "22s";

/** An endless outline-text band; speeds up while the page is scrolling. */
export function Marquee({ text }: { text: string }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const words = text.split(/\s+/).filter(Boolean);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    let raf = 0;
    let idle = 0;

    function onScroll() {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        host!.style.setProperty("--marquee-duration", FAST);
        window.clearTimeout(idle);
        idle = window.setTimeout(() => host!.style.setProperty("--marquee-duration", SLOW), 400);
      });
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
      window.clearTimeout(idle);
    };
  }, []);

  const row = (key: string) => (
    <div className={s.row} key={key}>
      {words.map((w, i) => (
        <span key={i}>{w}</span>
      ))}
    </div>
  );

  return (
    <div ref={hostRef} className={s.marquee} aria-hidden="true">
      <div className={s.track}>
        {row("a")}
        {row("b")}
      </div>
    </div>
  );
}
