import Image from "next/image";

import { Magnetic } from "@/components/fx/Magnetic";
import { NAV_SECTIONS } from "@/data/sections";
import type { Dict } from "@/dictionaries/types";
import { anchor, crossAnchor } from "@/lib/anchor";
import type { Locale } from "@/lib/locales";
import { BookDialog } from "./BookDialog";
import { MobileMenu } from "./MobileMenu";
import s from "./Header.module.css";

/**
 * Floating glass header. On the homepage the nav links are in-page anchors;
 * on service pages they point back to the homepage sections.
 * `altHref` is the same page in the other language.
 */
export function Header({
  dict,
  locale,
  atHome,
  altHref,
}: {
  dict: Dict;
  locale: Locale;
  atHome: boolean;
  altHref: string;
}) {
  const t = dict.nav;
  const href = (id: (typeof NAV_SECTIONS)[number]) =>
    atHome ? anchor(id) : crossAnchor(locale, id);
  const links = NAV_SECTIONS.map((id) => ({ id, href: href(id), label: t[id] }));
  const other = locale === "ar" ? "en" : "ar";

  return (
    <header className={s.header}>
      <div className="wrap">
        <div className={s.bar}>
          <a className={s.brand} href={`/${locale}/`}>
            <span className={s.logo}>
              <Image src="/brand/mark.png" alt="" width={200} height={116} priority />
            </span>
            <span className={s.name}>{dict.hero.title}</span>
          </a>

          <nav className={s.links} aria-label={t.menu}>
            {links.map((l) => (
              <a key={l.id} href={l.href}>
                {l.label}
              </a>
            ))}
          </nav>

          <div className={s.right}>
            <a className={s.lang} href={altHref} hrefLang={other} lang={other}>
              {t.language}
            </a>
            <Magnetic>
              <BookDialog dict={dict} className={`btn btn-gold ${s.cta}`} />
            </Magnetic>
            <MobileMenu links={links} dict={dict} labels={{ open: t.menu, close: t.close }} />
          </div>
        </div>
      </div>
    </header>
  );
}
