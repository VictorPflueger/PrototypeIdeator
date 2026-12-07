// Shared by the history/*.mjs gate oracles of the Vici 2.0 move: a static server on the repository, Chromium
// with every other host refused, and a report that prints one PASS or FAIL line a check and a token when all pass.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launchBrowser, serveStatic } from "../tests/lib/harness.mjs";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export async function stage() {
  const server = await serveStatic(ROOT, 9100 + Math.floor(Math.random() * 800));
  const browser = await launchBrowser();
  const open = async (query, { width = 1280, height = 720, locale = "en-GB", clock = false } = {}) => {
    const context = await browser.newContext({ viewport: { width, height }, locale });
    await context.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => route.abort("blockedbyclient"));
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    if (clock) await page.clock.install();
    await page.goto(`${server.base}${query}`);
    await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
    return { context, page, errors };
  };
  const close = async () => { await browser.close(); await server.close(); };
  return { open, close };
}

export function verdict(results, token) {
  let failed = 0;
  for (const [ok, what] of results) { console.log(`${ok ? "PASS" : "FAIL"}  ${what}`); if (!ok) failed++; }
  if (failed || !results.length) { console.log(`\n${failed} of ${results.length} checks failed.`); process.exit(1); }
  console.log(`\nAll ${results.length} checks passed.\n${token}`);
  process.exit(0);
}
