import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge has to be TAUGHT this project's type scale.
 *
 * The scale is numeric — `text-1` … `text-8` (9.5px … a 44-138px clamp) — and
 * tailwind-merge ships knowing only the t-shirt names. It therefore classified
 * `text-5` as a text-COLOUR, decided it conflicted with `text-ink`, and dropped
 * whichever came first. Silently:
 *
 *   twMerge("font-display text-8 text-ink")  ->  "font-display text-ink"
 *   twMerge("text-1 text-ink-4")             ->  "text-ink-4"
 *
 * Every heading merged through cn() alongside a colour lost its size and fell
 * back to 1rem. Sections had begun working around it by avoiding cn() entirely
 * and hand-concatenating strings, which works but means no caller can safely
 * override a shared component's classes — the thing cn() exists to allow.
 *
 * Registering the eight sizes under `font-size` fixes it at the root. Colours
 * are untouched: `ink`/`ink-4`/`amber` are not in this list, so they still
 * resolve as text-colour, and `text-balance` / `text-start` remain in their own
 * groups.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["1", "2", "3", "4", "5", "6", "7", "8"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
