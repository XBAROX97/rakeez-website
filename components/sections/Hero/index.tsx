import Image from "next/image";

import { Magnetic } from "@/components/fx/Magnetic";
import { ParticleMark } from "@/components/fx/ParticleMark";
import { Spotlight } from "@/components/fx/Spotlight";
import { Icon } from "@/components/ui/Icon";
import { STATS } from "@/data/stats";
import type { Dict } from "@/dictionaries/types";
import { anchor } from "@/lib/anchor";
import s from "./Hero.module.css";

/**
 * The first screen: proposition on one side, the company's own product on the
 * other. The screenshots are Rakeez HR, real work, not stock art.
 */
export function Hero({ dict }: { dict: Dict }) {
  const t = dict.hero;
  const stat = (key: (typeof STATS)[number]["key"]) =>
    STATS.find((x) => x.key === key)!.value;

  return (
    <section id="hero" className={`navy ${s.hero}`}>
      <ParticleMark className={s.mark} />
      <Spotlight />
      <div className={`wrap ${s.grid}`}>
        <div className={s.copy}>
          <p className={`${s.pill} rise`}>
            <b>{t.pillTag}</b>
            <span>{t.pill}</span>
          </p>
          <h1 className={`${s.h1} rise-1`}>
            <span className={s.lineMask}>
              <span className={s.lineInner}>{t.h1a}</span>
            </span>{" "}
            <span className={s.lineMask}>
              <span className={`${s.lineInner} ${s.lineGold}`}>
                <em>{t.h1em}</em>
                {t.h1b}
              </span>
            </span>
          </h1>
          <p className={`${s.sub} rise rise-2`}>{t.sub}</p>
          <div className={`${s.ctas} rise rise-3`}>
            <Magnetic>
              <a className="btn btn-gold" href={anchor("contact")}>
                {t.cta1} <Icon name="arrow" size={18} className="flip" />
              </a>
            </Magnetic>
            <a className="btn btn-ghost" href={anchor("work")}>
              {t.cta2}
            </a>
          </div>
          <dl className={`${s.trust} rise rise-4`}>
            <div>
              <dt className="ltr">{stat("projects")}</dt>
              <dd>{t.trust.delivered}</dd>
            </div>
            <div>
              <dt className="ltr">{stat("satisfaction")}</dt>
              <dd>{t.trust.satisfaction}</dd>
            </div>
            <div>
              <dt className="ltr">{t.trust.bilingualValue}</dt>
              <dd>{t.trust.bilingual}</dd>
            </div>
          </dl>
        </div>

        <div className={`${s.visual} rise rise-2`}>
          <div className={`${s.glass} ${s.screen}`}>
            <div className={s.dots} aria-hidden="true">
              <i />
              <i />
              <i />
            </div>
            <Image
              src="/portfolio/rakeez-hr.webp"
              alt={t.shotAlt}
              width={1400}
              height={900}
              priority
              sizes="(max-width: 980px) 92vw, 540px"
            />
          </div>
          <div className={`${s.glass} ${s.phone}`}>
            <Image
              src="/portfolio/rakeez-hr-mobile.webp"
              alt={t.phoneAlt}
              width={1794}
              height={876}
              sizes="200px"
            />
          </div>
          <div className={`${s.glass} ${s.chip}`}>
            <span className={s.chipIcon}>
              <Icon name="check" size={20} strokeWidth={2.6} />
            </span>
            <span>
              <small>{t.chipSmall}</small>
              <strong>{t.chipStrong}</strong>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
