"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LineMorph } from "@/components/fx/LineMorph";
import { useCompactMotion, useReducedMotion } from "@/components/fx/motionPrefs";
import { Icon, type IconName } from "@/components/ui/Icon";
import { cn } from "@/lib/cn";
import type { ServiceImage } from "./serviceImages";
import s from "./Services.module.css";

type Item = {
  id: string;
  index: number;
  name: string;
  desc: string;
  icon: IconName;
  href: string;
  images?: ServiceImage[];
  previewImages: readonly [string, string, string];
  previewAlt: string;
};

/** Real work for the active service: one shot full-size, or a small gallery
 *  when more than one exists. */
function ServiceGallery({ images, alt }: { images: ServiceImage[]; alt: string }) {
  if (images.length === 1) {
    const img = images[0];
    return (
      <div className={s.galleryOne}>
        <Image
          src={`/portfolio/${img.file}`}
          alt={alt}
          fill
          sizes="(max-width: 980px) 90vw, 480px"
          style={{ objectFit: "cover", objectPosition: img.focus }}
        />
      </div>
    );
  }
  return (
    <div className={s.galleryGrid}>
      {images.slice(0, 4).map((img) => (
        <div key={img.file} className={s.galleryTile}>
          <Image
            src={`/portfolio/${img.file}`}
            alt={alt}
            fill
            sizes="(max-width: 980px) 45vw, 240px"
            style={{ objectFit: "cover", objectPosition: img.focus }}
          />
        </div>
      ))}
    </div>
  );
}

export function PinnedServices({ items, more }: { items: Item[]; more: string }) {
  const compact = useCompactMotion();
  const reduced = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (compact) return;
    const el = wrapRef.current;
    if (!el) return;

    let raf = 0;
    let ticking = false;
    let visible = false;

    function compute() {
      ticking = false;
      if (!visible) return;
      const rect = el!.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      setProgress(p);
      setActive(Math.min(items.length - 1, Math.round(p * (items.length - 1))));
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
    io.observe(el);
    window.addEventListener("scroll", onScroll, { passive: true });
    compute();

    return () => {
      io.disconnect();
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [compact, items.length]);

  function goTo(index: number) {
    const el = wrapRef.current;
    if (!el || items.length < 2) return;
    const rect = el.getBoundingClientRect();
    const total = rect.height - window.innerHeight;
    const targetTop = rect.top + window.scrollY + (index / (items.length - 1)) * total;
    window.scrollTo({ top: targetTop, behavior: reduced ? "auto" : "smooth" });
  }

  if (compact) {
    return (
      <div className={s.cards}>
        {items.map((item) => (
          <div key={item.id} className={s.card}>
            <div className={cn(s.cardShape, !item.images?.length && s.cardShapeFaint)} aria-hidden="true">
              {item.images?.length ? (
                <Image
                  src={`/portfolio/${item.images[0].file}`}
                  alt=""
                  fill
                  sizes="96px"
                  style={{ objectFit: "cover", objectPosition: item.images[0].focus }}
                />
              ) : (
                <LineMorph activeIndex={item.index} freeze />
              )}
            </div>
            <span className={s.cardIcon}>
              <Icon name={item.icon} />
            </span>
            <h3>{item.name}</h3>
            <img
              src={item.previewImages[0]}
              alt={item.previewAlt}
              width={720}
              height={540}
              loading="lazy"
              decoding="async"
              className={s.cardPreview}
            />
            <p>{item.desc}</p>
            <a className={s.cardMore} href={item.href}>
              {more} <Icon name="arrow" size={16} className="flip" />
            </a>
          </div>
        ))}
      </div>
    );
  }

  const current = items[active];

  return (
    <div ref={wrapRef} className={s.pinWrap} style={{ blockSize: `${items.length * 100}vh` }}>
      <div className={s.pin}>
        <div className={s.names}>
          <ol>
            {items.map((item) => {
              const isActive = item.index === active;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className={cn(s.name, isActive && s.nameActive)}
                    onClick={() => goTo(item.index)}
                    aria-current={isActive || undefined}
                  >
                    <span className={cn(s.num, "ltr")}>{String(item.index + 1).padStart(2, "0")}</span>
                    <span className={s.nameText}>{item.name}</span>
                    {isActive ? (
                      <Icon name="arrow" size={28} className={cn(s.nameArrow, "flip")} />
                    ) : null}
                  </button>
                </li>
              );
            })}
          </ol>
          <p key={active} className={s.desc}>
            {current.desc}{" "}
            <a className={s.more} href={current.href}>
              {more} <Icon name="arrow" size={14} className="flip" />
            </a>
          </p>
        </div>
        <div className={s.art}>
          <div key={active} className={s.artFade}>
            {current.images?.length ? (
              <ServiceGallery images={current.images} alt={current.name} />
            ) : (
              <LineMorph activeIndex={active} />
            )}
          </div>
        </div>
        <div className={s.progress} aria-hidden="true">
          <span className={s.progressFill} style={{ width: `${progress * 100}%` }} />
        </div>
      </div>
    </div>
  );
}
