import type { Dict } from "@/dictionaries/types";

/**
 * The homepage's sections, in running order. `id` is the DOM id, the
 * dictionary key under `sections`, and the nav anchor target, so the three
 * cannot disagree.
 */
export type SectionId = keyof Dict["sections"] & string;

export const SECTIONS = [
  "hero",
  "services",
  "work",
  "about",
  "process",
  "pricing",
  "faq",
  "contact",
] as const satisfies ReadonlyArray<SectionId>;

/** The sections linked from the header nav, in order. */
export const NAV_SECTIONS = [
  "services",
  "work",
  "about",
  "pricing",
  "contact",
] as const satisfies ReadonlyArray<SectionId>;
