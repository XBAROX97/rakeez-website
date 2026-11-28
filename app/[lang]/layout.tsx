import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GoogleAnalytics } from "@next/third-parties/google";
import "../globals.css";
import { Cursor } from "@/components/fx/Cursor";
import { IntroSplash } from "@/components/fx/IntroSplash";
import { SmoothScroll } from "@/components/fx/SmoothScroll";
import { LOCALES, dirOf, isLocale, type Locale } from "@/lib/locales";
import { fontVars } from "@/lib/fonts";
import { organizationJsonLd } from "@/lib/jsonld";
import { JsonLd } from "@/components/seo/JsonLd";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rakeezsolutions.com";

/* Inlined at build time. There is no runtime env under a static export. */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};

  const isAr = lang === "ar";

  return {
    metadataBase: new URL(SITE_URL),
    title: isAr
      ? "حلول ركيز | تطوير المواقع والتطبيقات في الرياض"
      : "Rakeez Solutions | Website & App Development in Riyadh",
    description: isAr
      ? "ركيز للحلول والاستشارات في الرياض: تطوير المواقع وتطبيقات الجوال والأنظمة المخصصة، والاستضافة والدعم، والتسويق، وكاميرات المراقبة والأنظمة الأمنية."
      : "Rakeez Solutions in Riyadh: websites, mobile apps and custom systems, hosting and support, marketing, and CCTV and security systems, from one partner.",
    alternates: {
      canonical: `/${lang}/`,
      languages: { en: "/en/", ar: "/ar/", "x-default": "/" },
    },
    openGraph: {
      type: "website",
      siteName: "Rakeez Solutions",
      url: `/${lang}/`,
      locale: isAr ? "ar_SA" : "en_US",
      alternateLocale: isAr ? "en_US" : "ar_SA",
    },
    verification: {
      google: "vtMBZ1rgHMEfbWzhkM1V6GiRyYgPLxn1Laco4_TaKOw",
    },
  };
}

export default async function LangLayout({
  children,
  params,
}: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const locale = lang as Locale;
  return (
    <html
      lang={locale}
      dir={dirOf(locale)}
      className={fontVars}
    >
      <head>
        <JsonLd data={organizationJsonLd(locale)} />
      </head>
      <body className="min-h-dvh">
        <IntroSplash />
        <Cursor />
        <SmoothScroll />
        {children}

        {/* Omitted entirely when unset rather than rendered with a blank id —
            an empty gaId still injects gtag.js and reports to no property.
            NOTE: this loads before any consent gate. Saudi PDPL and the site's
            EU visitors may require one; that is a client decision, and the
            single env var is the switch. */}
        {GA_ID ? <GoogleAnalytics gaId={GA_ID} /> : null}
      </body>
    </html>
  );
}
