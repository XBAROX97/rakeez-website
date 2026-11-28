import { Icon } from "@/components/ui/Icon";
import { ALL_PROJECTS } from "@/data/projects";
import { workPath } from "@/data/workSlugs";
import type { Dict } from "@/dictionaries/types";
import { anchor } from "@/lib/anchor";
import type { Locale } from "@/lib/locales";
import { HorizontalWork } from "./HorizontalWork";
import s from "./Work.module.css";

export function Work({ dict, locale }: { dict: Dict; locale: Locale }) {
  const t = dict.work;
  const items = ALL_PROJECTS.map((p) => {
    const pt = t.projects[p.id];
    return {
      id: p.id,
      href: workPath(locale, p.id),
      file: p.file,
      w: p.w,
      h: p.h,
      focus: p.focus,
      kind: pt.kind,
      title: pt.title,
      desc: pt.desc,
    };
  });

  return (
    <section id="work" className={`navy section ${s.work}`}>
      <div className="wrap">
        <div className="head">
          <div>
            <p className="eyebrow">{t.eyebrow}</p>
            <h2 className="h2">{t.title}</h2>
            <p className="lead">{t.lead}</p>
          </div>
          <a className="btn btn-ghost" href={anchor("contact")}>
            {t.all} <Icon name="arrow" size={18} className="flip" />
          </a>
        </div>
      </div>
      <HorizontalWork items={items} viewLabel={t.view} />
    </section>
  );
}
