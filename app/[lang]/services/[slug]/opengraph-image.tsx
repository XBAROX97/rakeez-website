import { ImageResponse } from "next/og";
import { SERVICES } from "@/data/services";
import { SERVICE_SLUGS, serviceIdFromSlug } from "@/data/serviceSlugs";
import { getDictionary } from "@/lib/dictionary";
import { isLocale, LOCALES, type Locale } from "@/lib/locales";
import { OgCard, OG_CONTENT_TYPE, OG_SIZE, ogFont } from "@/lib/og";

/* One card per service per locale — fourteen PNGs, enumerated the same way the
   pages are so a card cannot exist for a page that does not, or the reverse. */

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Rakeez Solutions — services in Riyadh";

export function generateStaticParams() {
  return LOCALES.flatMap((lang) =>
    SERVICES.map((service) => ({ lang, slug: SERVICE_SLUGS[service.id] })),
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
  const id = serviceIdFromSlug(slug);

  /* The route only ever builds slugs from SERVICE_SLUGS, so this cannot be hit
     in practice; falling back to the service name keeps the card honest rather
     than rendering an empty subject if it ever is. */
  const title = id ? dict.servicePages[id].h1 : dict.services.subtitle;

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
