# Review of the Vici 2.0 move (1.0.0)

7 December 2026, on branch claude/project-thread-srlsry, at ViciDesign bc5a0e6. Each review looked at the running page (Chromium at 1920 × 1080, 1280 × 720 and 375 × 812, light and dark, English and German; the screenshots are in `history/screens/`) and at the code. What each found and what became of it:

## Review skills

| Skill | Found | Done |
|---|---|---|
| code-review (low, base 62386d1 to head) | A run that stops before the ideas reaches Report with no shortlist, and the new claim read "0 ideas shortlisted, first" with a blank name, in both languages | Fixed: with no shortlist the claim is "The report is ready" / "Der Bericht ist fertig" (`report.title.none`) |
| design:accessibility-review (WCAG 2.2 AA) | The step's body scrolls, so the keyboard reaches it, but it showed no focus ring (2.4.7). Every control has a name, one h1 a step, landmarks, the page's language, no image without alt text, nothing wider than the window at 200 % zoom (640 px), no time limit; contrast and 40 px targets are measured by `tests/page.mjs` in both themes | Fixed: the body shows Vici's focus ring inside its edge on keyboard focus |
| ux-design:ux-heuristics | Score 9 of 10. The one "huh?": the same sentence relating the two panels stood on every step and said nothing about the step | Fixed: each step has its own relation sentence, in English and German |
| ux-design:refactoring-ui | Score 9 of 10. The idea cards on Ideate stretch to the tallest name, so short names leave empty space | Answered: kept. The cards hold what the honeycomb's cells held, the name, and the tallest name is the one with a short form written out on screen; the case stays as it was |
| unslop | Light slop at most: the repeated relation sentence (above). No gradients, glows, emoji, hype words or uppercase tracked labels; the sparkle is Vici's AI mark and Victor's card icon; SIMULATION and LIVE are the brief's mode words | Fixed with the relation sentences; nothing else to change |
| impeccable audit and critique | No hard-coded colours in `css/app.css` (all Vici tokens); reduced motion handled (the boot screen's fade goes); no layout-property animation; the short-form pass runs once a burst of changes (a microtask), not once a node | Nothing to fix |
| ux-design:steve-jobs-design-review | Insanely great, 9 of 10. The One Thing holds; Play and the honeycomb are cut; error, empty and stopped states were walked by the live suite | Nothing to fix beyond the items above |
| genjutsu:design-audit | Not available in this session: the installed genjutsu offers cast, paint and bunshin, none an audit | Not run; said so in the pull request |
| superpowers:verification-before-completion | Run before the pull request is merged, against the gates | See the pull request |

## Partner review

Reviewed cold at 1280 × 720, as the partner who presents it tomorrow.

**Verdict:** ready.

**The One Thing:** three challenger reports on Tidewell Lines put €10.8m a year at stake, and in five minutes the room sees eight agentic-AI prototypes scored on seven criteria, with the Allowance Gap Agent first in 9 of 9 rankings, and leaves with a report and a build brief.

**Keeps its promise:** yes. Every step makes one claim with its figure; the four key figures sit top right and move with every decision (`history/decisions-move-figures.mjs`); the evidence is the exhibit beside the claim; nothing moves on by itself (`history/idle-gate.mjs`).

**Steps walked as the dumbest user:** Start says what is at stake and has one button; Read shows the issue map with Keep, Merge and Park in view (the decision column no longer scrolls sideways at 1280 px); Ideate opens a card into the idea's page; Score changes a weight and the order and top score move; Shortlist ranks three; Report prints. The first key figure moves on Read, the first decision.

**The case survived:** every figure equals the base's (`history/case-parity.mjs`); only the session cost's note now says it is the estimate for a live run and that the replay costs €0.

**Screens nobody demos:** loading (the boot screen), a failed and a stopped live run, the live report and the dark theme were walked by `tests/live.mjs`, `tests/page.mjs` and the screenshots.

**Presented along the guide's script with a timer:** five steps, 1 + 1 + 1.5 + 1 + 0.5 minutes, in five minutes.

**Cut list:** Play and Space; the honeycomb (now cards); the repeated relation sentence.

**Fix list:** empty.

**Keep list:** the byline at the end of the page, the talk track (the guide's script and DEMO_SCRIPT.md), the four key figures and their guide chapter.
