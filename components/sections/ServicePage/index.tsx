import { Dock } from "@/components/chrome/Dock";
import { JsonLd } from "@/components/seo/JsonLd";
import { Contact } from "@/components/sections/Contact";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { SERVICE_ICON } from "@/components/sections/Services";
import { Icon } from "@/components/ui/Icon";
import { SERVICES, type ServiceId } from "@/data/services";
import { SERVICE_SLUGS, servicePath } from "@/data/serviceSlugs";
import { SITE } from "@/data/site";
import type { Dict } from "@/dictionaries/types";
import { anchor, crossAnchor } from "@/lib/anchor";
import { breadcrumbJsonLd, serviceJsonLd } from "@/lib/jsonld";
import type { Locale } from "@/lib/locales";
import s from "./ServicePage.module.css";

/**
 * One page per service: what it covers, why it fits the Saudi market, cost,
 * related services and the contact block. Same header, footer and contact
 * card as the homepage.
 */
export function ServicePage({
  dict,
  locale,
  id,
  url,
}: {
  dict: Dict;
  locale: Locale;
  id: ServiceId;
  url: string;
}) {
  const page = dict.servicePages[id];
  const common = dict.servicePages.common;
  const item = dict.services.items[id];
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
        altHref={`/${other}/services/${SERVICE_SLUGS[id]}/`}
      />

      <main id="main">
        <section id="hero" className={`navy ${s.hero}`}>
          <div className={`wrap ${s.heroGrid}`}>
            <div>
              <nav aria-label="Breadcrumb" className={s.crumbs}>
                <a href={home}>{common.home}</a>
                <span aria-hidden="true">/</span>
                <a href={crossAnchor(locale, "services")}>{common.services}</a>
                <span aria-hidden="true">/</span>
                <span aria-current="page">{item.title}</span>
              </nav>
              <h1 className={`${s.h1} rise`}>{page.h1}</h1>
              <p className={`${s.lede} rise rise-1`}>{page.lede}</p>
              <div className={`${s.ctas} rise rise-2`}>
                <a className="btn btn-gold" href={anchor("contact")}>
                  {dict.cta.requestQuote} <Icon name="arrow" size={18} className="flip" />
                </a>
                <a className="btn btn-ghost" href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
                  {dict.contact.whatsapp}
                </a>
              </div>
            </div>
            <div className={`${s.badge} rise rise-2`} aria-hidden="true">
              <Icon name={SERVICE_ICON[id]} size={88} strokeWidth={1.4} />
            </div>
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <p className="eyebrow">{common.includedTitle}</p>
            <ul className={s.included}>
              {page.included.map((x) => (
                <li key={x.title}>
                  <span className={s.tick}>
                    <Icon name="check" size={18} strokeWidth={2.6} />
                  </span>
                  <h2>{x.title}</h2>
                  <p>{x.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className={`navy section ${s.local}`}>
          <div className="wrap">
            <div className="head">
              <div>
                <p className="eyebrow">{common.localTitle}</p>
                <h2 className="h2">{item.title}</h2>
              </div>
            </div>
            <ol className={s.localGrid}>
              {page.local.map((x, i) => (
                <li key={x.title}>
                  <span className={s.n}>{i + 1}</span>
                  <h3>{x.title}</h3>
                  <p>{x.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section">
          <div className={`wrap ${s.costRow}`}>
            <div className={s.cost}>
              <p className="eyebrow">{common.pricingTitle}</p>
              <p className={s.costBody}>{common.pricingBody}</p>
              <a className="btn btn-line" href={crossAnchor(locale, "pricing")}>
                {common.pricingLink}
              </a>
            </div>
            <div>
              <p className="eyebrow">{common.relatedTitle}</p>
              <ul className={s.related}>
                {SERVICES.filter((x) => x.id !== id).map((x) => (
                  <li key={x.id}>
                    <a href={servicePath(locale, x.id)}>
                      <span className={s.relIcon}>
                        <Icon name={SERVICE_ICON[x.id]} size={20} />
                      </span>
                      {dict.services.items[x.id].title}
                      <Icon name="arrow" size={16} className={`flip ${s.relArrow}`} />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <Contact dict={dict} />
      </main>

      <Footer dict={dict} locale={locale} />
      <Dock dict={dict} />

      <JsonLd data={serviceJsonLd({ locale, name: page.h1, description: page.metaDescription, url })} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: common.home, url: `${SITE.url}${home}` },
          { name: common.services, url: `${SITE.url}${crossAnchor(locale, "services")}` },
          { name: item.title },
        ])}
      />
    </>
  );
}
