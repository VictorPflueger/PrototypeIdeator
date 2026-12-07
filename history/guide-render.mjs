// G4: ViciDesign's guide browser test (scripts/check-guide-render.mjs at the pin), run against the page served
// over http, as that script asks for a page whose modules don't run from a file. Prints its own output, which
// ends on GUIDE BEHAVIOUR OK when the guide passes.
// Usage: node history/guide-render.mjs
import { spawn } from "node:child_process";
import path from "node:path";
import { serveStatic } from "../tests/lib/harness.mjs";
import { ROOT } from "./lib.mjs";

const server = await serveStatic(ROOT, 9300 + Math.floor(Math.random() * 500));
// Spawned, not run synchronously: the server answers from this process's event loop while the test runs.
const child = spawn(process.execPath, [path.join(ROOT, "../ViciDesign/scripts/check-guide-render.mjs"), server.base], { cwd: ROOT, env: process.env, stdio: "inherit" });
const code = await new Promise((resolve) => child.on("close", resolve));
await server.close();
process.exit(code ?? 1);
