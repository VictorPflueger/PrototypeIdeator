// Captures the case: every figure the engine and the report data produce for each scenario in each
// language, along the recorded choices and along another path (js/scenario_check.js otherChoices).
// Usage: node history/case-capture.mjs [out.json]   (default: print). history/case-before.json was
// captured with this script at the base commit in history/base.txt, before any change of the 2.0 move.
import path from "node:path";
import { writeFileSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const imp = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const { scenarios } = await imp("js/scenarios.js");
const { recordedRun, buildRun, referenceOf } = await imp("js/simulation.js");
const { otherChoices } = await imp("js/scenario_check.js");
const { tileModel } = await imp("js/kpis.js");
const { ideasFile } = await imp("js/exports.js");

const LANGS = ["en", "de"];
const CREATED = "2026-12-07T00:00:00.000Z";

function figures(run, preview, lang) {
  const tiles = {};
  for (const reached of [0, 1, 4, 5]) tiles[reached] = tileModel({ mode: "simulation", run, preview, reached, lang });
  const file = ideasFile(run, { lang, mode: "simulation", created: CREATED });
  delete file.tool; // carries the app's version, which the move raises on purpose
  return {
    reference: referenceOf(run),
    figures: run.figures,
    ranked: run.ranked.map((r) => ({ id: r.id, value: r.value, rank: r.rank })),
    sentence: run.sentence,
    recommendation: run.recommendation,
    recommended: run.recommended,
    facts: Object.fromEntries(Object.entries(run.facts).map(([k, v]) => [k, v?.value ?? v])),
    estimate: run.estimate,
    tiles,
    ideasFile: file
  };
}

const out = {};
for (const sc of scenarios()) {
  for (const lang of LANGS) {
    const recorded = recordedRun(sc, lang);
    const other = otherChoices(sc, lang);
    const otherRun = buildRun(sc, lang, other.state || other);
    out[`${sc.id}.${lang}.recorded`] = figures(recorded, recorded, lang);
    out[`${sc.id}.${lang}.other`] = figures(otherRun, recorded, lang);
  }
}
const text = `${JSON.stringify(out, null, 1)}\n`;
if (process.argv[2]) { writeFileSync(process.argv[2], text); console.log(`CAPTURED ${Object.keys(out).length} runs`); }
else process.stdout.write(text);
