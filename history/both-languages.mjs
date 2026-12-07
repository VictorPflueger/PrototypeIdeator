// G21: every check passes in German too. Runs the gate oracles and suites that render the page and requires, for
// each, that it passes and that it checked German screens (lines marked "de", "German" or "in German"), so a
// check that silently ran in English alone fails here.
// Usage: node history/both-languages.mjs   Prints BOTH LANGUAGES OK.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { ROOT, verdict } from "./lib.mjs";

const RUNS = [
  ["history/idle-gate.mjs", "IDLE GATE OK"],
  ["history/exhibit-layout.mjs", "EXHIBIT LAYOUT OK"],
  ["history/guide-content.mjs", "GUIDE CONTENT OK"],
  ["history/decisions-move-figures.mjs", "DECISIONS MOVE FIGURES OK"],
  ["tests/vici.mjs", "VICI OK"],
  ["tests/presenter.mjs", "PRESENTER SCENARIOS OK", ["scenarios", "guide", "switch"]],
  ["tests/report.mjs", "REPORT STRUCTURE OK", ["structure", "pdf"]]
];
const GERMAN = /^PASS\s.*(?:\bde\b|German|Deutsch)/m;
const control = GERMAN.test("PASS  en: all six steps") ;
const res = [[!control && GERMAN.test("PASS  de: all six steps"), "control: an English-only line does not count as German, a de line does"]];
for (const [file, token, args = []] of RUNS) {
  const r = spawnSync(process.execPath, [path.join(ROOT, file), ...args], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20, env: process.env, timeout: 1500000 });
  const out = `${r.stdout}\n${r.stderr}`;
  const de = out.split("\n").filter((l) => GERMAN.test(l)).length;
  const failed = out.split("\n").filter((l) => /^FAIL/.test(l));
  res.push([r.status === 0 && out.includes(token) && !failed.length && de > 0, `${file}${args.length ? ` ${args.join(" ")}` : ""}: ${r.status === 0 && out.includes(token) ? `passes, with ${de} German checks` : `exit ${r.status}${failed.length ? `; ${failed[0]}` : ""}`}${de ? "" : "; no German check"}`]);
}
verdict(res, "BOTH LANGUAGES OK");
