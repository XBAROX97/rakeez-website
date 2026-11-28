import type { SectionId } from "@/data/sections";
import type { Locale } from "./locales";

/**
 * The href for an in-page jump.
 *
 * Every anchor on this site points at a section id, and that id is
 * simultaneously the DOM id, the dictionary key under `sections`, and the nav
 * target. The two NAV -> SECTION maps (Header/links.ts, Footer/index.tsx) are
 * `satisfies`-checked and break loudly when a section is renamed. Bare strings
 * were not: `href="#portfolio"` in the hero, `href="#services"` seven times in
 * the footer, `PLATE_HREF = "#contact"`, and the skip link all went dead
 * silently the moment a landmark was renamed.
 *
 * Routing them through here makes the whole class type-checked. scripts/audit.mjs
 * errors on any literal `href="#` outside this file, so it stays that way.
 */
export const anchor = (id: SectionId) => `#${id}` as const;

/**
 * The same destination, addressed from a page that is not the document.
 *
 * The service pages carry the same five-item nav, and on them `#services`
 * points at a section that is not in the DOM — the link would simply do
 * nothing. This resolves through the locale root first: `/en/#services`.
 *
 * It is also a real href rather than a fragment, which is the only way a
 * crawler walks from a service page back into the document. The trailing
 * slash before the fragment is required: `trailingSlash: true` means
 * `/en#services` would redirect, and a redirect on every nav click is a
 * crawl-budget cost for nothing.
 */
export const crossAnchor = (locale: Locale, id: SectionId) =>
  `/${locale}/${anchor(id)}` as const;
