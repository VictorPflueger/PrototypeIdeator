// G12: no test file deleted, no suite dropped from tests/run-all.mjs, no skip or only added, compared with the
// base commit in history/base.txt. A test may be rewritten (Play's part became steps and idle), never removed.
// Controls: a deleted file, a dropped suite and an added skip are each caught on a planted copy.
// Usage: node history/tests-kept.mjs   Prints TESTS KEPT OK.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, verdict } from "./lib.mjs";

const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 << 20 });
const base = readFileSync(path.join(ROOT, "history/base.txt"), "utf8").trim().split(/\s+/)[0];
const filesAt = (ref) => git("ls-tree", "-r", "--name-only", ref, "--", "tests").split("\n").filter(Boolean);
const suitesOf = (text) => [...text.matchAll(/\{\s*id:\s*"([^"]+)"/g)].map((m) => m[1]);
const SKIP = /\b(?:it|test|describe)\.(?:skip|only)\(|\bxit\(|\.skip\s*=\s*true|\bSKIP_[A-Z_]+\s*=\s*(?:1|true)/;
const skipsIn = (text) => text.split("\n").filter((l) => SKIP.test(l));

const before = filesAt(base);
const now = git("ls-files", "--", "tests").split("\n").filter(Boolean);
const gone = (b, n) => b.filter((f) => !n.includes(f));
const suitesBefore = suitesOf(git("show", `${base}:tests/run-all.mjs`));
const suitesNow = suitesOf(readFileSync(path.join(ROOT, "tests/run-all.mjs"), "utf8"));
const added = git("diff", base, "--", "tests").split("\n").filter((l) => l.startsWith("+") && !l.startsWith("+++")).map((l) => l.slice(1));

const res = [];
res.push([gone(before, now.filter((f) => f !== before[0])).length === 1, "control: a deleted test file is caught"]);
res.push([gone(suitesBefore, suitesNow.slice(1)).length === 1, "control: a suite dropped from run-all is caught"]);
res.push([skipsIn("  it.skip('x', () => {});").length === 1, "control: an added skip is caught"]);
res.push([before.length > 20 && !gone(before, now).length, `every one of the base's ${before.length} test files is still there${gone(before, now).length ? `; gone: ${gone(before, now).join(", ")}` : ""}`]);
res.push([suitesBefore.length > 10 && !gone(suitesBefore, suitesNow).length, `run-all keeps the base's ${suitesBefore.length} suites${gone(suitesBefore, suitesNow).length ? `; dropped: ${gone(suitesBefore, suitesNow).join(", ")}` : ""}`]);
res.push([!skipsIn(added.join("\n")).length, `no skip or only added since the base${skipsIn(added.join("\n")).length ? `: ${skipsIn(added.join("\n")).join(" | ")}` : ""}`]);
verdict(res, "TESTS KEPT OK");
