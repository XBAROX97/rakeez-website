import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { Locale } from "./locales";

/* ---------------------------------------------------------------------------
 * THE SHARE CARD.
 *
 * One 1200x630 PNG per page, rendered by Satori at BUILD time and written into
 * out/ — nothing runs at request time, which is the only way this works under
 * `output: "export"`.
 *
 * Before this, the site emitted no og:image at all and `twitter:card` resolved
 * to `summary`. A link pasted into WhatsApp — which is where a large share of
 * Saudi referral traffic actually travels — rendered as a bare line of text.
 *
 * THE PALETTE IS LITERAL HERE, AND ONLY HERE. Satori has no CSS custom
 * properties: it never loads globals.css, so `var(--mark)` resolves to nothing
 * and the card renders transparent. The values below mirror the token layer and
 * must be changed with it; scripts/audit.mjs exempts this one file from the
 * raw-colour rule and names it, so the exemption cannot spread by accident.
 *
 * --mark is the ground rather than the ink. It measures 1.47:1 on paper and can
 * never be text, but near-black ON it is 11.87:1 — the strongest surface the
 * brand has, and the one that survives being a 300px thumbnail in a chat list.
 * ------------------------------------------------------------------------- */

/** = --mark. */
const GROUND = "#fcc817";
/** = --mark-fg. Near-black in both themes; 11.87:1 on the ground above. */
const INK = "#141310";

export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

/**
 * Satori cannot read woff2, which is the only format next/font emits, so the
 * card cannot share the page's font pipeline. Two subset TTFs live in
 * assets/og/ instead: Archivo instanced at wght=800 for Latin (the .display
 * weight), and IBM Plex Sans Arabic at 700 for Arabic — 700 because that is
 * Plex Arabic's ceiling and what :lang(ar) .display already steps down to.
 *
 * Read from disk rather than fetched, so a Google Fonts hiccup cannot fail a
 * deploy that had nothing to do with fonts.
 */
export async function ogFont(locale: Locale) {
  const file = locale === "ar" ? "og-arabic.ttf" : "og-latin.ttf";
  const data = await readFile(join(process.cwd(), "assets", "og", file));

  return [
    {
      name: "og",
      data,
      weight: locale === "ar" ? (700 as const) : (800 as const),
      style: "normal" as const,
    },
  ];
}

/**
 * A run of text, laid out in the right visual order for its script.
 *
 * SATORI DOES NOT REORDER BIDI TEXT. It shapes Arabic correctly — the letters
 * join — but it places the WORDS left to right, so a logical-order string
 * renders back to front. `direction: rtl` does not fix it, on the container or
 * on the text node; both were built and inspected, and both produced the same
 * reversed line. That failure is the dangerous kind: it looks like Arabic to
 * anyone who does not read it.
 *
 * So each word becomes its own flex item and the row runs `row-reverse`.
 * Reversing the array instead would break the moment a title wrapped, because
 * the first visual line would then hold the last logical words; laying it out
 * this way wraps correctly, since the flex line itself fills from the right.
 *
 * columnGap is 0 ON PURPOSE. Satori lays each word box out wider than its
 * glyphs, which already produces a generous word space; any gap added here
 * sits on top of that and reads as justified text. Measured against the built
 * PNG at 0 and at 0.24em — 0 is the tighter and the correct one.
 */
function Run({
  text,
  isAr,
  style,
}: {
  text: string;
  isAr: boolean;
  style?: React.CSSProperties;
}) {
  if (!isAr) return <div style={{ display: "flex", ...style }}>{text}</div>;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row-reverse",
        flexWrap: "wrap",
        justifyContent: "flex-start",
        columnGap: 0,
        ...style,
      }}
    >
      {text.split(/\s+/).map((word, i) => (
        <div key={i} style={{ display: "flex", flexShrink: 0 }}>
          {word}
        </div>
      ))}
    </div>
  );
}

export function OgCard({
  locale,
  title,
  kicker,
  wordmark,
}: {
  locale: Locale;
  title: string;
  kicker: string;
  wordmark: string;
}) {
  const isAr = locale === "ar";

  /* Arabic letterforms join, so the display tracking that makes Latin read as
     the brand voice severs them here — the same reason :lang(ar) .apparatus
     zeroes letter-spacing in globals.css. Uppercase is a no-op in a script
     with no case. */
  const displayTracking = isAr ? 0 : -2.6;
  const labelTracking = isAr ? 0 : 2.6;
  const upper = isAr ? "none" : "uppercase";

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: GROUND,
        color: INK,
        padding: "58px 64px",
        fontFamily: "og",

        /* NO `direction: rtl` HERE, and that is deliberate.
           Satori already resolves the bidi order of an Arabic run on its own.
           Setting direction on top of that reverses the resolved order a
           second time, which renders every line word-reversed — the letters
           still join correctly, so it looks like real Arabic and reads
           backwards. Verified against the built PNG, not assumed.
           Alignment is what is actually wanted, so alignment is what is set,
           and as BOX alignment — text-align is not inherited down to the word
           boxes in <Run> and would do nothing for them either way. */
        alignItems: isAr ? "flex-end" : "flex-start",
      }}
    >
      {/* --- the lockup ------------------------------------------------- */}
      {/* row-reverse rather than direction, for the reason above: the mark
          belongs on the reading edge, which is the right on an Arabic card. */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 22,
          flexDirection: isAr ? "row-reverse" : "row",
        }}
      >
        {/* The mark, redrawn as geometry — see components/brand/Mark.tsx. The
            filled block is --mark on the page, which would vanish into this
            ground, so on the card it is the ink at low opacity instead. */}
        <svg width={78} height={49} viewBox="0 0 189 119">
          <rect x="43" y="29" width="55" height="90" fill={INK} opacity="0.14" />
          <g fill="none" stroke={INK} strokeLinecap="butt">
            <g strokeWidth={7}>
              <path d="M71.5 0 L71.5 105" />
              <path d="M70 1 L113 1" />
              <path d="M111.5 0 L111.5 118" />
              <path d="M70 105 L152 105" />
              <path d="M111 38 L27 76" />
              <path d="M26.5 76 L26.5 118" />
              <path d="M112 43 L150.5 66.5" />
              <path d="M150.5 66 L150.5 105" />
            </g>
            <g strokeWidth={10.5}>
              <path d="M0 116 L28 116" />
              <path d="M110 116.5 L189 116.5" />
            </g>
          </g>
        </svg>

        <Run
          text={wordmark}
          isAr={isAr}
          style={{
            fontSize: 27,
            letterSpacing: labelTracking,
            textTransform: upper,
          }}
        />
      </div>

      {/* --- the subject ------------------------------------------------- */}
      <Run
        text={title}
        isAr={isAr}
        style={{
          maxWidth: 1010,
          fontSize: isAr ? 64 : 78,
          lineHeight: isAr ? 1.3 : 1.0,
          letterSpacing: displayTracking,
          textTransform: upper,
        }}
      />

      {/* --- the rule and the place -------------------------------------- */}
      {/* alignSelf stretches this back to the full measure — the column above
          is aligned to one edge, which would otherwise shrink the rule to the
          width of the words under it. */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignSelf: "stretch",
          alignItems: isAr ? "flex-end" : "flex-start",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "100%",
            height: 2,
            background: INK,
            opacity: 0.3,
            marginBottom: 20,
          }}
        />
        <Run
          text={kicker}
          isAr={isAr}
          style={{
            fontSize: 21,
            letterSpacing: labelTracking,
            textTransform: upper,
          }}
        />
      </div>
    </div>
  );
}
