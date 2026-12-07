// G10: storedKeyProblems and recordIdProblems report nothing over full simulated runs in a fresh browser, with a
// planted key and planted ids caught first. tests/vici.mjs walks S1 to S3 from Start to Report in English and
// German (each idea's page, every Score view, the report and its build brief, and the live screens), runs both
// checks on what it renders, and first runs each on a planted control; this oracle runs it and requires those
// lines, so the gate can't pass on a suite that stopped checking them.
// Usage: node history/run-checks.mjs   Prints RUN CHECKS OK.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { ROOT, verdict } from "./lib.mjs";

const run = spawnSync(process.execPath, [path.join(ROOT, "tests/vici.mjs"), "--require-vici"], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20, env: process.env });
const out = `${run.stdout}\n${run.stderr}`;
const line = (re) => out.split("\n").find((l) => re.test(l)) || "";
const need = [
  [/^PASS\s+recordIdProblems catches an issue id and a KPI id/, "control: recordIdProblems catches planted ids"],
  [/^PASS\s+storedKeyProblems catches a stray key/, "control: storedKeyProblems catches a planted key"],
  [/^PASS\s+rendered in English: names, not record ids, on every step/, "English: no record id on any rendered screen"],
  [/^PASS\s+rendered in German: names, not record ids, on every step/, "German: no record id on any rendered screen"],
  [/^PASS\s+rendered in English: the visit leaves only the allowed keys/, "English: the visit leaves only the allowed keys"],
  [/^PASS\s+rendered in German: the visit leaves only the allowed keys/, "German: the visit leaves only the allowed keys"]
];
const res = need.map(([re, what]) => [!!line(re), `${what}${line(re) ? ` (${line(re).replace(/^PASS\s+/, "").slice(0, 110)})` : ": line missing or failed"}`]);
res.push([run.status === 0 && /^VICI OK$/m.test(out), `tests/vici.mjs passes as a whole (exit ${run.status})`]);
verdict(res, "RUN CHECKS OK");
