import { SITE, LEGAL, SOCIALS, MAP_LINK } from "@/data/site";
import type { Locale } from "./locales";

/**
 * The canonical entity node, referenced rather than repeated.
 *
 * Every service page emits its own Service node pointing `provider` here, so
 * there is exactly one business in the graph across all 16 URLs. Repeating the
 * full organisation on each page instead would give Google sixteen candidate
 * entities to reconcile. Locale-independent on purpose — the Arabic page is
 * the same company, not a second one.
 */
export const ORG_ID = `${SITE.url}/#organization`;

/**
 * One Organization node, emitted per locale at build time.
 *
 * The old site scattered partial schema across index.html and TeamPhotos.tsx,
 * with the two disagreeing about the address. There is one source here, built
 * from data/site.ts, so it cannot drift from what the footer renders.
 *
 * Modelled as ProfessionalService (a LocalBusiness subtype) rather than plain
 * Organization: there is a physical Riyadh address, opening hours and a service
 * area, all of which only carry meaning on a LocalBusiness.
 */
export function organizationJsonLd(locale: Locale) {
  const isAr = locale === "ar";

  return {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": ORG_ID,
    /* ONE Arabic spelling, site-wide: حلول ركيز. Three were shipping at once
       (حلول راكيز here and in the title, حلول ركيز in the hero, حلول رقيز in the
       footer), which splits Arabic brand search across three entities. The rule
       is enforced in scripts/audit.mjs — do not reintroduce a variant. */
    name: isAr ? "حلول ركيز" : SITE.name,

    /* THE REGISTERED NAME, AND THE ONE PLACE راكيز IS CORRECT.
       Confirmed against the commercial registration by the client (2026-09-20).
       A legal name matches the CR, not the brand — so this deliberately does
       not match `name` above, which is the trading brand حلول ركيز. The two
       differing is the intended state, not drift.

       scripts/audit.mjs exempts this exact phrase from the brand rule and
       nothing else, so any other راكيز still fails the build. */
    legalName: isAr
      ? "شركة راكيز سولوشنز كونسلتينغ"
      : "Rakeez Solutions Consulting Company",
    url: `${SITE.url}/${locale}/`,
    email: SITE.email,
    telephone: SITE.phone,
    image: `${SITE.url}/brand/logo.webp`,
    logo: `${SITE.url}/brand/logo.svg`,
    hasMap: MAP_LINK,

    /* ZATCA VAT registration and the Commercial Registration number. */
    vatID: LEGAL.vat,
    taxID: LEGAL.vat,
    identifier: [
      { "@type": "PropertyValue", name: "Commercial Registration", value: LEGAL.cr },
      { "@type": "PropertyValue", name: "National Short Address", value: LEGAL.shortAddress },
    ],

    /* The three published packages, as a range. Google surfaces priceRange on
       local results; a LocalBusiness without one just shows nothing there.
       Keep in step with dict.pricing — 2000 / 5000 / 10,000 SAR. */
    priceRange: "SAR 2000 - SAR 10000",
    currenciesAccepted: "SAR",

    /* about.timeline's first entry. */
    foundingDate: "2024",

    address: {
      "@type": "PostalAddress",
      streetAddress: isAr
        ? "مبنى 4308، شارع الطرفاء، حي قرطبة"
        : "Building 4308, Al Tarfa St, Qurtubah District",
      addressLocality: isAr ? "الرياض" : "Riyadh",
      addressRegion: isAr ? "منطقة الرياض" : "Riyadh Province",
      postalCode: "13248",
      addressCountry: "SA",
    },

    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.geo.lat,
      longitude: SITE.geo.lng,
    },

    /* Sat–Thu 09:00–17:00. The Saudi working week ends Thursday. */
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
        opens: "09:00",
        closes: "17:00",
      },
    ],

    /* City first. The office, the hours and the working week are all Riyadh's,
       and "Riyadh" is the query the business is trying to win — a bare Country
       is the weakest local signal a LocalBusiness can emit. */
    areaServed: [
      { "@type": "City", name: isAr ? "الرياض" : "Riyadh" },
      {
        "@type": "Country",
        name: isAr ? "المملكة العربية السعودية" : "Saudi Arabia",
      },
    ],
    availableLanguage: [
      { "@type": "Language", name: "Arabic", alternateName: "ar" },
      { "@type": "Language", name: "English", alternateName: "en" },
    ],

    sameAs: SOCIALS.map((s) => s.href),
  };
}

/**
 * FAQPage from the dictionary itself, so the rich result can never list a
 * question the page does not show. Google requires the answer text to be
 * visible on the page — it is: the section is a plain <dl> transcript with
 * every answer rendered, no accordion and nothing hidden by script.
 *
 * Call it from the section that renders the list, off the same
 * Object.entries(dict.faq.items) — the Arabic dictionary orders the items
 * differently on purpose, and reading the order twice from one source is what
 * keeps the markup and the page from disagreeing.
 */
export function faqJsonLd(items: ReadonlyArray<{ q: string; a: string }>) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };
}

/**
 * One Service node per service page.
 *
 * `provider` is a reference to ORG_ID, not a copy of the organisation — the
 * address, hours and registration numbers are stated once, on the node that
 * owns them, and every service hangs off it.
 *
 * areaServed repeats Riyadh here deliberately. The organisation node saying it
 * serves Riyadh does not tell Google that THIS page is the Riyadh page for
 * this particular service, which is the whole point of the page existing.
 */
export function serviceJsonLd({
  locale,
  name,
  description,
  url,
}: {
  locale: Locale;
  name: string;
  description: string;
  url: string;
}) {
  const isAr = locale === "ar";

  return {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": `${url}#service`,
    name,
    description,
    serviceType: name,
    url,
    provider: { "@id": ORG_ID },
    areaServed: [
      { "@type": "City", name: isAr ? "الرياض" : "Riyadh" },
      {
        "@type": "Country",
        name: isAr ? "المملكة العربية السعودية" : "Saudi Arabia",
      },
    ],
    availableLanguage: [
      { "@type": "Language", name: "Arabic", alternateName: "ar" },
      { "@type": "Language", name: "English", alternateName: "en" },
    ],
  };
}

/**
 * BreadcrumbList for a service page: home -> services -> this one.
 *
 * `item` is omitted on the last entry, per Google's guidance — the current page
 * needs no link, and supplying one is the most common reason the breadcrumb
 * rich result is rejected. The trail must match the breadcrumb the page
 * actually renders; a schema-only breadcrumb is a structured-data violation.
 */
export function breadcrumbJsonLd(
  trail: ReadonlyArray<{ name: string; url?: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(({ name, url }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      ...(url ? { item: url } : {}),
    })),
  };
}
