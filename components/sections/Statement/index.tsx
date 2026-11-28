import type { Dict } from "@/dictionaries/types";
import s from "./Statement.module.css";
import { StatementScene } from "./StatementScene";

const DOT_COUNT = 18;

/**
 * Fixed at build time (this is a static export, so this server component
 * only ever runs once, not per-visit): loose gold dots scattered toward the
 * inline edges, never the center, so they never sit behind or compete with
 * the text. Listed top to bottom, so they light up in the same direction
 * the text does as StatementScene drives both off one scroll progress value.
 */
const DOTS = Array.from({ length: DOT_COUNT }, (_, i) => {
  const onStartEdge = Math.random() < 0.5;
  return {
    x: onStartEdge ? Math.random() * 20 : 80 + Math.random() * 20,
    y: 6 + (i / (DOT_COUNT - 1)) * 88 + (Math.random() * 8 - 4),
    size: 3 + Math.random() * 5,
    duration: 6 + Math.random() * 6,
    delay: Math.random() * -10,
  };
});

/** The line between the hero and the services: one sentence, lit up as you scroll. */
export function Statement({ dict }: { dict: Dict }) {
  const t = dict.statement;
  return (
    <section id="statement" className={`navy ${s.statement}`}>
      <div className={s.pin}>
        <StatementScene text={t.text} highlight={t.highlight} dots={DOTS} />
      </div>
    </section>
  );
}
