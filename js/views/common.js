// What every step's view shares (Vici 2.0's screen, PLAN.md §10): the claim with its figure under the
// highlighter and the lead under it, which js/presenter.js moves into the screen's head beside the key
// figures; the two panels, the evidence as a numbered exhibit with its source line and what the agents did,
// each with its own label; the line that says what an agent did, with the AI's mark; the decision bar
// (vc-turn) with the step's one primary action, which js/presenter.js puts under the panels; the
// fictional-company line with the scenario's date; and names for ids, so no record id ever reaches the screen.

import { h } from "../dom.js";
import { t, getLang } from "../i18n/index.js";
import { fmtDate } from "../format.js";
import { ageInDays, STALE_AFTER_DAYS } from "../scenarios.js";

// The figure a claim carries: an amount in euros, "7 of 9" or "7 von 9", else the first number. The words
// around it stay as they are, and the figure goes under the highlighter.
const FIGURE = /\d[\d.,]*\s?(?:Tsd\.|Mio\.|Mrd\.)\s?€|\d[\d.,]*\s?€|€\s?\d[\d.,]*\s?(?:k|m|bn)?|\d[\d.,]*\s(?:of|von)\s\d[\d.,]*|\d[\d.,]*/u;

/** A claim's words with its figure in a mark: [before, mark, after], or the words alone without a figure. */
export function claimParts(text) {
  const m = String(text).match(FIGURE);
  if (!m) return [String(text)];
  return [text.slice(0, m.index), h("mark", {}, m[0].trim()), text.slice(m.index + m[0].trimEnd().length)];
}

/** The step's claim (focused on arrival) with its figure marked, and its lead. */
export function heading(title, lead) {
  return [
    h("h1", { class: "vc-claim step-title", id: "step-title", tabindex: "-1" }, claimParts(title)),
    lead ? h("p", { class: "step-lead" }, lead) : null
  ];
}

/** One sentence on what an agent did, with the AI's mark (Vici's AI callout): what the AI wrote or suggested. */
export function agentLine(text) {
  return h("div", { class: "vc-callout vc-callout--ai agent-line" },
    h("span", { class: "vc-callout__cell", "aria-hidden": "true" }, h("span", { class: "vc-icon vc-icon--sparkle" })),
    h("div", { class: "vc-callout__body" }, h("p", { class: "vc-callout__title" }, t("ai.tag")), h("p", {}, text)));
}

const TURN_TITLES = { turn: "turn.yours", decision: "turn.decision", next: "turn.next", busy: "turn.busy", stopped: "turn.stopped" };

/**
 * The decision bar (Vici's vc-turn, "Your turn"): what to do in words and the step's one primary action, which
 * names where it leads. kind: "turn" (your turn), "decision" (your decision), "next" (the story goes on),
 * "busy" (an agent is working, with the AI's mark and Stop) or "stopped" (a live run stopped, with what to do
 * next). action: { label, icon, onClick, disabled, reason, secondary }. actions: the other ways on, quieter
 * buttons after the action. extra: what goes under the text. js/presenter.js puts the bar under the panels and
 * adds Back. Where the page waits for the person, the action draws the eye once (vc-attention); nothing
 * presses it but the person.
 */
export function turnBar({ kind = "turn", text, action, actions = [], extra = null }) {
  const title = t(TURN_TITLES[kind] || TURN_TITLES.turn);
  const button = h("button", {
    type: "button",
    class: ["vc-button", action.secondary ? "vc-button--secondary" : "", "cta", ["turn", "decision", "stopped"].includes(kind) && !action.disabled ? "vc-attention" : ""],
    id: "btn-cta",
    disabled: action.disabled || undefined,
    "aria-describedby": action.reason ? "cta-reason" : undefined,
    on: { click: () => { if (!action.disabled) action.onClick(); } }
  }, action.icon ? h("span", { class: `vc-icon vc-icon--${action.icon}`, "aria-hidden": "true" }) : null, h("span", {}, action.label));
  const mark = kind === "busy"
    ? h("span", { class: "vc-spinner vc-spinner--sm turn-spinner", "aria-hidden": "true" })
    : kind === "stopped" ? h("span", { class: "vc-icon vc-icon--warning turn-icon", "aria-hidden": "true" }) : null;
  return h("div", { class: ["vc-turn", "turn-bar", `turn-bar--${kind}`], id: "turn", role: "region", "aria-label": t("turn.region"), "aria-busy": kind === "busy" ? "true" : undefined },
    h("div", { class: "vc-turn__text turn-words" },
      h("strong", { class: "vc-turn__title" }, mark, kind === "busy" ? h("span", { class: "vc-tag vc-tag--feature vc-tag--sm ai-tag" }, h("span", { class: "vc-icon vc-icon--sparkle", "aria-hidden": "true" }), t("p.ai")) : null, h("span", {}, title)),
      text ? h("span", { class: "turn-text" }, text) : null,
      action.reason ? h("span", { class: "turn-reason", id: "cta-reason" }, action.reason) : null,
      extra),
    h("div", { class: "turn-actions" }, button, ...actions));
}

