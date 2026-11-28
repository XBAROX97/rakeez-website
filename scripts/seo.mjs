/**
 * Lighthouse over the built site. Run with `npm run seo` (after `npm run build`).
 *
 * scripts/audit.mjs checks that the markup is RIGHT — unique titles, reciprocal
 * hreflang, a sitemap that matches the routes. This checks what a browser makes
 * of it, which is a different question and catches a different class of thing:
 * a canonical that resolves to a redirect, an image with no dimensions, a tap
 * target too small to hit, a contrast pair that measures under the floor.
 *
 * FOUR URLS, not sixteen. The fourteen service pages come off one component and
 * one route; running all of them measures the same page fourteen times. One
 * homepage and one service page per locale is the whole matrix that differs.
 *
 * Read the SEO category's individual audits, not the number. Performance is
 * printed as information: under `output: "export"` with
 * `images: { unoptimized: true }` the lever is image weight, not code, and the
 * score moves with whatever the runner happens to be doing.
 */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const PORT = 3100;
const BASE = `http://localhost:${PORT}`;

const PATHS = [
  "/en/",
  "/ar/",
  "/en/services/web-development/",
  "/ar/services/web-development/",
];

if (!existsSync(join(process.cwd(), "out", "index.html"))) {
  console.error("no out/ — run `npm run build` first");
  process.exit(1);
}

const npx = process.platform === "win32" ? "npx.cmd" : "npx";

const run = (cmd, args, opts = {}) =>
  new Promise((resolve) => {
    let out = "";
    const child = spawn(cmd, args, { shell: process.platform === "win32", ...opts });
    child.stdout?.on("data", (d) => (out += d));
    child.stderr?.on("data", (d) => (out += d));
    child.on("close", (code) => resolve({ code, out }));
  });

/* `serve` is already a devDependency — it is what the deploy README tells you
   to use to preview a release locally, so this measures the same thing. */
const server = spawn(npx, ["serve", "out", "-p", String(PORT), "-L"], {
  shell: process.platform === "win32",
  stdio: "ignore",
});

const stop = () => {
  try {
    server.kill();
  } catch {}
};
process.on("exit", stop);
process.on("SIGINT", () => {
  stop();
  process.exit(130);
});

/* Poll rather than sleep a fixed interval: the first npx run may be installing. */
async function waitForServer(timeoutMs = 60_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(`${BASE}/en/`);
      if (res.ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

if (!(await waitForServer())) {
  console.error(`server never came up on ${BASE}`);
  stop();
  process.exit(1);
}

let failed = false;

/* The report goes to a FILE, not to stdout.
   chrome-launcher cannot always remove its own temp directory on Windows and
   dies with EPERM during teardown. Whether that lands before or after the JSON
   reaches stdout is a race — observed both ways on the same machine minutes
   apart — so reading stdout makes a clean page look broken at random. A file
   written before teardown survives it. */
const reportDir = mkdtempSync(join(tmpdir(), "rakeez-seo-"));
process.on("exit", () => {
  try {
    rmSync(reportDir, { recursive: true, force: true });
  } catch {}
});

for (const [i, path] of PATHS.entries()) {
  const reportPath = join(reportDir, `r${i}.json`);

  const { code, out } = await run(npx, [
    "lighthouse",
    `${BASE}${path}`,
    "--only-categories=seo,performance",
    "--output=json",
    `--output-path=${reportPath}`,
    "--quiet",
    "--chrome-flags=--headless=new --no-sandbox",
  ]);

  let report;
  try {
    report = JSON.parse(readFileSync(reportPath, "utf8"));
  } catch {
    console.error(
      `\n${path}\n  lighthouse produced no report (exit ${code}):\n${out.slice(-800)}`,
    );
    failed = true;
    continue;
  }

  if (code !== 0)
    console.log(
      `\n${path}\n  note: lighthouse exited ${code} after writing the report (teardown, not the page)`,
    );

  const seo = Math.round((report.categories.seo?.score ?? 0) * 100);
  const perf = Math.round((report.categories.performance?.score ?? 0) * 100);
  console.log(`\n${path}\n  SEO ${seo}   performance ${perf} (informational)`);

  /* Name the audits that actually failed. A bare score tells you something is
     wrong without telling you what, which means nobody acts on it. */
  for (const ref of report.categories.seo?.auditRefs ?? []) {
    const audit = report.audits[ref.id];
    if (audit && audit.score !== null && audit.score < 1)
      console.log(`    FAIL  ${ref.id} — ${audit.title}`);
  }

  if (seo < 100) failed = true;
}

stop();

if (failed) {
  console.error("\nSEO category is not clean — see the failed audits above.\n");
  process.exit(1);
}
console.log("\nSEO 100 on every sampled URL.\n");
