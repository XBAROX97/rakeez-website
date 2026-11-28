/**
 * Design-brief linter. Run with `node scripts/audit.mjs`.
 *
 * The Rakeez brief has rules that a type-checker cannot see: no physical
 * direction properties (they silently break RTL), no emoji as UI, no banned
 * marketing verbs, and translated apparatus must not be set in a Latin-only
 * monospace. Each of those has shipped on the old site at least once.
 *
 * Exit code 1 on any ERROR so it can gate a build.
 */
import { readFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join, relative, extname } from "node:path";

const ROOT = process.cwd();
const SRC_DIRS = ["app", "components", "lib", "data"];

const findings = [];
const add = (level, file, line, rule, detail) =>
  findings.push({ level, file, line, rule, detail });

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, out);
    else if ([".ts", ".tsx", ".css"].includes(extname(p))) out.push(p);
  }
  return out;
}

const files = SRC_DIRS.flatMap((d) => {
  try { return walk(join(ROOT, d)); } catch { return []; }
});

/* ------------------------------------------------------------------ *
 * 1. Physical direction properties — the #1 mechanical RTL failure.
 * ------------------------------------------------------------------ */
const PHYSICAL = [
  [/(?<![\w-])(ml|mr|pl|pr)-(?![\w]*\()[\w./[\]-]+/g, "use ms-/me-/ps-/pe-"],
  [/(?<![\w-])(left|right)-[\w./[\]-]+/g, "use start-/end-"],
  [/(?<![\w-])text-(left|right)(?![\w-])/g, "use text-start/text-end"],
  [/(?<![\w-])(border|rounded)-(l|r)(?![\w-])/g, "use -s/-e logical variants"],
  [/(?<![\w-])(margin|padding)-(left|right)\b/g, "use -inline-start/-inline-end"],
  [/(?<![\w-])(?<!inset-)\b(left|right)\s*:/g, "use inset-inline-start/end"],
];

/* Tailwind's own arbitrary-value and data-attr syntax produces false hits. */
const PHYSICAL_EXEMPT = /translate|scale-x|border-r-0\b|gradient-to-(l|r)\b/;

/* ------------------------------------------------------------------ *
 * 2. Banned copy (design skill, Rule 0).
 * ------------------------------------------------------------------ */
const BANNED_COPY = [
  /\bElevate\b/i, /\bSeamlessly\b/i, /\bUnlock\b/i,
  /take your .{1,24} to the next level/i,
  /in today'?s fast-paced world/i,
];

/* ------------------------------------------------------------------ *
 * 3. Emoji used as UI (the old site used 📍 as a contact icon).
 * ------------------------------------------------------------------ */
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/u;

/* ------------------------------------------------------------------ *
 * 3b. The hairline system's own rules.
 *
 * This design has no rounded corners, no shadows, and one easing curve.
 * Those are not stylistic preferences that a future edit can quietly
 * relax — they are the entire difference between this page and the
 * default component-library look the client rebuilt the site to escape.
 * A type-checker cannot see any of them, so they live here.
 * ------------------------------------------------------------------ */
/* The 2026-11 navy & gold redesign retired the hairline system's bans on
   radius, shadows and a single easing curve. Rounded cards and soft shadows
   are now part of the brand (see .claude/skills/rakeez-design). */
const SYSTEM = [];

/* Identifiers from the design system this replaced. Left in place they get
   copied forward by pattern-matching and quietly resurrect a dead system. */
const DEAD = [];

/* ------------------------------------------------------------------ *
 * 3c. One spelling of the brand, in both scripts.
 *
 * Three Arabic spellings were shipping simultaneously — one in the page title
 * and JSON-LD, a second in the hero, a third in the footer copyright — which
 * splits Arabic brand search across three entities that Google has no reason
 * to treat as one company. The old site added a fourth, padded with kashida,
 * which additionally fails an exact-match query for the name. English had its
 * own: a dropped vowel in one FAQ question.
 *
 * ERROR, not WARN. A variant reintroduced by a copy edit is invisible in
 * review and costs brand traffic silently, which is precisely how three of
 * them accumulated in the first place.
 * ------------------------------------------------------------------ */
/**
 * THE ONE LEGITIMATE راكيز ON THE SITE.
 *
 * The registered legal name, confirmed against the commercial registration by
 * the client (2026-09-20). It does not match the trading brand حلول ركيز, and
 * it is not supposed to: a CR entry is a legal fact, not a branding choice.
 *
 * Exempt as a PHRASE, not as a pattern or a file. The string is cut out before
 * the rule below runs, so راكيز anywhere else — including one character
 * different from this — still fails the build. Loosening the rule itself, or
 * allowlisting the files this appears in, would have let the spelling drift
 * back in everywhere those files are edited.
 */
const LEGAL_NAME_AR = "شركة راكيز سولوشنز كونسلتينغ";

/** Blank the registered name so the brand rule cannot see the راكيز inside it. */
const exceptLegalName = (s) => s.split(LEGAL_NAME_AR).join(" ");

const BRAND = [
  [/راكيز/g,
    "the Arabic brand is حلول ركيز — this spelling carries an extra alef"],
  [/رقيز/g,
    "the Arabic brand is حلول ركيز — this spells a different word"],
  [/ـ/g,
    "kashida (tatweel) is presentational padding; it breaks exact-match search on the name"],
  [/\bRakez\b/g, "the English brand is Rakeez Solutions"],
];

/* Every in-page link must go through anchor(), which is typed against
   SectionId. A bare href="#..." goes dead silently on a rename — which is
   exactly how the hero's #portfolio link would have broken. */
const BARE_ANCHOR = /href=["'`]#/g;

/* Colour belongs to the token layer. A raw hex in a component is how
   #fcc817 ends up as text somewhere it measures 1.47:1. */
const RAW_HEX = /#[0-9a-fA-F]{6}(?![0-9a-fA-F])/g;

/**
 * Blank every comment span, preserving line and column offsets so reported
 * line numbers stay true.
 *
 * The previous version skipped only lines whose FIRST character was `*` or
 * `//`, which meant a rule fired on any continuation line of a block comment.
 * That matters more now than it did: several of these checks look for the
 * names of the design system this one replaced, and the comments explaining
 * why those names are gone are exactly the text that must be allowed to
 * mention them. A linter that forbids describing its own history produces
 * undocumented code.
 *
 * String literals are stepped over, not blanked — `href="#..."` and a
 * `cubic-bezier(...)` inside a template literal must still be caught, and it
 * also stops `https://` being read as a line comment.
 */
function blankComments(text) {
  const out = text.split("");
  let i = 0;
  const n = text.length;
  let block = false;
  let lineC = false;
  let str = null;

  while (i < n) {
    const c = text[i];
    const d = text[i + 1];

    if (block) {
      if (c === "*" && d === "/") { out[i] = out[i + 1] = " "; i += 2; block = false; continue; }
      if (c !== "\n") out[i] = " ";
      i++; continue;
    }
    if (lineC) {
      if (c === "\n") { lineC = false; i++; continue; }
      out[i] = " "; i++; continue;
    }
    if (str) {
      if (c === "\\") { i += 2; continue; }
      if (c === str) str = null;
      i++; continue;
    }
    if (c === "/" && d === "*") { out[i] = out[i + 1] = " "; i += 2; block = true; continue; }
    if (c === "/" && d === "/") { out[i] = out[i + 1] = " "; i += 2; lineC = true; continue; }
    if (c === '"' || c === "'" || c === "`") { str = c; i++; continue; }
    i++;
  }
  return out.join("");
}

for (const abs of files) {
  const file = relative(ROOT, abs).split("\\").join("/");
  const text = readFileSync(abs, "utf8");
  const lines = blankComments(text).split("\n");
  const original = text.split("\n");

  lines.forEach((raw, i) => {
    const n = i + 1;
    const line = (original[i] ?? raw).trim();
    if (!raw.trim()) return;

    for (const [re, hint] of PHYSICAL) {
      re.lastIndex = 0;
      for (const m of raw.matchAll(re)) {
        if (PHYSICAL_EXEMPT.test(m[0])) continue;
        add("ERROR", file, n, "rtl/physical-property", `"${m[0]}" — ${hint}`);
      }
    }

    for (const re of BANNED_COPY)
      if (re.test(raw)) add("ERROR", file, n, "copy/banned-phrase", line.slice(0, 90));

    if (EMOJI.test(raw) && !file.endsWith("audit.mjs"))
      add("WARN", file, n, "ui/emoji", line.slice(0, 90));

    /* Translated apparatus in Martian Mono renders as fallback in Arabic —
       globals.css deliberately does NOT remap --f-mono under :lang(ar).
       font-mono is only correct for Latin codes, which belong in <Code>.

       ERROR, not WARN: this was the single most widespread defect across the
       three source charters, and a warning did not stop it recurring. */
    if (/\bfont-mono\b/.test(raw) && !/Code\.tsx/.test(file) && extname(abs) !== ".css")
      add("ERROR", file, n, "i18n/mono-apparatus",
        "font-mono is Latin-only; use font-label for translated text, <Code> for codes");

    /* --- the hairline system's own rules --------------------------- */

    for (const [re, hint] of SYSTEM) {
      re.lastIndex = 0;
      for (const m of raw.matchAll(re))
        add("ERROR", file, n, "system/house-style", `"${m[0].slice(0, 40)}" — ${hint}`);
    }

    for (const [re, hint] of DEAD) {
      re.lastIndex = 0;
      for (const m of raw.matchAll(re))
        add("ERROR", file, n, "system/dead-identifier", `"${m[0]}" — ${hint}`);
    }

    /* Comments are already blanked above, so the notes explaining which
       spellings are wrong do not trip the rule that forbids them. The
       registered legal name is cut out for the same reason — see LEGAL_NAME_AR. */
    const brandScan = exceptLegalName(raw);
    for (const [re, hint] of BRAND) {
      re.lastIndex = 0;
      for (const m of brandScan.matchAll(re))
        add("ERROR", file, n, "brand/spelling", `"${m[0]}" — ${hint}`);
    }

    /* globals.css owns .hover-line and the frame; the sheet's own utility
       classes are allowed to name themselves. Only lib/anchor.ts may write a
       fragment literal. */
    if (BARE_ANCHOR.test(raw) && !file.endsWith("lib/anchor.ts")) {
      BARE_ANCHOR.lastIndex = 0;
      add("ERROR", file, n, "nav/bare-anchor",
        'use anchor(id) — a literal href="#..." is not checked against SectionId');
    }
    BARE_ANCHOR.lastIndex = 0;

    /* The token layer is globals.css and the two module files that
       deliberately re-ground a subtree (contact's accent, the footer band).

       lib/og.tsx is exempt for a different reason: Satori renders the share
       card with no stylesheet at all, so `var(--mark)` resolves to nothing and
       the card comes out transparent. The palette has to be literal there.
       Named explicitly, one file, so the exemption cannot spread. */
    const GROUNDS = /globals\.css$|Contact\.module\.css$|Bands\.module\.css$/;
    const OG_PALETTE = /lib\/og\.tsx$/;
    if (!OG_PALETTE.test(file) && (extname(abs) !== ".css" || !GROUNDS.test(file))) {
      RAW_HEX.lastIndex = 0;
      for (const m of raw.matchAll(RAW_HEX))
        add("ERROR", file, n, "system/raw-colour",
          `"${m[0]}" — colour belongs to the token layer, not a component`);
    }
  });
}

/* ------------------------------------------------------------------ *
 * 4. Dictionary key parity — a missing key renders as a raw key string,
 *    which is exactly what shipped on the live English site.
 * ------------------------------------------------------------------ */
function keysOf(o, prefix = "", out = []) {
  for (const [k, v] of Object.entries(o)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (Array.isArray(v)) out.push(`${key}[${v.length}]`);
    else if (v && typeof v === "object") keysOf(v, key, out);
    else out.push(key);
  }
  return out;
}

try {
  const en = JSON.parse(readFileSync(join(ROOT, "dictionaries/en.json"), "utf8"));
  const ar = JSON.parse(readFileSync(join(ROOT, "dictionaries/ar.json"), "utf8"));
  const a = new Set(keysOf(en)), b = new Set(keysOf(ar));
  for (const k of a) if (!b.has(k)) add("ERROR", "dictionaries/ar.json", 0, "i18n/missing-key", k);
  for (const k of b) if (!a.has(k)) add("ERROR", "dictionaries/en.json", 0, "i18n/missing-key", k);

  /* Untranslated: identical non-trivial strings usually mean a copy-paste. */
  const flat = (o, p = "", m = {}) => {
    for (const [k, v] of Object.entries(o)) {
      const key = p ? `${p}.${k}` : k;
      if (v && typeof v === "object") flat(v, key, m);
      else if (typeof v === "string") m[key] = v;
    }
    return m;
  };
  const fe = flat(en), fa = flat(ar);
  for (const [k, v] of Object.entries(fe))
    if (fa[k] === v && v.length > 12 && /[A-Za-z]{4}/.test(v) && !/^https?:|@|\{\{/.test(v))
      add("WARN", "dictionaries/ar.json", 0, "i18n/untranslated", `${k} = "${v.slice(0, 50)}"`);

  /* The brand rule again, over the dictionaries. They are not in SRC_DIRS, and
     they are the files a translator actually edits — which is where every one
     of the variants came from. */
  for (const [dictFile, flatDict] of [
    ["dictionaries/en.json", fe],
    ["dictionaries/ar.json", fa],
  ])
    for (const [k, v] of Object.entries(flatDict)) {
      const scan = exceptLegalName(v);
      for (const [re, hint] of BRAND) {
        re.lastIndex = 0;
        if (re.test(scan)) add("ERROR", dictFile, 0, "brand/spelling", `${k} — ${hint}`);
      }
    }
} catch (e) {
  add("ERROR", "dictionaries", 0, "i18n/unreadable", String(e.message));
}

/* ------------------------------------------------------------------ *
 * 5. THE BUILT OUTPUT — the SEO rules.
 *
 * Everything above reads source. These read `out/`, because the things that
 * actually decay are properties of the rendered page: two pages drifting onto
 * the same title, a canonical that stops matching `trailingSlash`, a sitemap
 * that still lists yesterday's routes, an hreflang pair where only one side
 * points back.
 *
 * None of that is visible in a diff and none of it is visible in review. It
 * shows up weeks later in Search Console as "duplicate, Google chose a
 * different canonical", by which time the cause is several commits back.
 *
 * CI runs this AFTER `npm run build` (see .github/workflows/deploy.yml), so
 * out/ is the build about to be deployed. Run standalone with no build and the
 * section skips with a warning rather than failing — the design rules above
 * still have to work on their own.
 * ------------------------------------------------------------------ */

const OUT = join(ROOT, "out");

/** Google truncates by pixel width, not characters; these are rules of thumb. */
const TITLE_MAX = 65;
const DESC_MIN = 110;
const DESC_MAX = 165;

const tag = (html, re) => {
  const m = html.match(re);
  return m ? m[1].trim() : null;
};

function walkHtml(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    /* Hashed bundles and the asset tree hold no metadata worth checking, and
       walking them is most of the cost of this pass. */
    if (entry === "_next") continue;
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walkHtml(p, out);
    else if (entry === "index.html") out.push(p);
  }
  return out;
}

let built = [];
try {
  built = walkHtml(OUT);
} catch {
  add("WARN", "out/", 0, "seo/not-built",
    "no out/ — run `npm run build` first; the SEO checks were skipped");
}

if (built.length) {
  const titles = new Map();
  const descs = new Map();
  /** url -> { en, ar, x-default } as declared by that page. */
  const declared = new Map();
  const urls = new Set();

  for (const abs of built) {
    /* out/en/services/web-development/index.html -> /en/services/web-development/ */
    const url =
      "/" +
      relative(OUT, abs).split("\\").join("/").replace(/index\.html$/, "");
    const file = `out${url}`;
    const html = readFileSync(abs, "utf8");

    urls.add(url);

    /* A page that tells Google not to index it is not held to rules about how
       it appears in Google. The locale shim at / is exactly this. */
    const robots = tag(html, /<meta\s+name="robots"\s+content="([^"]*)"/i);
    if (robots && /noindex/i.test(robots)) continue;

    const title = tag(html, /<title>([^<]*)<\/title>/i);
    const desc = tag(html, /<meta\s+name="description"\s+content="([^"]*)"/i);
    const canonical = tag(html, /<link\s+rel="canonical"\s+href="([^"]*)"/i);

    if (!title) add("ERROR", file, 0, "seo/title", "no <title>");
    else {
      if (titles.has(title))
        add("ERROR", file, 0, "seo/duplicate-title",
          `same <title> as ${titles.get(title)} — "${title.slice(0, 60)}"`);
      else titles.set(title, file);

      if (title.length > TITLE_MAX)
        add("WARN", file, 0, "seo/title-length",
          `${title.length} chars, over ${TITLE_MAX} — will truncate in results`);
    }

    if (!desc) add("ERROR", file, 0, "seo/description", "no meta description");
    else {
      if (descs.has(desc))
        add("ERROR", file, 0, "seo/duplicate-description",
          `same description as ${descs.get(desc)}`);
      else descs.set(desc, file);

      if (desc.length < DESC_MIN || desc.length > DESC_MAX)
        add("WARN", file, 0, "seo/description-length",
          `${desc.length} chars, outside ${DESC_MIN}-${DESC_MAX}`);
    }

    /* One h1 per page. Zero leaves the page's subject unstated; more than one
       leaves it ambiguous. */
    const h1s = (html.match(/<h1[\s>]/gi) || []).length;
    if (h1s !== 1)
      add("ERROR", file, 0, "seo/h1", `${h1s} <h1> elements, expected exactly 1`);

    if (!canonical) add("ERROR", file, 0, "seo/canonical", "no canonical link");
    else if (!canonical.endsWith("/"))
      add("ERROR", file, 0, "seo/canonical",
        `"${canonical}" has no trailing slash — trailingSlash: true means this is not the URL that ships`);

    /* A declared og:image that is not in the build is worse than none: the
       scraper fetches a 404 and the card renders empty. */
    const og = tag(html, /<meta\s+property="og:image"\s+content="([^"]*)"/i);
    if (!og) {
      add("WARN", file, 0, "seo/og-image", "no og:image — shares render without a card");
    } else {
      /* Next fingerprints the metadata route with a query (?a1b2c3) and, under
         trailingSlash, writes the file with NO extension — out/en/opengraph-image.
         Both have to come off before this is a path on disk. */
      const local = og
        .replace(/^https?:\/\/[^/]+/, "")
        .replace(/\?.*$/, "")
        .replace(/^\//, "");
      if (!existsSync(join(OUT, local)))
        add("ERROR", file, 0, "seo/og-image", `og:image ${og} is not in the build`);
    }

    /* Structured data that does not parse is structured data Google drops
       silently — there is no error anywhere, the rich result simply never
       appears. */
    for (const [, block] of html.matchAll(
      /<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi,
    )) {
      try {
        JSON.parse(block);
      } catch (e) {
        add("ERROR", file, 0, "seo/json-ld", `does not parse: ${e.message}`);
      }
    }

    const alts = {};
    for (const [, lang, href] of html.matchAll(
      /<link\s+rel="alternate"\s+hrefLang="([^"]*)"\s+href="([^"]*)"/gi,
    ))
      alts[lang] = href.replace(/^https?:\/\/[^/]+/, "");
    declared.set(url, alts);
  }

  /* hreflang has to be mutual. A page naming its twin while the twin does not
     name it back is ignored by Google on both sides, which is the failure mode
     that looks like it is working. */
  for (const [url, alts] of declared)
    for (const [lang, href] of Object.entries(alts)) {
      if (lang === "x-default" || href === url) continue;
      const back = declared.get(href);
      if (!back) {
        add("ERROR", `out${url}`, 0, "seo/hreflang",
          `points at ${href} for "${lang}", which is not a built page`);
      } else if (!Object.values(back).includes(url)) {
        add("ERROR", `out${url}`, 0, "seo/hreflang",
          `points at ${href}, which does not point back`);
      }
    }

  /* The sitemap and the routes are generated from the same two lists, so a
     mismatch here means one of them grew a special case. */
  try {
    const xml = readFileSync(join(OUT, "sitemap.xml"), "utf8");
    const listed = new Set(
      [...xml.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) =>
        m[1].replace(/^https?:\/\/[^/]+/, ""),
      ),
    );

    for (const loc of listed)
      if (!urls.has(loc))
        add("ERROR", "out/sitemap.xml", 0, "seo/sitemap",
          `lists ${loc}, which the build did not produce`);

    /* Built, but never listed: `/` is the locale shim and carries noindex, and
       the two error pages must not be advertised at all — a sitemap entry is a
       request to index, and asking Google to index a 404 is how a soft-404
       warning starts. `/baraa/` is a standalone legacy page served from
       `public/baraa/`, not part of the bilingual route tree — it carries its
       own noindex and is intentionally outside the sitemap. */
    const NEVER_LISTED = new Set(["/", "/404/", "/_not-found/", "/baraa/"]);

    for (const url of urls) {
      if (NEVER_LISTED.has(url)) continue;
      if (!listed.has(url))
        add("ERROR", "out/sitemap.xml", 0, "seo/sitemap",
          `${url} was built but is not in the sitemap`);
    }
  } catch {
    add("ERROR", "out/sitemap.xml", 0, "seo/sitemap", "missing from the build");
  }
}

/* ------------------------------------------------------------------ */
const errors = findings.filter((f) => f.level === "ERROR");
const warns = findings.filter((f) => f.level === "WARN");

const show = (list) => {
  const byRule = {};
  for (const f of list) (byRule[f.rule] ??= []).push(f);
  for (const [rule, items] of Object.entries(byRule)) {
    console.log(`\n  ${rule}  (${items.length})`);
    for (const f of items.slice(0, 12))
      console.log(`    ${f.file}${f.line ? ":" + f.line : ""}  ${f.detail}`);
    if (items.length > 12) console.log(`    … ${items.length - 12} more`);
  }
};

console.log(`\nDESIGN AUDIT — ${files.length} source files\n${"=".repeat(52)}`);
if (errors.length) { console.log(`\nERRORS (${errors.length})`); show(errors); }
if (warns.length) { console.log(`\nWARNINGS (${warns.length})`); show(warns); }
if (!findings.length) console.log("\n  clean\n");
console.log(`\n${"=".repeat(52)}\n${errors.length} error(s), ${warns.length} warning(s)\n`);

process.exit(errors.length ? 1 : 0);
