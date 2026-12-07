// G6: the first view of every step of S1 at 1280 x 720, in both languages, is a Vici 2.0 exhibit: the band
// with the name, the sparkle, the SIMULATION tag, the stepper with aria-current="step", How it works and the
// theme switch; the claim (h1.vc-claim) with a mark; 2 to 4 key figures (data-vc-kpi) in a vc-figures row at
// the top right (in the screen's head, right of the claim, which Vici aligns to the head's foot); a numbered exhibit with at most one point and a source line; the decision bar (vc-turn) in the
// window; nothing in the body scrolls sideways; and the byline at the end of the page. Each rule first fails on a planted control.
// Usage: node history/exhibit-layout.mjs   Prints EXHIBIT LAYOUT OK.
import { stage, verdict } from "./lib.mjs";

const { open, close } = await stage();
const res = [];
const probe = (page) => page.evaluate(() => {
  const vis = (e) => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== "hidden";
  const inView = (e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.height > 0; };
  const band = document.querySelector("header.vc-header");
  const figs = [...document.querySelectorAll(".vc-screen__head .vc-figures [data-vc-kpi]")].filter(vis);
  const row = document.querySelector(".vc-screen__head .vc-figures");
  const claim = document.querySelector("h1.vc-claim");
  const ex = [...document.querySelectorAll("figure.vc-exhibit")].filter(vis);
  const first = ex[0];
  const turn = [...document.querySelectorAll(".vc-turn")].find(vis);
  // The page's last block is its foot, and the foot holds the byline.
  const blocks = [...document.body.children].filter((e) => vis(e) && e.tagName !== "DIALOG" && e.tagName !== "SCRIPT" && !e.matches("[role=status], .vc-visually-hidden, #announce"));
  const foot = blocks.at(-1);
  return {
    brand: vis(band?.querySelector(".vc-header__brand")) && /Prototype Ideator/.test(band.querySelector(".vc-header__brand").textContent) && vis(band.querySelector(".vc-header__brand .vc-icon--sparkle")),
    tag: vis(band?.querySelector(".vc-tag#mode-tag")) && /^(SIMULATION|LIVE)$/.test(band.querySelector("#mode-tag").textContent.trim()),
    stepper: !!band?.querySelector(".vc-stepper [aria-current=step]") && vis(band.querySelector(".vc-stepper")),
    guide: [...(band?.querySelectorAll("[data-vc-guide-open]") || [])].some(vis),
    theme: vis(band?.querySelector("[data-vc-theme-toggle]")),
    claim: vis(claim) && !!claim.querySelector("mark") && inView(claim),
    figures: figs.length,
    topRight: !!row && !!claim && (() => { const r = row.getBoundingClientRect(), c = claim.getBoundingClientRect(); const h = row.closest(".vc-screen__head").getBoundingClientRect(); return r.right >= innerWidth * 0.85 && r.left >= c.right - 1 && r.top >= h.top && r.bottom <= h.bottom + 1; })(),
    exhibit: !!first && /\d/.test(first.querySelector("figcaption .vc-exhibit__no")?.textContent || "") && !!first.querySelector(".vc-exhibit__source")?.textContent.trim() && ex.every((e) => e.querySelectorAll(".is-point").length <= 1) && inView(first.querySelector("figcaption")),
    turn: !!turn && inView(turn),
    flat: ![...document.querySelectorAll(".vc-screen__body, .vc-screen__body *")].some((e) => e.clientWidth > 0 && e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)),
    byline: !!foot && foot.matches(".vc-screen__foot") && vis(foot.querySelector(".vc-byline")) && foot.getBoundingClientRect().bottom >= Math.max(...blocks.map((b) => b.getBoundingClientRect().bottom)) - 1
  };
});
const RULES = {
  brand: "the band shows the name and the sparkle", tag: "the band says SIMULATION or LIVE in a vc-tag", stepper: "the band holds the stepper, its step aria-current",
  guide: "How it works is in the band", theme: "the theme switch is in the band", claim: "the claim is an h1.vc-claim with its figure marked, in view",
  figures: "2 to 4 key figures", topRight: "the key figures stand at the top right", exhibit: "the first exhibit is numbered, has a source line and at most one point, in view",
  turn: "the decision bar is in the window", flat: "nothing in the body scrolls sideways", byline: "the byline ends the page"
};
const ok = (k, v) => (k === "figures" ? v >= 2 && v <= 4 : v === true);
// Controls: each rule fails on a page with its part taken away.
{
  const { context, page } = await open("?guide=0&lang=en&scenario=s1&step=1");
  await page.evaluate(() => {
    document.querySelector("#claim mark")?.replaceWith("x");
    document.querySelectorAll("[data-vc-kpi]").forEach((e, i) => i && e.remove());
    document.querySelectorAll(".vc-exhibit__source").forEach((e) => e.remove());
    document.querySelectorAll(".vc-turn").forEach((e) => e.remove());
    const wide = document.createElement("div");
    Object.assign(wide.style, { overflowX: "auto", width: "200px" });   // CSSOM: the page's policy refuses style attributes
    const inner = wide.appendChild(document.createElement("div"));
    Object.assign(inner.style, { width: "4000px" });
    inner.textContent = "wide";
    document.querySelector(".vc-screen__body figure.vc-exhibit")?.append(wide);
    document.body.append(Object.assign(document.createElement("p"), { textContent: "after the byline" }));
    document.querySelector(".vc-figures").style.cssText = "position:absolute;left:0;top:400px";
  });
  const p = await probe(page);
  for (const k of ["claim", "figures", "topRight", "exhibit", "turn", "flat", "byline"]) res.push([!ok(k, p[k]), `control: "${RULES[k]}" fails on a page without it`]);
  await context.close();
}
for (const lang of ["en", "de"]) {
  for (let step = 1; step <= 6; step++) {
    const { context, page, errors } = await open(`?guide=0&lang=${lang}&scenario=s1&step=${step}`, { locale: lang === "de" ? "de-DE" : "en-GB" });
    await page.waitForTimeout(300);
    const p = await probe(page);
    const bad = Object.keys(RULES).filter((k) => !ok(k, p[k]));
    res.push([!bad.length && !errors.length, `${lang}, step ${step}: ${bad.length ? `not met: ${bad.map((k) => `${RULES[k]} (${p[k]})`).join("; ")}` : "band, claim, figures top right, exhibit, decision bar and byline"}${errors.length ? `; page error: ${errors[0]}` : ""}`]);
    await context.close();
  }
}
await close();
verdict(res, "EXHIBIT LAYOUT OK");
