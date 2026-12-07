// G13: README.md, DESIGN.md and every DEMO_SCRIPT* describe the 2.0 page and name the new major version: each
// says "Version <js/config.js's version>", whose major is greater than the base's; none offers Play or the
// honeycomb (a mention that says they are gone, "no Play", may stand); README and DESIGN.md name the exhibit.
// Controls: an old version, a Play button and a missing file are each caught.
// Usage: node history/docs-version.mjs   Prints DOCS VERSION OK.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { ROOT, verdict } from "./lib.mjs";

const { APP } = await import(pathToFileURL(path.join(ROOT, "js/config.js")).href);
const base = readFileSync(path.join(ROOT, "history/base.txt"), "utf8").trim().split(/\s+/)[0];
const baseVersion = (execFileSync("git", ["show", `${base}:js/config.js`], { cwd: ROOT, encoding: "utf8" }).match(/version:\s*"([^"]+)"/) || [])[1];
const major = (v) => Number(String(v).split(".")[0]);
const docs = ["README.md", "DESIGN.md", ...readdirSync(ROOT).filter((f) => /^DEMO_SCRIPT/.test(f))];
const OLD = /\bPlay\b|\b[Hh]oneycomb\b|\bcomb of ideas\b/g;
const offers = (text) => [...text.matchAll(OLD)].filter((m) => !/\bno (?:Play|honeycomb)\b|\bDon't add Play\b|\bnot a honeycomb\b|\bPlay(?:,| and) (?:Space|every timer)[^.]*\bgone\b/i.test(text.slice(Math.max(0, m.index - 12), m.index + 60))).map((m) => text.slice(Math.max(0, m.index - 30), m.index + 30).replace(/\s+/g, " "));
const problems = (f, text) => {
  if (text == null) return [`${f} is missing`];
  const p = [];
  if (!text.includes(`Version ${APP.version}`)) p.push(`${f} does not name Version ${APP.version}`);
  if (offers(text).length) p.push(`${f} still offers ${offers(text).map((s) => `"…${s}…"`).join(", ")}`);
  if (/^(README|DESIGN)\.md$/.test(f) && !/\bexhibit/i.test(text)) p.push(`${f} does not describe the exhibit`);
  return p;
};
const read = (f) => (existsSync(path.join(ROOT, f)) ? readFileSync(path.join(ROOT, f), "utf8") : null);
const res = [];
res.push([problems("README.md", "Version 0.4.0. An exhibit.").length > 0, "control: an old version is caught"]);
res.push([problems("README.md", `Version ${APP.version}. An exhibit. Press Play to walk the steps.`).length > 0, "control: a Play button is caught"]);
res.push([problems("DEMO_SCRIPT.md", null).length > 0, "control: a missing file is caught"]);
res.push([major(APP.version) > major(baseVersion), `js/config.js says ${APP.version}, a new major over the base's ${baseVersion}`]);
res.push([docs.some((f) => /^DEMO_SCRIPT/.test(f)), `a demo script exists (${docs.filter((f) => /^DEMO_SCRIPT/.test(f)).join(", ") || "none"})`]);
for (const f of docs) { const p = problems(f, read(f)); res.push([!p.length, p.length ? p.join("; ") : `${f} names Version ${APP.version}, describes the 2.0 page and offers no Play`]); }
verdict(res, "DOCS VERSION OK");
