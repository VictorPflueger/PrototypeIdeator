// G8: every decision moves at least one key figure, through Vici.figure(): keep (undoing a merge), park and
// merge on the Read step, a weight on the Score step and the shortlist, decided with the bar's action, in S1, in English and
// German. For each decision the page's calls to Vici.figure() are counted (with the highlighter on) and the
// tiles' values compared before and after. Control: a press that is not a decision (opening the guide) calls
// nothing and moves nothing, so the count can stay at zero.
// Usage: node history/decisions-move-figures.mjs   Prints DECISIONS MOVE FIGURES OK.
import { stage, verdict } from "./lib.mjs";

const { open, close } = await stage();
const res = [];
const tiles = (page) => page.evaluate(() => [...document.querySelectorAll("[data-vc-kpi]")].map((k) => { const v = k.querySelector(".vc-stat__value").cloneNode(true); v.querySelectorAll(".kpi-was").forEach((x) => x.remove()); return v.textContent.trim(); }).join(" | "));
const arm = (page) => page.evaluate(() => {
  window.__figure = [];
  if (!window.__wrapped) {
    const f = window.Vici.figure;
    window.Vici.figure = function (el, value, opts) { window.__figure.push({ kpi: el.closest("[data-vc-kpi]")?.dataset.vcKpi, value: String(value), mark: !!opts?.mark }); return f.apply(this, arguments); };
    window.__wrapped = true;
  }
});
const calls = (page) => page.evaluate(() => window.__figure.filter((c) => c.mark));
async function decide(page, what, act) {
  await arm(page);
  const before = await tiles(page);
  await act();
  await page.waitForTimeout(400);
  const after = await tiles(page);
  const c = await calls(page);
  return [c.length > 0 && before !== after, `${what}: ${c.length ? `Vici.figure() moved ${[...new Set(c.map((x) => x.kpi))].join(", ")}` : "no Vici.figure() call"}${before === after ? "; the tiles did not change" : ""}`];
}
for (const lang of ["en", "de"]) {
  const { context, page, errors } = await open(`?guide=0&lang=${lang}&scenario=s1`, { locale: lang === "de" ? "de-DE" : "en-GB" });
  await page.click("#btn-cta");
  await page.waitForTimeout(400);
  if (lang === "en") {
    await arm(page);
    const before = await tiles(page);
    await page.click("[data-vc-guide-open='guide-en']");
    await page.waitForTimeout(300);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
    res.push([(await calls(page)).length === 0 && before === (await tiles(page)), "control: opening and closing the guide calls Vici.figure() for nothing and moves no figure"]);
  }
  const rows = await page.evaluate(() => [...document.querySelectorAll("tr[data-issue]")].map((tr) => ({ id: tr.dataset.issue, merged: tr.querySelector('[data-action="decide-merge"]')?.getAttribute("aria-pressed") === "true", kept: tr.querySelector('[data-action="decide-keep"]')?.getAttribute("aria-pressed") === "true", eur: /€/.test(tr.querySelector("td.vc-num")?.textContent || "") })));
  const merged = rows.find((r) => r.merged);
  res.push(await decide(page, `${lang}, Read: Keep undoes the merge of ${merged?.id}`, () => page.click(`tr[data-issue="${merged.id}"] [data-action="decide-keep"]`)));
  const park = rows.find((r) => r.kept && r.eur && r.id !== merged.id);
  res.push(await decide(page, `${lang}, Read: Park ${park?.id}`, () => page.click(`tr[data-issue="${park.id}"] [data-action="decide-park"]`)));
  res.push(await decide(page, `${lang}, Read: Merge ${merged.id} again`, () => page.click(`tr[data-issue="${merged.id}"] [data-action="decide-merge"]`)));
  await page.click("#btn-cta"); await page.waitForTimeout(300);
  await page.click("#btn-cta"); await page.waitForTimeout(300);
  await page.click("#btn-weights"); await page.waitForTimeout(200);
  res.push(await decide(page, `${lang}, Score: Business value up one step`, async () => { await page.focus("#w-value"); await page.keyboard.press("ArrowRight"); }));
  await page.keyboard.press("Escape"); await page.waitForTimeout(200);
  await page.click("#btn-cta"); await page.waitForTimeout(300);
  const fifth = await page.evaluate(() => [...document.querySelectorAll("tr[data-idea]")][4]?.dataset.idea);
  // The shortlist is decided with the bar's action, as in 0.4.0 (js/kpis.js: the top tile names your first pick
  // once the shortlist is decided); placing an idea is a draft of that decision.
  res.push(await decide(page, `${lang}, Shortlist: the fifth idea placed first and the shortlist decided`, async () => { await page.click(`tr[data-idea="${fifth}"] [data-action="place"][data-place="1"]`); await page.waitForTimeout(250); await page.click("#btn-cta"); }));
  res.push([!errors.length, `${lang}: no page error${errors.length ? `: ${errors[0]}` : ""}`]);
  await context.close();
}
await close();
verdict(res, "DECISIONS MOVE FIGURES OK");
