import { Magnetic } from "@/components/fx/Magnetic";
import { Icon, WhatsAppIcon, type IconName } from "@/components/ui/Icon";
import { MAP_LINK, SITE } from "@/data/site";
import type { Dict } from "@/dictionaries/types";
import { ContactForm } from "./Form";
import s from "./Contact.module.css";

export function Contact({ dict }: { dict: Dict }) {
  const t = dict.contact;
  const rows: { icon: IconName; label: string; value: string; href?: string; ltr?: boolean }[] = [
    { icon: "call", label: t.info.phone, value: SITE.phoneLabel, href: `tel:${SITE.phone}`, ltr: true },
    { icon: "mail", label: t.info.email, value: SITE.email, href: `mailto:${SITE.email}`, ltr: true },
    { icon: "pin", label: t.info.address, value: t.info.addressValue, href: MAP_LINK },
    { icon: "clock", label: t.info.hours, value: t.info.hoursValue },
  ];

  return (
    <section id="contact" className="section">
      <div className="wrap">
        <div className={s.ctaWrap}>
          <div className={s.glow} aria-hidden="true" />
          <div className={s.frame}>
            <div className={`${s.card} reveal`}>
              <div className={s.info}>
                <p className={s.eyebrow}>{t.eyebrow}</p>
                <h2 className="h2">{t.title}</h2>
                <p className={s.lead}>{t.lead}</p>
                <Magnetic>
                  <a className={`btn btn-navy ${s.wa}`} href={SITE.whatsapp} target="_blank" rel="noopener noreferrer">
                    <WhatsAppIcon /> {t.whatsapp}
                  </a>
                </Magnetic>
                <ul className={s.rows}>
                  {rows.map((r) => {
                    const inner = (
                      <>
                        <span className={s.rowIcon}>
                          <Icon name={r.icon} size={18} />
                        </span>
                        <span>
                          <small>{r.label}</small>
                          <b className={r.ltr ? "ltr" : undefined}>{r.value}</b>
                        </span>
                      </>
                    );
                    return (
                      <li key={r.icon}>
                        {r.href ? (
                          <a
                            href={r.href}
                            {...(r.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          >
                            {inner}
                          </a>
                        ) : (
                          <div>{inner}</div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
              <div className={s.formCard}>
                <h3>{t.formTitle}</h3>
                <ContactForm dict={dict} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
