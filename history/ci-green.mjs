// G17: every check run and commit status on the PR's head commit is complete and green (success, neutral or
// skipped), and there is at least one. Reads GitHub's REST API with the gh CLI.
// Usage: node history/ci-green.mjs [sha]   (default: the branch's pushed head). Prints CI GREEN OK.
import { execFileSync } from "node:child_process";
import { ROOT, verdict } from "./lib.mjs";

const REPO = "VictorPflueger/PrototypeIdeator";
const sh = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, encoding: "utf8" }).trim();
const sha = process.argv[2] || sh("git", ["rev-parse", "@{u}"]);
const api = (p) => JSON.parse(sh("gh", ["api", p]));
const runs = api(`repos/${REPO}/commits/${sha}/check-runs?per_page=100`).check_runs || [];
const statuses = (api(`repos/${REPO}/commits/${sha}/status`).statuses) || [];
const GOOD = new Set(["success", "neutral", "skipped"]);
const judge = (rs, ss) => rs.length + ss.length > 0 && rs.every((r) => r.status === "completed" && GOOD.has(r.conclusion)) && ss.every((s) => s.state === "success");
const res = [];
res.push([!judge([{ status: "completed", conclusion: "failure" }], []) && !judge([], []) && !judge([{ status: "in_progress", conclusion: null }], []), "control: a failed run, a run still going and no run at all are each not green"]);
const bad = [...runs.filter((r) => !(r.status === "completed" && GOOD.has(r.conclusion))).map((r) => `${r.name}: ${r.status}/${r.conclusion}`), ...statuses.filter((s) => s.state !== "success").map((s) => `${s.context}: ${s.state}`)];
res.push([judge(runs, statuses), `${sha.slice(0, 7)}: ${runs.length} check runs and ${statuses.length} statuses${bad.length ? `; not green: ${bad.join(", ")}` : ", all green"} (${runs.map((r) => r.name).join(", ")})`]);
verdict(res, "CI GREEN OK");
