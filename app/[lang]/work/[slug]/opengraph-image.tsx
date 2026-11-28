import { ImageResponse } from "next/og";
import { ALL_PROJECTS } from "@/data/projects";
import { projectIdFromSlug, WORK_SLUGS } from "@/data/workSlugs";
import { getDictionary } from "@/lib/dictionary";
import { isLocale, LOCALES, type Locale } from "@/lib/locales";
import { OgCard, OG_CONTENT_TYPE, OG_SIZE, ogFont } from "@/lib/og";

/* One card per case study per locale — eight PNGs, enumerated the same way
   the pages are so a card cannot exist for a page that does not, or the
   reverse. */

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Rakeez Solutions — case studies";

export function generateStaticParams() {
  return LOCALES.flatMap((lang) =>
    ALL_PROJECTS.map((project) => ({ lang, slug: WORK_SLUGS[project.id] })),
  );
}

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string; slug: string }>;
}) {
  const { lang, slug } = await params;
  const locale = (isLocale(lang) ? lang : "en") as Locale;
  const dict = await getDictionary(locale);
  const id = projectIdFromSlug(slug);

  const title = id ? dict.work.projects[id].title : dict.work.title;

  return new ImageResponse(
    (
      <OgCard
        locale={locale}
        wordmark={dict.hero.title}
        title={title}
        kicker={dict.contact.info.addressValue}
      />
    ),
    { ...size, fonts: await ogFont(locale) },
  );
}
