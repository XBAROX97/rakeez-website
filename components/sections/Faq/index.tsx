import { JsonLd } from "@/components/seo/JsonLd";
import { Icon } from "@/components/ui/Icon";
import type { Dict } from "@/dictionaries/types";
import { faqJsonLd } from "@/lib/jsonld";
import s from "./Faq.module.css";

/** Native <details>: works with no JavaScript, keyboard and screen readers. */
export function Faq({ dict }: { dict: Dict }) {
  const t = dict.faq;
  const items = Object.values(t.items);
  return (
    <section id="faq" className="section">
      <JsonLd data={faqJsonLd(items)} />
      <div className={`wrap ${s.split}`}>
        <div className="reveal">
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 className="h2">{t.title}</h2>
        </div>
        <div className={s.list}>
          {items.map((item, i) => (
            <details key={item.q} className={`${s.item} reveal`} open={i === 0}>
              <summary>
                <span>{item.q}</span>
                <Icon name="plus" size={20} className={s.plus} />
              </summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
