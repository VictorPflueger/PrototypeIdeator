// The page icon: a prototype's mark is the icon its card shows on Victor's website, a Vici icon. Vici 2.0
// sets no icon in a coloured shape, so the page shows the icon on its own.
//   favicon   favicon.svg is exactly that icon on the band's square ground, drawn for small sizes (byte
//             for byte);
//   page      the header's brand and the loading screen show that icon with Vici's classes (the loading
//             screen's at vc-icon--xl), hidden from screen readers beside the name; no 1.x cell, no
//             former logo;
//   website   when a checkout of the website (VictorPflueger/VIP) sits next to this repository, its
//             data/prototypes.js still gives this prototype the same icon and kind. Without one,
//             that part is skipped and says so. If the card changes, the page icon changes with it.
// The same file in all four prototypes; the values are in tests/lib/prototype.mjs.
// Usage: node tests/page-icon.mjs
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { APP_ROOT } from "./lib/harness.mjs";
import { NAME, PAGE_ICON } from "./lib/prototype.mjs";

const results = [];
const check = (ok, what) => results.push([ok, what]);
const read = (f) => readFileSync(path.join(APP_ROOT, f), "utf8");

// favicon.svg, byte for byte.
const favicon = read("favicon.svg");
check(favicon === PAGE_ICON.favicon, `favicon.svg is exactly the ${PAGE_ICON.icon} icon on the band's ground${favicon === PAGE_ICON.favicon ? "" : ` (${favicon.length} bytes, expected ${PAGE_ICON.favicon.length})`}`);
check(!/<polygon\b/.test(favicon), "favicon.svg draws no hexagon");
const html = read("index.html");
check(/<link rel="icon" href="favicon\.svg" type="image\/svg\+xml">/.test(html), "index.html names favicon.svg as the page's icon");

/** The page's icons in a stretch of markup: [{ classes, hidden }]. */
function icons(markup) {
  const out = [];
  for (const m of markup.matchAll(/<span\b([^>]*\bclass="vc-icon\b[^"]*"[^>]*)><\/span>/g)) {
    const attrs = m[1];
    const classes = (attrs.match(/\bclass="([^"]*)"/) || [])[1].split(/\s+/).filter(Boolean);
    out.push({ classes, hidden: /\baria-hidden="true"/.test(attrs) });
  }
  return out;
}
const section = (re) => (html.match(re) || [])[0] || "";
const brand = section(/<span class="vc-header__brand">[\s\S]*?<\/span><\/span>/);
const boot = section(/<div class="boot-brand">[\s\S]*?<\/div>/);
const want = (c, extra = []) => c.hidden && ["vc-icon", `vc-icon--${PAGE_ICON.icon}`, ...extra].every((x) => c.classes.includes(x)) && c.classes.length === 2 + extra.length;
const inBrand = icons(brand);
check(inBrand.length === 1 && want(inBrand[0]), `the header's brand shows vc-icon--${PAGE_ICON.icon} on its own, hidden from screen readers (${JSON.stringify(inBrand)})`);
check(brand.includes(`>${NAME}<`), `the header keeps the name "${NAME}" beside the icon`);
const inBoot = icons(boot);
check(inBoot.length === 1 && want(inBoot[0], ["vc-icon--xl"]), `the loading screen shows the icon at vc-icon--xl next to the name (${JSON.stringify(inBoot)})`);
check(boot.includes(NAME), `the loading screen names "${NAME}"`);
check(!/\bvc-cell\b/.test(html), "no 1.x cell (vc-cell) is left on the page");
check(!/class="brand-mark"/.test(html), "the former logo (brand-mark) is gone from the page");

// The website's card, when its checkout sits next to this repository.
const site = ["VIP", "vip"].map((d) => path.resolve(APP_ROOT, "..", d, "data", "prototypes.js")).find((f) => existsSync(f));
let skipped = null;
if (site) {
  const context = { window: {} };
  vm.runInNewContext(readFileSync(site, "utf8"), context, { filename: site });
  const card = (context.window.PROTOTYPES || []).find((p) => p.name === NAME);
  const kind = (card?.kind || "prototype").trim().toLowerCase();
  check(!!card, `the website lists ${NAME} (${path.relative(APP_ROOT, site)})`);
  check(card?.icon === PAGE_ICON.icon, `the website's card shows the icon "${PAGE_ICON.icon}" (it shows "${card?.icon}")`);
  check(kind === PAGE_ICON.kind, `the website's card is a ${PAGE_ICON.kind} (it is a ${kind})`);
} else {
  skipped = "no checkout of the website (VIP) next to this repository: its card was not compared";
}

for (const [ok, what] of results) console.log(`${ok ? "PASS" : "FAIL"}  ${what}`);
if (skipped) console.log(`SKIP  ${skipped}`);
const failed = results.filter(([ok]) => !ok).length;
if (failed) {
  console.error(`\n${failed} page-icon check(s) failed.`);
  process.exit(1);
}
console.log(`\nThe page icon matches ${NAME}'s card${skipped ? " (the website itself not compared)" : " on the website"}.`);
