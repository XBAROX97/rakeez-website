import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WorkPage } from "@/components/sections/WorkPage";
import { ALL_PROJECTS } from "@/data/projects";
import { projectIdFromSlug, WORK_SLUGS } from "@/data/workSlugs";
import { getDictionary } from "@/lib/dictionary";
import { isLocale, LOCALES, type Locale } from "@/lib/locales";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rakeezsolutions.com";

/**
 * Four case studies x two locales, enumerated at build time — the same
 * contract app/[lang]/services/[slug]/page.tsx keeps with SERVICES.
 */
export function generateStaticParams() {
  return LOCALES.flatMap((lang) =>
    ALL_PROJECTS.map((project) => ({ lang, slug: WORK_SLUGS[project.id] })),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/work/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  const id = projectIdFromSlug(slug);
  if (!isLocale(lang) || !id) return {};

  const dict = await getDictionary(lang as Locale);
  const copy = dict.workPages[id];
  const isAr = lang === "ar";
  const path = `/${lang}/work/${slug}/`;

  return {
    metadataBase: new URL(SITE_URL),
    title: copy.metaTitle,
    description: copy.metaDescription,
    alternates: {
      canonical: path,
      languages: {
        en: `/en/work/${slug}/`,
        ar: `/ar/work/${slug}/`,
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
}: PageProps<"/[lang]/work/[slug]">) {
  const { lang, slug } = await params;
  const id = projectIdFromSlug(slug);
  if (!isLocale(lang) || !id) notFound();

  const locale = lang as Locale;
  const dict = await getDictionary(locale);
  const project = ALL_PROJECTS.find((p) => p.id === id)!;

  return <WorkPage dict={dict} locale={locale} id={id} project={project} />;
}
