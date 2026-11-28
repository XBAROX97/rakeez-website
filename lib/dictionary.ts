import "server-only";
import type { Dict } from "@/dictionaries/types";
import type { Locale } from "./locales";

const loaders: Record<Locale, () => Promise<Dict>> = {
  en: () => import("@/dictionaries/en.json").then((m) => m.default as Dict),
  ar: () => import("@/dictionaries/ar").then((m) => m.default),
};

/**
 * Server-only. Sections receive the dictionary (or a slice of it) as props;
 * there is no client-side t() and no translation context, so none of this
 * reaches the browser bundle.
 */
export function getDictionary(locale: Locale): Promise<Dict> {
  return loaders[locale]();
}
