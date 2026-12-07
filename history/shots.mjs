// Screenshots of every step, at the three sizes the PR needs, light and dark. Usage:
//   node history/shots.mjs [outDir] [--only 1280x720] [--scale 1]
import path from "node:path";
import { mkdir } from "node:fs/promises";
import { APP_ROOT, launchBrowser, serveStatic, KEYS } from "../tests/lib/harness.mjs";

const args = process.argv.slice(2);
const out = path.resolve(args.find((a) => !a.startsWith("--") && !/^\d/.test(a)) || path.join(APP_ROOT, "history", "shots"));
const only = args.includes("--only") ? args[args.indexOf("--only") + 1] : null;
const scale = args.includes("--scale") ? Number(args[args.indexOf("--scale") + 1]) : 2;
const SIZES = [[1920, 1080], [1280, 720], [375, 812]].filter(([w, h]) => !only || only === `${w}x${h}`);
const THEMES = args.includes("--light") ? ["light"] : ["light", "dark"];
const STEPS = Number(args.includes("--steps") ? args[args.indexOf("--steps") + 1] : 6);

await mkdir(out, { recursive: true });
const server = await serveStatic(APP_ROOT, 8731);
const browser = await launchBrowser();
const errors = [];
for (const [w, h] of SIZES) for (const theme of THEMES) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale });
  await ctx.addInitScript(([k, th]) => { localStorage.setItem(k.theme, th); localStorage.setItem(k.lang, "en"); }, [KEYS, theme]);
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(`${server.base}index.html`);
  await page.waitForSelector("#turn", { timeout: 15000 });
  // The guide opens on start: shoot it, then close it.
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(out, `${w}x${h}-${theme}-guide.png`) });
  await page.keyboard.press("Escape");
  await page.waitForTimeout(300);
  for (let s = 0; s < STEPS; s++) {
    await page.screenshot({ path: path.join(out, `${w}x${h}-${theme}-step${s}.png`), fullPage: w < 600 });
    const cta = page.locator("#btn-cta");
    if (!(await cta.count())) break;
    await cta.click();
    await page.waitForTimeout(500);
  }
  await ctx.close();
}
await browser.close();
await server.close();
console.log(errors.length ? `ERRORS\n${errors.join("\n")}` : `SHOTS OK in ${out}`);
