// G5, the idle gate: on every step of S1, in both languages, 30 seconds without a press (on the page's own
// clock, so every timer the page set would fire) leave the step, its aria-current, the claim, the key
// figures and the decision bar unchanged, and no countdown or progress shows. Control: an auto-advance
// planted into the same page (a timer that presses the decision bar's action) is caught by the same snapshot.
// Usage: node history/idle-gate.mjs   Prints IDLE GATE OK.
import { stage, verdict } from "./lib.mjs";

const { open, close } = await stage();
const res = [];
const snap = (page) => page.evaluate(() => JSON.stringify({
  current: [...document.querySelectorAll("#steps [aria-current]")].map((e) => `${e.textContent.trim()}=${e.getAttribute("aria-current")}`),
  claim: document.getElementById("claim")?.textContent,
  figures: document.querySelector(".kpis")?.textContent,
  stage: document.getElementById("stage")?.innerHTML,
  turn: document.getElementById("turn-slot")?.innerHTML,
  dialogs: [...document.querySelectorAll("dialog[open]")].map((d) => d.id)
}));
const countdown = (page) => page.evaluate(() => {
  const text = document.body.innerText;
  return [...document.querySelectorAll("progress, [role=progressbar], [role=timer], .vc-countdown")].filter((e) => e.offsetParent).length
    + (/\b(?:next|weiter|nächster)[^.\n]{0,20}\bin \d+\s?s\b|\bcountdown\b/i.test(text) ? 1 : 0);
});
for (const lang of ["en", "de"]) {
  const moved = [], counting = [];
  for (let step = 1; step <= 6; step++) {
    const { context, page } = await open(`?guide=0&lang=${lang}&scenario=s1&step=${step}`, { clock: true, locale: lang === "de" ? "de-DE" : "en-GB" });
    await page.clock.runFor(2000);
    const before = await snap(page);
    await page.clock.runFor(30000);
    if (before !== (await snap(page))) moved.push(step);
    if (await countdown(page)) counting.push(step);
    await context.close();
  }
  res.push([!moved.length, `${lang}: on all six steps, 30 seconds without a press change neither the step, its aria-current, the claim, the figures nor the bar${moved.length ? `; moved: ${moved.join(", ")}` : ""}`]);
  res.push([!counting.length, `${lang}: no step shows a countdown or a progress bar${counting.length ? `; on ${counting.join(", ")}` : ""}`]);
}
{
  const { context, page } = await open("?guide=0&lang=en&scenario=s1&step=2", { clock: true });
  await page.clock.runFor(2000);
  const before = await snap(page);
  await page.evaluate(() => setTimeout(() => document.querySelector("#turn-slot .vc-button--primary, #btn-cta")?.click(), 10000));
  await page.clock.runFor(30000);
  res.push([before !== (await snap(page)), "control: a planted timer that presses the bar's action after 10 seconds is caught"]);
  await page.evaluate(() => document.getElementById("turn-slot").append(Object.assign(document.createElement("p"), { textContent: "Next step in 5 s" })));
  res.push([(await countdown(page)) > 0, "control: a planted countdown line is caught"]);
  await context.close();
}
await close();
verdict(res, "IDLE GATE OK");
