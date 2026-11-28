import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServicePage } from "@/components/sections/ServicePage";
import { SERVICES } from "@/data/services";
import { SERVICE_SLUGS, serviceIdFromSlug } from "@/data/serviceSlugs";
import { getDictionary } from "@/lib/dictionary";
import { isLocale, LOCALES, type Locale } from "@/lib/locales";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rakeezsolutions.com";

/**
 * Seven services x two locales = fourteen static pages, enumerated at build
 * time. Under `output: "export"` this is the whole route — nothing resolves a
 * slug at request time, so a slug missing from SERVICE_SLUGS simply never
 * builds rather than 404ing in production.
 */
export function generateStaticParams() {
  return LOCALES.flatMap((lang) =>
    SERVICES.map((service) => ({ lang, slug: SERVICE_SLUGS[service.id] })),
  );
}

/** Absolute, trailing-slashed — the form the canonical and the sitemap agree on. */
const urlFor = (lang: string, slug: string) =>
  `${SITE_URL}/${lang}/services/${slug}/`;

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/services/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const id = serviceIdFromSlug(slug);
  if (!isLocale(lang) || !id) return {};

  const dict = await getDictionary(lang as Locale);
  const copy = dict.servicePages[id];
  const isAr = lang === "ar";

  /* The path, not the absolute URL. metadataBase resolves it, and writing it
     relative here is what keeps a preview deployment from advertising
     production URLs as its own canonicals. */
  const path = `/${lang}/services/${slug}/`;

  return {
    metadataBase: new URL(SITE_URL),
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: {
      canonical: path,
      /* Both locales use the SAME slug, so the pair is mechanical and cannot
         drift. x-default goes to the language shim at the root, matching the
         homepage's own alternates. */
      languages: {
        en: `/en/services/${slug}/`,
        ar: `/ar/services/${slug}/`,
        "x-default": "/",
      },
    },
    openGraph: {
      type: "article",
      siteName: "Rakeez Solutions",
      title: copy.metaTitle,
      description: copy.metaDescription,
      url: path,
      locale: isAr ? "ar_SA" : "en_US",
      alternateLocale: isAr ? "en_US" : "ar_SA",
    },
  };
}

export default async function Page({
  params,
}: PageProps<"/[lang]/services/[slug]">) {
  const { lang, slug } = await params;
  const id = serviceIdFromSlug(slug);
  if (!isLocale(lang) || !id) notFound();

  const locale = lang as Locale;
  const dict = await getDictionary(locale);

  return (
    <ServicePage
      dict={dict}
      locale={locale}
      id={id}
      url={urlFor(locale, slug)}
    />
  );
}
