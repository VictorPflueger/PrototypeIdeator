// What differs between the prototypes in the shared Vici tests (tests/tokens.mjs, tests/hexagon.mjs and
// tests/page-icon.mjs). Those files are the same in the sister prototypes and this tool; this file is the
// one place that is not. Everything here is the Prototype Ideator's, at version 0.1.0: its frame.

/** The prototype's name, as on its page and on its card on Victor's website. */
export const NAME = "Prototype Ideator";

/**
 * Colour pairs only this prototype draws (the shared shell's pairs are in tests/tokens.mjs):
 * [what, foreground token, background token, kind]. kind "text" needs 4.5:1, "mark" (a line, an icon,
 * a control's border, a bar) 3:1 (WCAG 2.2, 1.4.3 and 1.4.11). Tokens are Vici's, without "--vc-".
 * Decorative outlines (panels, table rules) carry no information and are not listed.
 */
export const COLOUR_PAIRS = [
  // The exhibit and the story on the surface.
  ["A step's title, its lead and a figure's name", "text", "surface", "text"],
  ["A step's notes and a figure's explanation", "text-muted", "surface", "text"],
  ["The version note's words on its neutral ground", "text", "neutral-bg", "text"],
  ["A challenger's link", "text-link", "surface", "text"],
  // The four key figures.
  ["A key figure's name and note", "text-muted", "surface", "text"],
  ["A key figure waiting for its run: the ellipsis", "text-subtle", "surface", "mark"],
  // The band: the steps and the tracker under the step on screen.
  ["A step's name in the band", "on-band", "band", "text"],
  ["A step not reached yet", "on-band-muted", "band", "text"],
  ["The tracker under the step on screen", "marker", "band", "mark"],
  ["The lead under the claim", "text-muted", "surface", "text"],
  // The decision bar: its words on its quiet ground and the one primary action.
  ["The decision bar: its words", "text", "bg-subtle", "text"],
  ["The decision bar: its reason", "text-muted", "bg-subtle", "text"],
  ["The decision bar: the primary action", "on-accent", "accent", "text"],
  ["The decision bar: the primary action against its ground", "accent", "bg-subtle", "mark"],
  // The claim's figure and a moved key figure under the highlighter.
  ["The claim's figure on the highlighter", "text", "highlight", "text"],
  // Header tags and switches.
  ["SIMULATION (a plain tag)", "neutral-text", "neutral-bg", "text"],
  ["LIVE, on merlot", "on-accent", "accent", "text"],
  ["The language on screen, pressed", "on-accent", "accent", "text"],
  ["You are interacting with an AI system", "info-text", "info-bg", "text"],
  ["Run it live: its words and outline in the band", "on-band", "band", "mark"]
];

/**
 * Colours that must stay apart, beyond the shared ones in tests/tokens.mjs: [what, token, token].
 * The test reports how far apart they stay under colour-vision deficiency; it does not fail on them.
 * Version 0.1.0 draws no states of its own yet.
 */
export const SEPARATIONS = [];

/**
 * The hexagon test's tour of the page (tests/hexagon.mjs): the English guide as it opens on a new tab and
 * its talk track, the first step, Run it live's note, then the German page and its guide.
 * visit(name, { settle }) checks the page as it is, settle ms (250) after the step.
 */
export async function hexagonTour(page, visit) {
  await page.waitForSelector('html[data-boot="ready"]', { timeout: 20000 });
  await page.waitForSelector("#guide-en[open]", { timeout: 10000 });
  await visit("the guide, opened by itself");
  await page.click("#guide-en .vc-guide__rail .vc-step__button >> nth=-1");
  await visit("the guide's talk track");
  await page.keyboard.press("Escape");
  await page.waitForFunction(() => !document.querySelector("dialog[open]"), null, { timeout: 5000 });
  await visit("the first step");
  await page.click("#btn-live");
  await visit("Run it live, before version 0.3.0", { settle: 300 });
  await page.click('.lang-option[data-lang="de"]');
  await page.waitForSelector('html[lang="de"]', { timeout: 5000 });
  await visit("the German page");
  await page.click('[data-vc-guide-open="guide-de"]');
  await page.waitForSelector("#guide-de[open]", { timeout: 5000 });
  await visit("the German guide");
  await page.keyboard.press("Escape");
}

/**
 * The page icon (tests/page-icon.mjs): the icon and kind of this prototype's card on Victor's website
 * (VictorPflueger/VIP, data/prototypes.js, from version 1.0.0), and favicon.svg exactly: that icon on the
 * band's square ground, drawn for small sizes. Vici 2.0 sets no icon in a coloured shape, so the page shows
 * the icon on its own.
 */
export const PAGE_ICON = {
  icon: "sparkle",
  kind: "prototype",
  favicon: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
  <!-- Prototype Ideator's page icon: Vici 2.0's sparkle, the icon of its card on Victor Pflüger's website
       (VictorPflueger/VIP, data/prototypes.js), on the band's square ground. Vici 2.0 sets no icon in a
       coloured shape on a page; a favicon needs a ground to read on any tab, so it takes the band's:
       merlot 950 (#250010) with neutral 50 (#faf5f5). The icon is drawn bolder than on the page so that it
       still reads at 16 px. -->
  <path d="M0 0H120V120H0Z" fill="#250010"/>
  <g transform="translate(2.5 -2.5) scale(5)" fill="none" stroke="#faf5f5" stroke-width="2.2" stroke-linecap="butt" stroke-linejoin="miter">
    <path d="M10.5 4.5 L12 11.5 L18 13 L12 14.5 L10.5 21.5 L9 14.5 L3 13 L9 11.5 Z"/>
    <path d="M17 3.5 H20 V6.5 H17 Z" fill="#faf5f5" stroke="none"/>
  </g>
</svg>
`
};
