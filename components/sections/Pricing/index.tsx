import { Icon } from "@/components/ui/Icon";
import { ADDONS, TIERS, type TierId } from "@/data/pricing";
import { SITE } from "@/data/site";
import type { Dict } from "@/dictionaries/types";
import { anchor } from "@/lib/anchor";
import { cn } from "@/lib/cn";
import { interpolate } from "@/lib/interpolate";
import s from "./Pricing.module.css";

type DiscountedId = Exclude<TierId, "custom">;

function isDiscounted(tier: {
  id: TierId;
  recommended: boolean;
}): tier is { id: DiscountedId; recommended: boolean } {
  return tier.id !== "custom";
}

export function Pricing({ dict }: { dict: Dict }) {
  const t = dict.pricing;
  const discountedTiers = TIERS.filter(isDiscounted);
  const custom = t.custom;
  const addons = t.addons;

  return (
    <section id="pricing" className={`section ${s.pricing}`}>
      <div className="wrap">
        <div className="head">
          <div className="reveal">
            <p className="eyebrow">{t.eyebrow}</p>
            <h2 className="h2">{t.title}</h2>
          </div>
          <p className="lead">{t.subtitle}</p>
        </div>

        <div className={s.offerWrap}>
          <p className={`${s.offerBanner} reveal`}>
            <Icon name="tag" size={16} strokeWidth={2.4} />
            {t.offerBanner}
          </p>
        </div>

        <div className={s.grid}>
          {discountedTiers.map(({ id, recommended }) => {
            const tier = t[id];
            /* "Get started" goes straight to WhatsApp with the chosen plan
               named in the message, rather than to the anonymous contact
               form — whoever replies already knows which package this is. */
            const whatsappHref = `${SITE.whatsapp}?text=${encodeURIComponent(
              interpolate(t.whatsappMessage, { plan: tier.name, price: tier.price }),
            )}`;
            return (
              <article key={id} className={cn(s.tier, recommended && s.featured, "reveal")}>
                {recommended ? <span className={s.badge}>{t.popular}</span> : null}
                <h3>{tier.name}</h3>
                <ul className={s.tags}>
                  {tier.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <p className={s.desc}>{tier.description}</p>
                <p className={s.from}>{t.from}</p>
                <p className={s.priceRow}>
                  <s className={s.oldPrice} aria-label={t.was}>
                    {tier.oldPrice}
                  </s>
                  <span className={s.price}>{tier.price}</span>
                </p>
                <span className={s.saveBadge}>
                  {t.save} {tier.savePercent}
                </span>
                <p className={s.delivery}>
                  <Icon name="clock" size={16} strokeWidth={2.2} />
                  <span>
                    {t.deliveryLabel}: <strong>{tier.delivery}</strong>
                  </span>
                </p>
                <ul>
                  {tier.features.map((f) => (
                    <li key={f}>
                      <Icon name="check" size={16} strokeWidth={2.6} />
                      {f}
                    </li>
                  ))}
                </ul>
                <a
                  className={cn("btn", recommended ? "btn-gold" : "btn-line")}
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {t.button}
                </a>
              </article>
            );
          })}

          <article className={cn(s.tier, s.customCard, "reveal")}>
            <div className={s.customInner}>
              <div className={s.customMain}>
                <h3 className={s.customTitle}>{custom.name}</h3>
                <ul className={cn(s.tags, s.tagsDark)}>
                  {custom.tags.map((tag) => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
                <p className={s.desc}>{custom.description}</p>
                <p className={s.price}>{custom.price}</p>
                <p className={cn(s.delivery, s.deliveryDark)}>
                  <Icon name="clock" size={16} strokeWidth={2.2} />
                  <span>
                    {t.deliveryLabel}: <strong>{custom.delivery}</strong>
                  </span>
                </p>
                <a className="btn btn-gold" href={anchor("contact")}>
                  {t.quote}
                </a>
              </div>
              <ul className={s.customFeatures}>
                {custom.features.map((f) => (
                  <li key={f}>
                    <Icon name="check" size={16} strokeWidth={2.6} />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        </div>

        <div className={s.addons}>
          <div className={`${s.addonsHead} reveal`}>
            <p className="eyebrow">{addons.eyebrow}</p>
            <h3 className={s.addonsTitle}>{addons.title}</h3>
            <p className={s.addonsLead}>{addons.subtitle}</p>
          </div>
          <ul className={s.addonGrid}>
            {ADDONS.map(({ id, icon }) => {
              const item = addons.items[id];
              return (
                <li key={id} className={`${s.addon} reveal`}>
                  <span className={s.addonIcon}>
                    <Icon name={icon} size={20} />
                  </span>
                  <span className={s.addonName}>{item.name}</span>
                  <span className={s.addonPrice}>
                    <small>{item.unit}</small>
                    <strong>{item.price}</strong>
                  </span>
                </li>
              );
            })}
          </ul>
          <div className={s.addonsCta}>
            <a
              className="btn btn-gold"
              href={`${SITE.whatsapp}?text=${encodeURIComponent(addons.whatsappMessage)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              {addons.cta}
            </a>
          </div>
        </div>

        <p className={s.marketingNote}>
          <a href={anchor("contact")}>{t.marketingNote}</a>
        </p>
      </div>
    </section>
  );
}
