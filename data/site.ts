/**
 * Organisation facts. NOT copy — nothing here is translated.
 *
 * The split is deliberate: `dictionaries/` holds every string a translator may
 * touch, `data/` holds the things that must be identical in both locales
 * (a phone number, a CR number, an asset path). Mixing them is how the old site
 * ended up with an Arabic-only pricing button and a missing key on the live page.
 */

export const SITE = {
  name: "Rakeez Solutions",
  url: "https://rakeezsolutions.com",

  /* Mailbox, not the website. Moved to .com with the domain (client, 2026-09-20),
     replacing it@rakeezsolutions.sa. It is the single source for every mailto:,
     the contact card and the JSON-LD, so changing it here changes all of them. */
  email: "info@rakeezsolutions.com",

  /** Dial string. Kept in E.164 with no spaces — this is the href, not the label. */
  phone: "+966536499916",
  /** Display label. Grouped for reading; still a Latin code, see note below. */
  phoneLabel: "+966 53 649 9916",

  whatsapp: "https://wa.me/966536499916",

  geo: { lat: 24.8241495, lng: 46.7484578 },
} as const;

/** Opens the pin in whatever map app the visitor has. */
export const MAP_LINK = `https://www.google.com/maps?q=${SITE.geo.lat},${SITE.geo.lng}`;

/**
 * Google's embed iframe. Loaded lazily and only on interaction — an always-on
 * third-party iframe costs ~900KB and sets cookies before consent.
 */
export const MAP_EMBED =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3621.1606780396337!2d46.74585527550683!3d24.824178177952966!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3e2efff9eaae1b97%3A0x567d68a0d1df6b33!2zUmFrZWV6IFNvbHV0aW9ucyAtINix2YPZitiyINin2YTYrdmE2YjZhA!5e0!3m2!1sen!2ssa!4v1788702602380!5m2!1sen!2ssa";

/**
 * ZATCA VAT certificate + National Address record.
 *
 * These are Latin document codes. They stay in Martian Mono inside
 * <bdi dir="ltr"> on Arabic pages too — a registration number is an identifier,
 * not a quantity, and re-rendering it in Arabic-Indic digits makes it fail a
 * copy-paste check against the certificate. Quantities (stats, prices, years)
 * DO get Arabic-Indic digits; see lib/digits.ts.
 */
export const LEGAL = {
  cr: "7051048473",
  vat: "314093078100003",
  shortAddress: "RUQA4308",
} as const;

export type SocialId =
  | "linkedin"
  | "x"
  | "instagram"
  | "facebook"
  | "tiktok"
  | "snapchat"
  | "whatsapp";

/**
 * Ordered by where the client's audience actually is, not alphabetically:
 * professional first, then reach, then the channels that are really support.
 */
export const SOCIALS: ReadonlyArray<{ id: SocialId; label: string; href: string }> = [
  { id: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/rakeez-rakeez-b792a2389/" },
  { id: "x", label: "X", href: "https://x.com/RakeezSolutions" },
  { id: "instagram", label: "Instagram", href: "https://www.instagram.com/rakeez_solutions/" },
  { id: "facebook", label: "Facebook", href: "https://www.facebook.com/people/Rakeez-Solutions/61581383070987/" },
  { id: "tiktok", label: "TikTok", href: "https://www.tiktok.com/@rakeezconsultations" },
  { id: "snapchat", label: "Snapchat", href: "https://www.snapchat.com/add/rakeezsolutions" },
  { id: "whatsapp", label: "WhatsApp", href: SITE.whatsapp },
] as const;
