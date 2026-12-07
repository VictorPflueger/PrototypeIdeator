// G9: the case is unchanged. Captures every figure the engine, the key figures and the ideas file give for each
// scenario in each language, along the recorded choices and along another path (history/case-capture.mjs), and
// compares it with history/case-before.json, captured at the base commit before the move. Figures and values
// must be equal; only the tiles' notes (the words under a figure, which Vici 2.0's guide rule asked to say
// what the session cost estimates) may differ, and every such difference is listed.
// Control: a figure changed in a copy is caught.
// Usage: node history/case-parity.mjs   Prints CASE UNCHANGED OK.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, verdict } from "./lib.mjs";

const before = JSON.parse(readFileSync(path.join(ROOT, "history/case-before.json"), "utf8"));
const now = JSON.parse(execFileSync(process.execPath, [path.join(ROOT, "history/case-capture.mjs")], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20 }));

function diffs(a, b, at = "", out = { figures: [], notes: [] }) {
  if (a && b && typeof a === "object" && typeof b === "object") {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diffs(a[k], b[k], `${at}.${k}`, out);
  } else if (a !== b) (/\.tiles\.\d+\.\w+\.note$/.test(at) ? out.notes : out.figures).push(`${at}: ${JSON.stringify(a)} → ${JSON.stringify(b)}`);
  return out;
}
const res = [];
const planted = structuredClone(now);
planted["s1.en.recorded"].figures.top.value += 0.01;
res.push([diffs(before, planted).figures.length > 0, "control: a top score changed by 0.01 in a copy is caught"]);
const d = diffs(before, now);
res.push([Object.keys(now).length === Object.keys(before).length && Object.keys(now).length >= 12, `the same ${Object.keys(before).length} runs (S1 to S3, English and German, recorded and another path)`]);
res.push([!d.figures.length, `every figure and value equals the base's${d.figures.length ? `; changed: ${d.figures.slice(0, 5).join("; ")}` : ""}`]);
const notes = [...new Set(d.notes.map((n) => n.replace(/^\.[^.]+\.(\w+)\.\w+\.tiles\.\d+\./, "$1 ").replace(/^.*?tiles\.\d+\./, "")))];
res.push([d.notes.every((n) => /\.cost\.note: /.test(n)), `only the session cost's note changed in words (${d.notes.length} places${notes.length ? `: ${notes.slice(0, 2).join("; ")}` : ""})`]);
verdict(res, "CASE UNCHANGED OK");
