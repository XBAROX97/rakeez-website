import type { IconName } from "@/components/ui/Icon";
import { SERVICES, type ServiceId } from "@/data/services";
import { servicePath } from "@/data/serviceSlugs";
import type { Dict } from "@/dictionaries/types";
import type { Locale } from "@/lib/locales";
import { PinnedServices } from "./PinnedServices";
import { SERVICE_IMAGES } from "./serviceImages";
import s from "./Services.module.css";

export const SERVICE_ICON: Record<ServiceId, IconName> = {
  web: "monitor",
  mobile: "phone",
  software: "chart",
  hosting: "cloud",
  marketing: "megaphone",
  security: "shield",
};

/** The running strip under the hero: every service, scrolling. */
export function Strip({ dict }: { dict: Dict }) {
  const items = dict.strip.items;
  return (
    <div className={s.strip} aria-hidden="true">
      <div className={s.track}>
        {[...items, ...items].map((item, i) => (
          <span key={i}>{item}</span>
        ))}
      </div>
    </div>
  );
}

/**
 * Pinned, scroll-driven list of the six services. The panel shows a real
 * screenshot (or small gallery) for services with delivered work, and the
 * morphing gold line-art for the rest. Falls back to a stacked card list on
 * touch devices, screens under 900px, and prefers-reduced-motion.
 */
export function Services({ dict, locale }: { dict: Dict; locale: Locale }) {
  const t = dict.services;
  const items = SERVICES.map(({ id, images }, index) => ({
    id,
    index,
    name: t.items[id].title,
    desc: t.items[id].desc,
    icon: SERVICE_ICON[id],
    href: servicePath(locale, id),
    images: SERVICE_IMAGES[id],
    previewImages: images,
    previewAlt: t.items[id].alt,
  }));

  return (
    <section id="services" className="section">
      <div className="wrap">
        <div className="head">
          <div>
            <p className="eyebrow">{t.subtitle}</p>
            <h2 className="h2">{t.title}</h2>
          </div>
          <p className="lead">{t.lead}</p>
        </div>

        <PinnedServices items={items} more={t.more} />
      </div>
    </section>
  );
}
