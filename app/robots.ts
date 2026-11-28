/* Metadata routes are treated as dynamic by default; under output:'export' they
   must opt in to static generation or the build fails collecting page data. */
export const dynamic = "force-static";

import type { MetadataRoute } from "next";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://rakeezsolutions.com";

/**
 * `/` is the language-picker shim in public/index.html — it carries
 * `noindex,follow` in its own head, so crawlers follow through to /en/ and /ar/
 * without indexing a redirect page. Nothing here needs to block it a second time.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
