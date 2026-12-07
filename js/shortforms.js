// Short forms are written out where they first appear on a screen (Vici's writing guideline, "Short forms"):
// "SWOT (strengths, weaknesses, opportunities and threats)". The page's words come from many places, the
// agents' answers and the challengers' files among them, so the page writes them out itself: after every
// change it reads the page in reading order and, at the first appearance of each short form in the glossary
// below, adds its long form in brackets, unless the text already writes it out there ("long form (SF)" or
// "SF (long form)"). A German compound that holds one (PESTEL-Analyse) takes the long form after it. Code,
// quotations and anything marked data-vc-verbatim stand as written, as Vici's check leaves them out.
import { t } from "./i18n/index.js";

/** The short forms the page can show, each with its long form in both string files (sf.<short form>). */
export const GLOSSARY = ["SWOT", "PESTEL", "API", "PDF", "PDFs", "KPI", "KPIs", "JSON", "HTML", "CSV", "FuelEU"];

const TOKEN = /(?<![\p{L}\p{N}])[\p{L}\p{N}][\p{L}\p{N}.&-]*[\p{L}\p{N}](?![\p{L}\p{N}])/gu;
const SKIP = "script, style, code, pre, svg, q, blockquote, cite, textarea, [data-vc-verbatim]";
/** The glossary entry a word stands for: the word itself, or a part of a compound (PESTEL-Analyse). */
const entryOf = (word) => word.split("-").find((part) => GLOSSARY.includes(part)) || null;

/**
 * Writes out the first appearance of each short form under root (document.body by default), in reading
 * order. Returns how many it wrote out. Running it again changes nothing.
 */
export function writeOutShortForms(root = document.body) {
  markVerbatim(root);
  const nodes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && !n.parentElement.closest(SKIP) && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) nodes.push(n);
  const seen = new Set();
  let wrote = 0;
  // The text that follows a node, across the nodes after it: Vici reads the page's words as one run.
  const textAfter = (i, from) => (nodes[i].nodeValue.slice(from) + nodes.slice(i + 1, i + 4).map((n) => ` ${n.nodeValue}`).join("")).replace(/\s+/g, " ");
  const textBefore = (i, to) => (nodes.slice(Math.max(0, i - 3), i).map((n) => `${n.nodeValue} `).join("") + nodes[i].nodeValue.slice(0, to)).replace(/\s+/g, " ");
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const edits = [];
    for (const m of node.nodeValue.matchAll(TOKEN)) {
      const word = m[0].replace(/[.-]+$/, "");
      const entry = entryOf(word);
      // Vici reads each word once, the first time it appears: a compound is a word of its own.
      if (!entry || seen.has(word)) continue;
      seen.add(word);
      const end = m.index + word.length;
      const after = textAfter(i, end);
      const before = textBefore(i, m.index);
      const writtenAfter = /^\s?\(([^()]{3,})\)/.exec(after);
      if (writtenAfter && writtenAfter[1].trim().split(/\s+/).length >= 2) continue;
      if (/(\p{L}[\p{L}\p{N}-]*\s+){1,}\p{L}[\p{L}\p{N}-]*\s?\($/u.test(before) && /^\)/.test(after)) continue;
      edits.push([end, ` (${t(`sf.${entry}`)})`]);
    }
    if (!edits.length) continue;
    let v = node.nodeValue;
    for (const [at, text] of edits.reverse()) v = v.slice(0, at) + text + v.slice(at);
    node.nodeValue = v;
    // A tag keeps to one line; with a long form written out in it, it may wrap instead of widening its column.
    node.parentElement.closest(".vc-tag")?.classList.add("sf-tag");
    wrote += edits.length;
  }
  return wrote;
}

// What a source writes and the page quotes as it stands: a web address, a standard's designation (EN ISO 14083)
// and the title of a cited source, a link out of the page. Vici's check leaves such words out, and so does this.
const VERBATIM = /(?:https?:\/\/)?(?:[\w-]+\.)+[a-z]{2,}\/[\w./%#?=&-]*|\b(?:(?:EN|DIN|ISO|IEC) )*(?:EN|DIN|ISO|IEC) \d[\d:-]*\d/g;
const HAS_VERBATIM = new RegExp(VERBATIM.source);
/** Marks under root what stands as its source writes it with data-vc-verbatim. */
export function markVerbatim(root = document.body) {
  for (const a of root.querySelectorAll('a[href^="http"]:not([data-vc-verbatim])')) a.setAttribute("data-vc-verbatim", "");
  const found = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && !n.parentElement.closest(SKIP) && HAS_VERBATIM.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT)
  });
  for (let n = walker.nextNode(); n; n = walker.nextNode()) found.push(n);
  for (const node of found) {
    const text = node.nodeValue;
    const parts = [];
    let last = 0;
    for (const m of text.matchAll(VERBATIM)) {
      if (m.index > last) parts.push(document.createTextNode(text.slice(last, m.index)));
      const span = document.createElement("span");
      span.setAttribute("data-vc-verbatim", "");
      span.textContent = m[0];
      parts.push(span);
      last = m.index + m[0].length;
    }
    if (last < text.length) parts.push(document.createTextNode(text.slice(last)));
    node.replaceWith(...parts);
  }
}

let queued = false;
/** Keeps the page's short forms written out as it changes. */
export function watchShortForms(root = document.body) {
  const run = () => {
    queued = false;
    writeOutShortForms(root);
  };
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    queueMicrotask(run);
  }).observe(root, { childList: true, subtree: true, characterData: true });
  run();
}
