import { notFound } from "next/navigation";

import { Marquee } from "@/components/fx/Marquee";
import { About } from "@/components/sections/About";
import { Contact } from "@/components/sections/Contact";
import { Faq } from "@/components/sections/Faq";
import { Footer } from "@/components/sections/Footer";
import { Header } from "@/components/sections/Header";
import { Hero } from "@/components/sections/Hero";
import { Pricing } from "@/components/sections/Pricing";
import { Process } from "@/components/sections/Process";
import { Serve } from "@/components/sections/Serve";
import { Services, Strip } from "@/components/sections/Services";
import { Statement } from "@/components/sections/Statement";
import { Work } from "@/components/sections/Work";
import { anchor } from "@/lib/anchor";
import { getDictionary } from "@/lib/dictionary";
import { isLocale, type Locale } from "@/lib/locales";

/**
 * The homepage, in running order. Navy and light grounds alternate so
 * neighbouring sections never look like siblings:
 * hero (navy) · services · work (navy) · about · who we serve (navy) ·
 * process · pricing (white) · FAQ · contact (gold) · footer (navy).
 */
export default async function Page({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  const locale = lang as Locale;
  const dict = await getDictionary(locale);
  const other = locale === "ar" ? "en" : "ar";

  return (
    <>
      <a
        href={anchor("hero")}
        className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-[60] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:font-bold focus:text-navy"
      >
        {dict.nav.skip}
      </a>

      <Header dict={dict} locale={locale} atHome altHref={`/${other}/`} />

      <main id="main">
        <Hero dict={dict} />
        <Statement dict={dict} />
        <Strip dict={dict} />
        <Services dict={dict} locale={locale} />
        <Marquee text={dict.marquee.text} />
        <Work dict={dict} locale={locale} />
        <About dict={dict} />
        <Serve dict={dict} />
        <Process dict={dict} />
        <Pricing dict={dict} />
        <Faq dict={dict} />
        <Contact dict={dict} />
      </main>

      <Footer dict={dict} locale={locale} />
    </>
  );
}
