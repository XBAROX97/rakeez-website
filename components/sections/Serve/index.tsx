import { Icon, type IconName } from "@/components/ui/Icon";
import type { Dict } from "@/dictionaries/types";
import s from "./Serve.module.css";

const ICONS: IconName[] = ["building", "utensils", "briefcase"];

export function Serve({ dict }: { dict: Dict }) {
  const t = dict.serve;
  return (
    <section className={`navy section ${s.serve}`}>
      <div className="wrap">
        <div className="head">
          <div className="reveal">
            <p className="eyebrow">{t.eyebrow}</p>
            <h2 className="h2">{t.title}</h2>
          </div>
        </div>
        <ul className={s.grid}>
          {t.items.map((item, i) => (
            <li key={item.t} className="reveal">
              <span className={s.icon}>
                <Icon name={ICONS[i] ?? "briefcase"} />
              </span>
              <h3>{item.t}</h3>
              <p>{item.d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
