import Image from "next/image";

import { Dock } from "@/components/chrome/Dock";
import { JsonLd } from "@/components/seo/JsonLd";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { Icon } from "@/components/ui/Icon";
import { ALL_PROJECTS, type Project } from "@/data/projects";
import { SITE } from "@/data/site";
import { WORK_SLUGS, workPath, type ProjectId } from "@/data/workSlugs";
import type { Dict } from "@/dictionaries/types";
import { anchor, crossAnchor } from "@/lib/anchor";
import { breadcrumbJsonLd } from "@/lib/jsonld";
import type { Locale } from "@/lib/locales";
import s from "./WorkPage.module.css";

/**
 * One page per case study: the project, what it actually does, the other
 * work next to it, and the same contact block every page ends in. Content is
 * the existing work/projects copy fanned out — nothing here states a fact
 * that `dict.work.projects` does not already state.
 */
export function WorkPage({
  dict,
  locale,
  id,
  project,
}: {
  dict: Dict;
  locale: Locale;
  id: ProjectId;
  project: Project;
}) {
  const page = dict.workPages[id];
  const common = dict.workPages.common;
  const item = dict.work.projects[id];
  const other = locale === "ar" ? "en" : "ar";
  const home = `/${locale}/`;

  return (
    <>
      <a
        href={anchor("hero")}
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:font-bold focus:text-navy"
      >
        {dict.nav.skip}
      </a>
      <Header
        dict={dict}
        locale={locale}
        atHome={false}
        altHref={`/${other}/work/${WORK_SLUGS[id]}/`}
      />

      <main id="main">
        <section id="hero" className={`navy ${s.hero}`}>
          <div className={`wrap ${s.heroGrid}`}>
            <div>
              <nav aria-label="Breadcrumb" className={s.crumbs}>
                <a href={home}>{common.home}</a>
                <span aria-hidden="true">/</span>
                <a href={crossAnchor(locale, "work")}>{common.work}</a>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{item.title}</span>
              </nav>
              <p className={`${s.kind} rise`}>{item.kind}</p>
              <h1 className={`${s.h1} rise rise-1`}>{item.title}</h1>
              <p className={`${s.lede} rise rise-2`}>{item.desc}</p>
              <div className={`${s.ctas} rise rise-3`}>
                <a className="btn btn-gold" href={anchor("contact")}>
                  {common.ctaButton} <Icon name="arrow" size={18} className="flip" />
                </a>
                <a
                  className="btn btn-ghost"
                  href={SITE.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {dict.contact.whatsapp}
                </a>
              </div>
            </div>
            <div className={`${s.shot} rise rise-2`}>
              <Image
                src={`/portfolio/${project.file}`}
                alt={item.title}
                width={project.w}
                height={project.h}
                priority
                sizes="(max-width: 980px) 92vw, 540px"
                style={{ objectPosition: project.focus }}
              />
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <p className="eyebrow">{common.highlightsTitle}</p>
            <ul className={s.highlights}>
              {page.highlights.map((h) => (
                <li key={h.title}>
                  <span className={s.tick}>
                    <Icon name="check" size={18} strokeWidth={2.6} />
                  </span>
                  <h2>{h.title}</h2>
                  <p>{h.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`navy section ${s.related}`}>
          <div className="wrap">
            <div className="head">
              <div>
                <p className="eyebrow">{common.relatedTitle}</p>
              </div>
            </div>
            <ul className={s.relatedGrid}>
              {ALL_PROJECTS.filter((p) => p.id !== id).map((p) => {
                const t = dict.work.projects[p.id];
                return (
                  <li key={p.id}>
                    <a href={workPath(locale, p.id)}>
                      <span className={s.relShot}>
                        <Image
                          src={`/portfolio/${p.file}`}
                          alt=""
                          width={p.w}
                          height={p.h}
                          sizes="64px"
                          style={{ objectPosition: p.focus }}
                        />
                      </span>
                      <span className={s.relText}>
                        <small>{t.kind}</small>
                        <b>{t.title}</b>
                      </span>
                      <Icon name="arrow" size={16} className={`flip ${s.relArrow}`} />
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <div className={s.ctaCard}>
              <div>
                <p className="eyebrow">{common.ctaTitle}</p>
                <p className={s.ctaBody}>{common.ctaBody}</p>
              </div>
              <a className="btn btn-navy" href={anchor("contact")}>
                {common.ctaButton}
              </a>
            </div>
          </div>
        </section>

        <Contact dict={dict} />
      </main>

      <Footer dict={dict} locale={locale} />
      <Dock dict={dict} />

      <JsonLd
        data={breadcrumbJsonLd([
          { name: common.home, url: `${SITE.url}${home}` },
          { name: common.work, url: `${SITE.url}${crossAnchor(locale, "work")}` },
          { name: item.title },
        ])}
      />
    </>
  );
}
