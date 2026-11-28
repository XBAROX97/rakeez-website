/**
 * Two priced tiers plus "Digital transformation" (the custom card, priced on request). Prices live in the dictionary because the currency word is
 * translated ("SAR" / "ريال"); only the ordering and the recommendation flag
 * are structural.
 *
 * `recommended` is the section's one bold move — exactly one tier may carry it.
 */

export type TierId = "basic" | "professional" | "custom";

export const TIERS: ReadonlyArray<{ id: TierId; recommended: boolean }> = [
  { id: "basic", recommended: false },
  { id: "professional", recommended: true },
  { id: "custom", recommended: false },
] as const;

/**
 * "Build your package" add-ons. Names and prices live in the dictionary; this
 * list fixes the order and the icon for each card.
 */
export type AddonId =
  | "extraPage"
  | "extraLanguage"
  | "content"
  | "store"
  | "payment"
  | "bnpl"
  | "chatbot"
  | "logo"
  | "animation"
  | "support"
  | "rush";

export const ADDONS: ReadonlyArray<{
  id: AddonId;
  icon: "plus" | "globe" | "mail" | "briefcase" | "tag" | "chart" | "call" | "shield" | "monitor" | "clock";
}> = [
  { id: "extraPage", icon: "plus" },
  { id: "extraLanguage", icon: "globe" },
  { id: "content", icon: "mail" },
  { id: "store", icon: "briefcase" },
  { id: "payment", icon: "tag" },
  { id: "bnpl", icon: "chart" },
  { id: "chatbot", icon: "call" },
  { id: "logo", icon: "shield" },
  { id: "animation", icon: "monitor" },
  { id: "support", icon: "shield" },
  { id: "rush", icon: "clock" },
] as const;
