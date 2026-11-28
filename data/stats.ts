import type { Dict } from "@/dictionaries/types";

/**
 * The four headline figures.
 *
 * SOURCE OF RECORD: the client, 2026-09-20, revising the figures the old site's
 * `AboutSection.tsx` had published (projects 50+ · clients 50+ · years 3+ ·
 * satisfaction 100%) downward to what the business can actually stand behind:
 *   projects 25+ · clients 23+ · years 2+ · satisfaction 92%
 * "clients" is the client's own arithmetic — 92% of 25 projects, i.e. the
 * satisfied share of the work — and is stated as a count, not re-derived here.
 *
 * They live in this file, as data, precisely so nobody re-derives them in a
 * component: an earlier pass rendered "30+ clients" and "5+ years", neither of
 * which appears in any source. A statistic about the client's business is a
 * factual claim; it is not a design decision and must never be invented, or
 * rounded up, to make a line scan better.
 *
 * One list serves both locales — the Arabic page renders these same strings,
 * bidi-isolated by `Code`. Do not fork them per language.
 */

export type Stat = {
  key: keyof Dict["about"]["stats"];
  /** Rendered verbatim. The "+" and "%" are part of the claim, not formatting. */
  value: string;
};

export const STATS = [
  { key: "projects", value: "25+" },
  { key: "clients", value: "23+" },
  { key: "years", value: "2+" },
  { key: "satisfaction", value: "92%" },
] as const satisfies ReadonlyArray<Stat>;
