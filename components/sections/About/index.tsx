import Image from "next/image";

import { CountUp } from "@/components/fx/CountUp";
import { Icon } from "@/components/ui/Icon";
import { CLIENTS } from "@/data/clients";
import { STATS } from "@/data/stats";
import type { Dict } from "@/dictionaries/types";
import s from "./About.module.css";

/** Stats (overlapping the navy band above), who we are, journey, client logos. */
export function About({ dict }: { dict: Dict }) {
  const t = dict.about;

  return (
    <section id="about" className={s.about}>
      <div className="wrap">
        <dl className={s.stats}>
          {STATS.map(({ key, value }) => {
            const num = value.replace(/[+%]/, "");
            const sign = value.slice(num.length);
            return (
              <div key={key} className={`${s.stat} reveal`}>
                <dt>{t.stats[key]}</dt>
                <dd className="ltr">
                  <CountUp value={Number(num)} />
                  <span>{sign}</span>
                </dd>
              </div>
            );
          })}
        </dl>

        <div className={s.split}>
          <div className="reveal">
            <p className="eyebrow">{t.eyebrow}</p>
            <h2 className="h2">{t.title}</h2>
            <p className="lead">{t.body}</p>
          </div>
          <ul className={s.points}>
            {t.points.map((p) => (
              <li key={p.t} className="reveal">
                <span className={s.tick}>
                  <Icon name="check" size={18} strokeWidth={2.6} />
                </span>
                <div>
                  <h3>{p.t}</h3>
                  <p>{p.d}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <h3 className={s.journeyTitle}>{t.timelineTitle}</h3>
        <ol className={s.timeline}>
          {t.timeline.map((x) => (
            <li key={x.year} className="reveal">
              <span className={s.year}>{x.year}</span>
              <h4>{x.title}</h4>
              <p>{x.desc}</p>
            </li>
          ))}
        </ol>

        <div className={s.clients}>
          <p>{dict.clientsSection.title}</p>
          <div className={s.marquee}>
            <div className={s.track}>
              {[...CLIENTS, ...CLIENTS].map((c, i) => {
                const dup = i >= CLIENTS.length;
                return (
                  <span key={`${c.file}-${i}`} className={s.logo} aria-hidden={dup || undefined}>
                    <Image
                      src={`/clients/${c.file}`}
                      alt={dup ? "" : c.name ?? ""}
                      width={c.w}
                      height={c.h}
                    />
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
