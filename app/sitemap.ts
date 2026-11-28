/* Metadata routes are treated as dynamic by default; under output:'export' they
   must opt in to static generation or the build fails collecting page data. */
export const dynamic = "force-static";

import type { MetadataRoute } from "next";
import { ALL_PROJECTS } from "@/data/projects";
import { SERVICES } from "@/data/services";
import { SERVICE_SLUGS } from "@/data/serviceSlugs";
import { WORK_SLUGS } from "@/data/workSlugs";
import { LOCALES } from "@/lib/locales";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rakeezsolutions.com";

/**
 * Sixteen URLs: one homepage and seven service pages per locale.
 *
 * Generated from LOCALES x SERVICES — the same two lists the routes are built
 * from in app/[lang]/services/[slug]/generateStaticParams — so the sitemap
 * cannot list a page that does not build, or omit one that does. The old site
 * hand-wrote its sitemap and ended up declaring four fragment URLs
 * (`/#about`, `/#services`) that Google collapses into one, plus a stray
 * `sitemap-ar.xml.txt` describing routes that never existed.
 *
 * `trailingSlash: true` is on, so every URL here ends in `/` and matches the
 * canonical emitted by generateMetadata exactly. A mismatch is a duplicate-URL
 * warning in Search Console.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  /** The hreflang set for one path, keyed by locale, plus the x-default root. */
  const alternatesFor = (path: (locale: string) => string) => ({
    languages: {
      ...Object.fromEntries(LOCALES.map((l) => [l, `${SITE_URL}${path(l)}`])),
      "x-default": `${SITE_URL}/`,
    },
  });

  const homes = LOCALES.map((locale) => ({
    url: `${SITE_URL}/${locale}/`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 1,
    alternates: alternatesFor((l) => `/${l}/`),
  }));

  /* 0.8, not 1. Priority is only ever relative WITHIN one sitemap, and its
     single job here is to say the homepage outranks a leaf. Giving all
     sixteen the same value says nothing at all, which is what the old site's
     flat list of 1.0s did. */
  const leaves = LOCALES.flatMap((locale) =>
    SERVICES.map((service) => {
      const slug = SERVICE_SLUGS[service.id];
      return {
        url: `${SITE_URL}/${locale}/services/${slug}/`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.8,
        alternates: alternatesFor((l) => `/${l}/services/${slug}/`),
      };
    }),
  );

  /* 0.6 — below the services leaves. A case study backs up a sales page, it
     does not compete with one. */
  const caseStudies = LOCALES.flatMap((locale) =>
    ALL_PROJECTS.map((project) => {
      const slug = WORK_SLUGS[project.id];
      return {
        url: `${SITE_URL}/${locale}/work/${slug}/`,
        lastModified,
        changeFrequency: "monthly" as const,
        priority: 0.6,
        alternates: alternatesFor((l) => `/${l}/work/${slug}/`),
      };
    }),
  );

  return [...homes, ...leaves, ...caseStudies];
}
