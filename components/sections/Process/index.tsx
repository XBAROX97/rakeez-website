import { Icon } from "@/components/ui/Icon";
import type { Dict } from "@/dictionaries/types";
import { anchor } from "@/lib/anchor";
import s from "./Process.module.css";

/** A real sequence, so it is numbered. */
export function Process({ dict }: { dict: Dict }) {
  const t = dict.process;
  return (
    <section id="process" className="section">
      <div className={`wrap ${s.split}`}>
        <div className={`${s.intro} reveal`}>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 className="h2">{t.title}</h2>
          <p className="lead">{t.lead}</p>
          <a className="btn btn-gold" href={anchor("contact")}>
            {t.cta} <Icon name="arrow" size={18} className="flip" />
          </a>
        </div>
        <ol className={s.steps}>
          {t.steps.map((step, i) => (
            <li key={step.t} className="reveal">
              <span className={s.n}>{i + 1}</span>
              <div>
                <h3>{step.t}</h3>
                <p>{step.d}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
