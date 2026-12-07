# Gates: leaf-2.1.4 Prototype Ideator on Vici 2.0

OWNS: ** (whole repository VictorPflueger/PrototypeIdeator, branch claude/project-thread-srlsry into main; nothing else)

Scope: Prototype Ideator rebuilt as a Vici 2.0 exhibit at ViciDesign bc5a0e6, case unchanged, merged into main and live at https://victorpflueger.github.io/PrototypeIdeator/.

Copy this file to history/GATES.md in the repository, then write the history/*.mjs oracles it names (pilots write them; later threads copy the pilot's and adapt). Lint before working: node <unlazy>/scripts/gate-lint.mjs history/GATES.md. Run with --root . --cwd . from the repo root, ViciDesign cloned at ../ViciDesign at the pin.

Row: kind prototype; card icon sparkle; language bilingual en-GB / de; live branch main.
Amended 2026-12-07 20:33 UTC with Victor's go-ahead (decision card in the project thread): G3 leaves out tools/s3-annual-report.html, the fictional company's own annual report that the S3 PDFs are printed from (a source document, not a Vici page), and passes --storage-allow js/lang.js, the one module that stores the language choice.
Amended 2026-12-07 20:41 UTC with Victor's go-ahead (decision card): G4 runs the same check-guide-render.mjs against the page served over http (history/guide-render.mjs), as that script asks for a page whose modules don't run from a file.
Notes: Reads the three challengers' strategy-challenge/1 reports (js/handoff.js, tests/handoff.mjs, fixture pi4-handoff.json) and writes prototype-ideas/1. Two HTML files: check both. Play in js/presenter.js. Attached to the project on 2026-12-07; if gh api still answers 403, attach it with add_repo (access push). README Version 0.4.0 (pre-1.0), so the rebuild is 1.0.0 (thread confirms with Victor's rule of 'new major').

- [ ] G1: vici/dist and vici/assets equal ViciDesign's at the pinned commit, byte for byte, and ../ViciDesign is at that commit
  CHECK: sh -c 'test "$(git -C ../ViciDesign rev-parse HEAD)" = bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235 && diff -r vici/dist ../ViciDesign/dist && diff -r vici/assets ../ViciDesign/assets && echo VICI PINNED OK'
  EXPECT: VICI PINNED OK
  EVIDENCE: pending

- [ ] G2: Every workflow that checks out ViciDesign uses the pinned commit and no other
  CHECK: sh -c 'grep -rq "ref: bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235" .github/workflows && ! grep -rhoE "ref: [0-9a-f]{40}" .github/workflows | grep -v bc5a0e6c168528a2f8efdf2c28bbffa9fde5f235 | grep -q . && echo CI PIN OK'
  EXPECT: CI PIN OK
  EVIDENCE: pending

- [ ] G3: check-page.mjs prints PAGE OK for every HTML file outside vici/ (covers legacyNameProblems, autoAdvanceProblems, guide, byline, writing, exhibits, counts, AI notice, storage, policy)
  CHECK: sh -c 'for f in $(git ls-files "*.html" | grep -v -e ^vici/ -e ^tools/s3-annual-report.html); do node ../ViciDesign/integrations/claude/skills/vici/scripts/check-page.mjs "$f" --storage-allow js/lang.js || exit 1; done; echo ALL PAGES OK'
  EXPECT: ALL PAGES OK
  EVIDENCE: pending

- [ ] G4: The guide's browser test passes
  CHECK: node history/guide-render.mjs
  EXPECT: GUIDE BEHAVIOUR OK
  EVIDENCE: pending

- [ ] G5: Idle gate: on every step, 30 s without input leaves the step, aria-current and the claim unchanged and shows no countdown; a planted auto-advance is caught (positive control)
  CHECK: node history/idle-gate.mjs
  EXPECT: IDLE GATE OK
  EVIDENCE: pending

- [ ] G6: First view at 1280 x 720 shows the band (name, icon, SIMULATION or LIVE vc-tag, vc-stepper with aria-current=step, How it works, theme toggle), the h1.vc-claim with a mark, 2 to 4 data-vc-kpi in a vc-figures row top right, a numbered vc-exhibit with one is-point and a source line, and the vc-turn decision bar; the byline ends the page
  CHECK: node history/exhibit-layout.mjs
  EXPECT: EXHIBIT LAYOUT OK
  EVIDENCE: pending

- [ ] G7: The guide opens on start, has one table row per key figure (name as on screen, what it measures, value) and ends in a presenter's script of 3 to 7 timed steps
  CHECK: node history/guide-content.mjs
  EXPECT: GUIDE CONTENT OK
  EVIDENCE: pending

- [ ] G8: Every decision moves at least one key figure through Vici.figure
  CHECK: node history/decisions-move-figures.mjs
  EXPECT: DECISIONS MOVE FIGURES OK
  EVIDENCE: pending

- [ ] G9: The case is unchanged: every engine figure and the report's figures equal the golden file captured from the live branch before any change (history/case-before.json), in every language
  CHECK: node history/case-parity.mjs
  EXPECT: CASE UNCHANGED OK
  EVIDENCE: pending

- [ ] G10: storedKeyProblems and recordIdProblems report nothing over a full simulated run in a fresh browser, with a planted key and a planted id caught first
  CHECK: node history/run-checks.mjs
  EXPECT: RUN CHECKS OK
  EVIDENCE: pending

- [ ] G11: The prototype's own suites all pass
  CHECK: node tests/run-all.mjs
  EXPECT: ALL SUITES
  EVIDENCE: pending

- [ ] G12: No test file deleted, no suite dropped from run-all, no skip/only added, compared with the base commit in history/base.txt
  CHECK: node history/tests-kept.mjs
  EXPECT: TESTS KEPT OK
  EVIDENCE: pending

- [ ] G13: README, DESIGN.md and every DEMO_SCRIPT* describe the 2.0 page (no Play, the new layout) and name the new major version, which is greater than the base's
  CHECK: node history/docs-version.mjs
  EXPECT: DOCS VERSION OK
  EVIDENCE: pending

- [ ] G14: Screenshots at 1920x1080, 1280x720 and 375 px, light and dark (both languages where it plays in two), are in history/screens/ and on the PR
  CHECK: node history/screens.mjs
  EXPECT: SCREENS OK
  EVIDENCE: pending

- [ ] G15: Review skills from the project instructions ran (impeccable audit+critique, unslop, design:accessibility-review, ux-heuristics, refactoring-ui, genjutsu:design-audit, steve-jobs-design-review, verification-before-completion, code-review) and every finding is fixed or answered in history/REVIEW-2.0.md
  EVIDENCE: pending

- [ ] G16: Partner review in history/REVIEW-2.0.md: verdict ready, the One Thing, fix list empty; byline, talk track and key figures on the keep list
  EVIDENCE: pending

- [ ] G17: Every CI check on the PR head is green
  CHECK: node history/ci-green.mjs
  EXPECT: CI GREEN OK
  EVIDENCE: pending

- [ ] G18: Merged by hand into the live branch; GitHub Pages serves the new version at the live address (WebFetch or browser evidence: version string seen) and the live-site workflow passed on the merged commit where there is one
  EVIDENCE: pending

- [ ] G19: The PR body lists what changed, the GATES result (met/unmet/abandoned), skills used and findings, For Vici and For the website
  EVIDENCE: pending

- [ ] G20: Reads each rebuilt challenger's simulated report without any request and shows one issue per report
  CHECK: node tests/handoff.mjs
  EXPECT: HANDOFF OK
  EVIDENCE: pending

- [ ] G21: Every check passes in German too
  CHECK: node history/both-languages.mjs
  EXPECT: BOTH LANGUAGES OK
  EVIDENCE: pending
