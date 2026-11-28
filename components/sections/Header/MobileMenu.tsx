"use client";

import { useEffect, useState } from "react";

import { Icon } from "@/components/ui/Icon";
import type { Dict } from "@/dictionaries/types";
import { BookDialog } from "./BookDialog";
import s from "./Header.module.css";

export function MobileMenu({
  links,
  dict,
  labels,
}: {
  links: ReadonlyArray<{ id: string; href: string; label: string }>;
  dict: Dict;
  labels: { open: string; close: string };
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className={s.burger}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? labels.close : labels.open}
        onClick={() => setOpen((v) => !v)}
      >
        <Icon name={open ? "close" : "menu"} />
      </button>
      <div id="mobile-menu" className={s.sheet} data-open={open ? "" : undefined} hidden={!open}>
        {links.map((l) => (
          <a key={l.id} href={l.href} onClick={() => setOpen(false)}>
            {l.label}
          </a>
        ))}
        <BookDialog dict={dict} className="btn btn-gold" />
      </div>
    </>
  );
}
