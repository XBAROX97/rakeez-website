"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { TiltCard } from "@/components/fx/TiltCard";
import { useCompactMotion } from "@/components/fx/motionPrefs";
import { Icon } from "@/components/ui/Icon";
import s from "./Work.module.css";

export type WorkItem = {
  id: string;
  href: string;
  file: string;
  w: number;
  h: number;
  focus?: string;
  kind: string;
  title: string;
  desc: string;
};

function ProjectCard({ p, viewLabel }: { p: WorkItem; viewLabel: string }) {
  return (
    <a className={s.proj} href={p.href}>
      <div className={s.img}>
        <Image
          src={`/portfolio/${p.file}`}
          alt={p.title}
          width={p.w}
          height={p.h}
          sizes="(max-width: 980px) 80vw, 420px"
          style={p.focus ? { objectPosition: p.focus } : undefined}
        />
      </div>
      <div className={s.txt}>
        <span className={s.kind}>{p.kind}</span>
        <h3>{p.title}</h3>
        <p>{p.desc}</p>
        <span className={s.view}>
          {viewLabel} <Icon name="arrow" size={16} className="flip" />
        </span>
      </div>
    </a>
  );
}

/** The project row: scroll drives it sideways on desktop, swipes on touch. */
export function HorizontalWork({ items, viewLabel }: { items: WorkItem[]; viewLabel: string }) {
  const compact = useCompactMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (compact) return;
    const wrap = wrapRef.current;
    const track = trackRef.current;
    if (!wrap || !track) return;

    const rtl = document.documentElement.dir === "rtl";
    let raf = 0;
    let ticking = false;
    let visible = false;

    function compute() {
      ticking = false;
      if (!visible) return;
      const rect = wrap!.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const progress = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      const maxShift = Math.max(0, track!.scrollWidth - wrap!.clientWidth);
      const shift = progress * maxShift;
      track!.style.transform = `translateX(${rtl ? shift : -shift}px)`;
      setActive(Math.min(items.length - 1, Math.round(progress * (items.length - 1))));
    }
    function onScroll() {
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(compute);
      }
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) compute();
      },
      { threshold: 0 },
    );
    io.observe(wrap);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    compute();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [compact, items.length]);

  if (compact) {
    return (
      <div className={s.swipe}>
        {items.map((p) => (
          <ProjectCard key={p.id} p={p} viewLabel={viewLabel} />
        ))}
      </div>
    );
  }

  return (
    <div ref={wrapRef} className={s.hWrap} style={{ blockSize: `${items.length * 80 + 100}vh` }}>
      <div className={s.hPin}>
        <p className={s.counter} aria-hidden="true">
          <span className={s.counterActive}>{String(active + 1).padStart(2, "0")}</span>
          <span className={s.counterSlash}> / </span>
          <span>{String(items.length).padStart(2, "0")}</span>
        </p>
        <div ref={trackRef} className={s.track2}>
          {items.map((p) => (
            <TiltCard key={p.id} className={s.tiltSlot}>
              <ProjectCard p={p} viewLabel={viewLabel} />
            </TiltCard>
          ))}
        </div>
      </div>
    </div>
  );
}
