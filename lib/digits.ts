/**
 * NUMERAL POLICY — read before "fixing" Arabic numbers.
 *
 * This site renders Western digits (0-9) in Arabic too. That is a decision, not
 * an oversight:
 *
 *  - Saudi usage is predominantly Western digits. ZATCA certificates, the CR,
 *    road signage and the client's own registration documents all use them.
 *  - The translator wrote Western digits into ar.json ("2000 ريال",
 *    "9 صباحاً", "مبنى 4308"). Converting at render time would contradict the
 *    copy of record and desynchronise the two locales.
 *  - Mixing conventions inside one page is worse than either convention. The
 *    old site converted only the phone number, which produced exactly that.
 *
 * Latin document codes (phone, CR, VAT, short address) additionally need
 * direction isolation so RTL context cannot reorder them — that is what
 * `<Code>` in components/type/Code.tsx is for.
 *
 * If the client asks for Arabic-Indic numerals, `toArabicIndic` below is the
 * single place to switch: apply it to prose and quantities, never to codes.
 */

const ARABIC_INDIC = "٠١٢٣٤٥٦٧٨٩";

/** Maps 0-9 to ٠-٩. Leaves every other character alone. */
export function toArabicIndic(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => ARABIC_INDIC[Number(d)]);
}
