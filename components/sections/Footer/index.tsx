import Image from "next/image";

import { LEGAL, SITE, SOCIALS } from "@/data/site";
import { SERVICES } from "@/data/services";
import { servicePath } from "@/data/serviceSlugs";
import { NAV_SECTIONS } from "@/data/sections";
import type { Dict } from "@/dictionaries/types";
import { crossAnchor } from "@/lib/anchor";
import { interpolate } from "@/lib/interpolate";
import type { Locale } from "@/lib/locales";
import s from "./Footer.module.css";

export function Footer({ dict, locale }: { dict: Dict; locale: Locale }) {
  const t = dict.footer;
  const groups = [
    { key: "software", ids: SERVICES.filter((x) => x.group === "software") },
    { key: "cloud", ids: SERVICES.filter((x) => x.group === "cloud") },
    { key: "security", ids: SERVICES.filter((x) => x.group === "security") },
  ] as const;

  return (
    <footer className={`navy ${s.footer}`}>
      <div className="wrap">
        <div className={s.top}>
          <div className={s.brandCol}>
            <a className={s.brand} href={`/${locale}/`}>
              <span className={s.logo}>
                <Image src="/brand/mark.png" alt="" width={200} height={116} />
              </span>
              {t.company}
            </a>
            <p>{t.tagline}</p>
            <p className={s.contact}>
              <a className="ltr" href={`tel:${SITE.phone}`}>{SITE.phoneLabel}</a>
              <a className="ltr" href={`mailto:${SITE.email}`}>{SITE.email}</a>
            </p>
          </div>

          {groups.map((g) => (
            <div key={g.key}>
              <h2 className={s.colHead}>{t.groups[g.key]}</h2>
              <ul>
                {g.ids.map(({ id }) => (
                  <li key={id}>
                    <a href={servicePath(locale, id)}>{dict.services.items[id].title}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div>
            <h2 className={s.colHead}>{t.groups.company}</h2>
            <ul>
              {NAV_SECTIONS.map((id) => (
                <li key={id}>
                  <a href={crossAnchor(locale, id)}>{dict.nav[id]}</a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={s.social}>
          <span>{t.social}</span>
          <ul>
            {SOCIALS.map((x) => (
              <li key={x.id}>
                <a href={x.href} target="_blank" rel="noopener noreferrer">
                  {x.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className={s.legal}>
          <p>{interpolate(t.copyright, { year: new Date().getFullYear() })}</p>
          <dl>
            <div>
              <dt>{t.legal.cr}</dt>
              <dd className="ltr">{LEGAL.cr}</dd>
            </div>
            <div>
              <dt>{t.legal.vat}</dt>
              <dd className="ltr">{LEGAL.vat}</dd>
            </div>
            <div>
              <dt>{t.legal.nationalAddress}</dt>
              <dd>{t.legal.nationalAddressValue}</dd>
            </div>
          </dl>
        </div>
      </div>
    </footer>
  );
}
