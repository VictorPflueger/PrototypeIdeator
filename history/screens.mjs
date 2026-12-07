// G14: screenshots of the guide and every step at 1920 x 1080, 1280 x 720 and 375 x 812, light and dark, in
// English and German, are in history/screens/ (history/shots.mjs takes them, at device scale 2), each an image of
// its size. That they are on the PR is checked by hand (the PR body links them).
// Usage: node history/screens.mjs   Prints SCREENS OK.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { ROOT, verdict } from "./lib.mjs";

const DIR = path.join(ROOT, "history/screens");
const SIZES = [[1920, 1080], [1280, 720], [375, 812]];
const SHOTS = ["guide", "step1", "step2", "step3", "step4", "step5", "step6"];
// The pixel size of a PNG (its IHDR) or a JPEG (its first SOF marker).
function size(buf) {
  if (buf.readUInt32BE(0) === 0x89504e47) return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    for (let i = 2; i < buf.length - 9;) {
      if (buf[i] !== 0xff) return null;
      const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
      if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return [buf.readUInt16BE(i + 7), buf.readUInt16BE(i + 5)];
      i += 2 + len;
    }
  }
  return null;
}
const files = existsSync(DIR) ? readdirSync(DIR) : [];
const res = [];
res.push([size(Buffer.from("89504e470d0a1a0a0000000d494844520000077f00000438", "hex"))?.join("x") === "1919x1080", "control: the size reader reads a planted PNG header, so a wrong size is caught"]);
const missing = [], wrong = [];
for (const lang of ["en", "de"]) for (const [w, h] of SIZES) for (const theme of ["light", "dark"]) for (const s of SHOTS) {
  const f = files.find((x) => x.startsWith(`${lang}-${w}x${h}-${theme}-${s}.`));
  if (!f) { missing.push(`${lang}-${w}x${h}-${theme}-${s}`); continue; }
  const got = size(readFileSync(path.join(DIR, f)));
  if (!got || got[0] !== w * 2 || got[1] < h * 2) wrong.push(`${f} is ${got ? got.join("x") : "unreadable"}`);
}
const n = 2 * SIZES.length * 2 * SHOTS.length;
res.push([!missing.length, `all ${n} screenshots are there (guide and six steps × three sizes × light and dark × English and German)${missing.length ? `; missing ${missing.length}: ${missing.slice(0, 4).join(", ")}` : ""}`]);
res.push([!wrong.length, `each is its size at device scale 2${wrong.length ? `; ${wrong.slice(0, 4).join("; ")}` : ""}`]);
verdict(res, "SCREENS OK");
