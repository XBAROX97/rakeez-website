import { ImageResponse } from "next/og";
import { getDictionary } from "@/lib/dictionary";
import { isLocale, LOCALES, type Locale } from "@/lib/locales";
import { OgCard, OG_CONTENT_TYPE, OG_SIZE, ogFont } from "@/lib/og";

/* The homepage share card, one per locale. Rendered at build time — see the
   module header in lib/og.tsx for why this works under `output: "export"`. */

export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;
export const alt = "Rakeez Solutions — website and app development in Riyadh";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = (isLocale(lang) ? lang : "en") as Locale;
  const dict = await getDictionary(locale);

  return new ImageResponse(
    (
      <OgCard
        locale={locale}
        wordmark={dict.hero.title}
        title={dict.hero.subtitle}
        kicker={dict.contact.info.addressValue}
      />
    ),
    { ...size, fonts: await ogFont(locale) },
  );
}