/** "Fictional company, illustrative figures", the scenario's date and, after 90 days, a note that the facts may have changed. */
export function fictionalLine(sc, lang, today) {
  const stale = ageInDays(sc.as_of, today) > STALE_AFTER_DAYS;
  return h("p", { class: "fiction-line" },
    h("span", { class: "vc-tag vc-tag--sm fiction-tag" }, t("fiction.tag")),
    h("span", {}, t("fiction.asOf", { date: fmtDate(sc.as_of, lang) })),
    stale ? h("span", { class: "stale-note" }, t("fiction.update")) : null);
}

/**
 * "Unchecked": a text the fact audit refused twice, shown rather than hidden (brief §5.10), with why in
 * words for screen readers (a projector shows no tooltip).
 */
export function uncheckedTag(lang = getLang()) {
  return h("span", { class: "vc-tag vc-tag--sm vc-tag--warning unchecked-tag" },
    h("span", { class: "vc-icon vc-icon--warning", "aria-hidden": "true" }), t("live.unchecked", null, lang),
    h("span", { class: "vc-visually-hidden" }, `: ${t("live.unchecked.why", null, lang)}`));
}

/** The visible line that says why a tag reads Unchecked, once per step (or report) that shows one. */
export function uncheckedNote(lang = getLang()) {
  return h("p", { class: "step-note unchecked-note" }, uncheckedTag(lang), h("span", {}, t("live.unchecked.why", null, lang)));
}

/** A small tag: the tone is a Vici tag modifier (feature for AI, warning, neutral otherwise). */
export function tag(text, tone = "", icon = "") {
  return h("span", { class: ["vc-tag", "vc-tag--sm", tone ? `vc-tag--${tone}` : ""] }, icon ? h("span", { class: `vc-icon vc-icon--${icon}`, "aria-hidden": "true" }) : null, text);
}

// The exhibits are numbered by the step on screen: js/presenter.js sets it before a step is drawn, so the
// evidence of step 3 is "Exhibit 3.1" ("Abbildung 3.1").
let exhibitStep = 1;
export function setExhibitStep(n) { exhibitStep = n; }

/**
 * The evidence: a panel labelled for what it is, holding the step's exhibit, a numbered figure with its
 * caption, its content (one point at most, the rest grey) and its source line. title: the caption's words;
 * source: where its figures come from; head: controls that stand beside the caption, such as a view switch.
 */
export function evidencePanel(title, ...children) {
  const opts = title && typeof title === "object" && !(title instanceof Node) ? title : { title };
  return h("section", { class: "panel evidence", "data-vc-panel": "", "aria-labelledby": "evidence-title" },
    h("p", { class: "vc-panel-label" }, t("panel.evidence")),
    h("figure", { class: "vc-exhibit", dataset: { step: String(exhibitStep) } },
      h("figcaption", { id: "evidence-title", class: "evidence-caption" },
        h("span", { class: "vc-exhibit__no" }, t("exhibit.no", { n: `${exhibitStep}.1` })),
        h("span", { class: "panel-title" }, opts.title),
        opts.head ? h("span", { class: "panel-head" }, opts.head) : null),
      ...children,
      h("p", { class: "vc-exhibit__source" }, opts.source || t("exhibit.source"))));
}

/** What the agents did and what you do: the other panel, labelled for what it is, with the one sentence that
    says how the two panels relate (Vici checks it on every screen that shows both); relation: false leaves it out, and a step's name ("read") gives that step's own sentence. */
export function storyPanel(...children) {
  const opts = children[0] && children[0].relation !== undefined && !(children[0] instanceof Node) ? children.shift() : {};
  return h("section", { class: "panel story", "data-vc-panel": "", "aria-label": t("panel.story") },
    h("p", { class: "vc-panel-label" }, t("panel.story")),
    opts.relation !== false ? h("p", { class: "panels-relation", "data-vc-relation": "" }, typeof opts.relation === "string" ? t(`panel.relation.${opts.relation}`) : t("panel.relation")) : null,
    ...children);
}

/** Names for ids: an issue's title, an idea's name; ids stay in data attributes, never on screen. */
export function namesOf(run) {
  const issue = new Map(run.issues.map((i) => [i.id, i]));
  const idea = new Map(run.ideas.map((i) => [i.id, i]));
  return {
    issue: (id) => issue.get(id) || null,
    issueTitle: (id) => issue.get(id)?.title || "",
    idea: (id) => idea.get(id) || null,
    ideaName: (id) => idea.get(id)?.name || "",
    /** The kept issue an id counts for. */
    keptOf: (id) => {
      const i = issue.get(id);
      if (!i) return null;
      if (i.status === "kept") return i;
      if (i.status === "merged") return issue.get(i.merged_into) || null;
      return null;
    }
  };
}

/** The challenger that wrote an issue, or the document it came from, in words. */
export function sourceOf(issue) {
  if (issue.source?.kind === "handoff") return issue.source.tool?.name || t("doc.handoff");
  return issue.source?.file || t("doc.document");
}

/** The short name of a challenger for chips: Canvas, SWOT, PESTEL. */
export function toolShort(type) {
  return t(`tool.${type}`);
}

/** The three challengers by their product names, which stay English in both languages, and their sites. */
export const TOOLS = {
  bmc: { name: "Business Model Canvas Challenger", url: "https://victorpflueger.github.io/BMC-challenger/" },
  swot: { name: "SWOT Challenger", url: "https://victorpflueger.github.io/SWOT-challenger/" },
  pestel: { name: "PESTEL Challenger", url: "https://victorpflueger.github.io/PESTEL-challenger/" }
};
