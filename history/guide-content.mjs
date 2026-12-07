// G7: the guide opens on start, in the page's language; its figures chapter has one table row per key figure,
// named as on screen, with what it measures and its value filled in; and it ends in a presenter's script of 3
// to 7 timed steps. In English and German. Controls: a missing row, an empty value and an untimed step are caught.
// Usage: node history/guide-content.mjs   Prints GUIDE CONTENT OK.
import { stage, verdict } from "./lib.mjs";

const { open, close } = await stage();
const res = [];
const read = (page, lang) => page.evaluate((lang) => {
  const g = document.getElementById(`guide-${lang}`);
  const kpis = [...document.querySelectorAll("[data-vc-kpi]")].map((k) => (lang === "de" ? k.dataset.vcKpiDe : k.dataset.vcKpi));
  const onScreen = [...document.querySelectorAll("[data-vc-kpi] .vc-stat__label")].map((l) => l.textContent.trim());
  const rows = [...(g?.querySelectorAll("table.guide-figures tbody tr") || [])].map((tr) => ({ name: tr.querySelector("th")?.textContent.trim(), what: tr.querySelector("td")?.textContent.trim(), value: tr.querySelector("td.vc-num")?.textContent.trim() }));
  const chapters = [...(g?.querySelectorAll(".vc-guide__chapter") || [])];
  const last = chapters.at(-1);
  const steps = [...(last?.querySelectorAll("ol > li") || [])].map((li) => ({ say: !!li.querySelector(".vc-guide__say")?.textContent.trim(), time: li.querySelector(".vc-guide__time")?.textContent.trim() || "" }));
  return { open: !!g?.open, kpis, onScreen, rows, steps };
}, lang);
const problems = (r) => {
  const p = [];
  if (!r.open) p.push("the guide is not open on start");
  if (r.kpis.length < 2 || r.kpis.length > 4) p.push(`${r.kpis.length} key figures`);
  if (r.rows.length !== r.kpis.length) p.push(`${r.rows.length} rows for ${r.kpis.length} figures`);
  for (const k of r.kpis) {
    const row = r.rows.find((x) => x.name === k);
    if (!row) { p.push(`no row for ${k}`); continue; }
    if (!row.what || row.what.length < 15) p.push(`${k}: says not what it measures`);
    if (!row.value || /^…?$/.test(row.value)) p.push(`${k}: no value`);
  }
  if (r.onScreen.join("|") !== r.kpis.join("|")) p.push(`the tiles read ${r.onScreen.join(", ")}`);
  if (r.steps.length < 3 || r.steps.length > 7) p.push(`the script has ${r.steps.length} steps`);
  if (!r.steps.every((s) => s.say && /\d/.test(s.time))) p.push("a script step without words or time");
  return p;
};
for (const lang of ["en", "de"]) {
  const { context, page } = await open(`?lang=${lang}&scenario=s1`, { locale: lang === "de" ? "de-DE" : "en-GB" });
  await page.waitForTimeout(800);
  const r = await read(page, lang);
  if (lang === "en") {
    const c1 = { ...r, rows: r.rows.slice(1) }, c2 = { ...r, rows: r.rows.map((x, i) => (i ? x : { ...x, value: "…" })) }, c3 = { ...r, steps: r.steps.map((s, i) => (i ? s : { ...s, time: "" })) };
    res.push([problems(c1).length && problems(c2).length && problems(c3).length, "control: a missing row, an empty value and an untimed script step are each caught"]);
  }
  const p = problems(r);
  const mins = r.steps.map((s) => s.time).join(" + ");
  res.push([!p.length, `${lang}: ${p.length ? p.join("; ") : `the guide opens on start; ${r.rows.length} rows for ${r.kpis.join(", ")}, each with what it measures and its value; the script has ${r.steps.length} timed steps (${mins})`}`]);
  await context.close();
}
await close();
verdict(res, "GUIDE CONTENT OK");
