import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

const nextConfig: NextConfig = {
  // The deploy target is an nginx VPS serving a plain directory (confirmed
  // 2026-08-26 — see deploy/README.md; the old repo folder name "rakeez_hostinger"
  // is misleading). Either way nothing runs Node at request time, so: no Server
  // Actions, no middleware, no on-demand image optimisation, and no redirects in
  // production — locale selection at "/" is an nginx rule, with
  // public/index.html as the fallback.
  output: "export",

  // Emit out/en/index.html rather than out/en.html, so the host serves /en/
  // from DirectoryIndex with no rewrite rules at all.
  trailingSlash: true,

  images: { unoptimized: true },
  productionBrowserSourceMaps: false,

  /**
   * DEV ONLY — makes "/" behave the way the real host does.
   *
   * There is no Next route at "/": the root is public/index.html, and the dev
   * server serves public files at their exact path without DirectoryIndex
   * resolution, so "/" 404s while "/index.html" is fine. In production nginx
   * resolves "/" and the shim (or the nginx rule) picks the locale.
   *
   * Gated on NODE_ENV so `next build` never sees this key: redirects are
   * ignored under `output: "export"` and would only emit a warning. This is a
   * convenience for `next dev`, NOT part of the deployed contract — the real
   * negotiation, including Accept-Language, lives in deploy/nginx/rakeez.conf.
   */
  ...(isDev
    ? {
        async redirects() {
          return [{ source: "/", destination: "/en/", permanent: false }];
        },
      }
    : {}),
};

export default nextConfig;
