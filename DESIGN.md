---
name: Prototype Ideator
description: How the Prototype Ideator uses Vici 2.0; every step a consulting exhibit, nothing moving on by itself.
colors:
  bg: "#ffffff"
  surface: "#ffffff"
  bg-subtle: "#faf5f5"
  text: "#250010"
  text-muted: "#5b4b4e"
  text-link: "#8f2f42"
  border-subtle: "#e7ddda"
  border: "#d6c9c6"
  accent: "#250010"
  focus: "#8f2f42"
  band: "#250010"
  on-band: "#faf5f5"
  point: "#5c1230"
  highlight: "#f3cfc9"
  marker: "#c77d74"
  data-point: "#5c1230"
  data-rest: "#8e7f80"
  chart-grid: "#e7ddda"
  chart-axis: "#716163"
---

# Design

Version 1.0.0, 7 December 2026. The Prototype Ideator is built on Vici 2.0, Victor Pflüger's design system, copied unchanged into `vici/` from ViciDesign commit bc5a0e6 (version 2.0.0). Vici's own DESIGN.md is the contract for every token, block and rule; this file says only how this page uses them and where it adds a rule of its own. The colours above are the light theme's, each named after its Vici token, and `tests/vici.mjs` holds them to Vici's DESIGN.md at that commit.

## Overview

Every step is one exhibit, read from top to bottom in the order a partner reads a slide:

1. The band (`.vc-header`), merlot with light text: the name and the sparkle, the mode tag (SIMULATION or LIVE), the stepper with the six steps, the language switch, the theme switch and How it works. Below 1280 px the stepper takes a row of its own.
2. The claim (`.vc-screen__head`): the step's one sentence, with its figure, the company's name and "Fictional company, illustrative figures" above it in a simulation.
3. The key figures, 2 to 4 tiles at the top right (`.vc-stat`): at stake, ideas, best score and session cost. Each waits with a dash and says what it waits for until the run gives it a value.
4. The body (`.vc-screen__body`): numbered exhibits on the left, each with one point and a source line, and the story on the right, which says what the agents did and what you do next. A relation sentence links the two on every step. From 1200 px the columns are 7 to 5; below, the story follows the exhibits.
5. The decision bar ("Your turn"): one primary action, Back beside it, and the reason when an action is off.
6. The byline at the end of the page: "Built by Victor Pflüger", with LinkedIn and the website.

Nothing moves on by itself. There is no Play, no timer and no animation that changes a step; Next, Back, the stepper and the arrow keys are the only ways forward. `tests/presenter.mjs idle` leaves every step for 30 seconds of a fake clock and of wall-clock time and checks that nothing changed.

## Colors

The page draws only Vici's semantic tokens, in both themes. Merlot is the ink: text, the band, the primary action. The point colour marks the one thing a figure is about (the shortlisted idea in the chart, the kept issue), highlight and marker pick out a row or a word, and every other data mark takes data-rest. A picked row in the score, shortlist and report tables carries Vici's tracker mark at its start, not a fill, so its text keeps its contrast in both themes. Info is kept for the AI notice of a live run. `tests/tokens.mjs` measures every pair the page draws, light and dark, and the colour-blind separation of the chart's two marks.

## Typography

Vici's type: Source Serif 4 for the claim, the figures and headings, Source Sans 3 for text, Source Code Pro for the console line of the probe. Figures in tables and tiles use tabular lining numbers. Auental Energie's annual report (`tools/s3-annual-report.html`) is the fictional company's own document in its own colours; its source now loads Vici's Source Sans 3, and the two PDFs built from it in 0.2.0 stay as they are, since they are part of the case.

## Layout

The screen is Vici's exhibit grid: header, main and foot, with main holding the head, the body and the decision bar. At 1920 × 1080 and 1280 × 720 a step shows its claim, its figures, its first exhibit and the decision bar without scrolling; the body scrolls inside its own box. At 375 px everything stacks in reading order and the scenario switch wraps. `tests/page.mjs layout` lays out every step at both sizes, in both themes and languages, and checks that no part covers another and every target is at least 40 px.

The ideas are a grid of cards (`button.idea-card`), each with the idea's name, as the honeycomb's cells had it; once shortlisted a card carries its place, and on the report's cover its score. A card opens the idea's page in a drawer, which holds the issue it answers, its key figures and its ratings. The grid holds 1 to 10 ideas with no card over another, on screen and on the report's cover.

## Components

Vici's blocks, unchanged: stepper, stat tiles, segmented control (Score's chart, table and stability views), table, callout (the decision bar, errors, stopped steps), dialog (the live run), drawer (an idea's page, the build brief), guide, drop zone, live-run dialog, report and byline. The page adds three small parts of its own in `css/app.css`: the idea card, the issue's basis line ("AI estimate: …") and the key under the score table, which writes out each criterion's short label.

## Short forms

A short form (SWOT, PESTEL, KPI, API, PDF, JSON, HTML, CSV, FuelEU) is written out where it first appears on each screen: "key performance indicator (KPI)". `js/shortforms.js` does it on the rendered page, from the long forms in the string files, so a recorded answer gets the same treatment as the page's own words. Addresses, standards such as EN ISO 14083 and source links stay as they are.

## The report

The report is Vici's report pattern and prints as Vici 2.0's reports print: A4 landscape, 265 × 178 mm to a sheet, with the footer in the page's margin boxes. An idea's sheet sets its sections in two columns at 8.5 pt; the ideas at a glance put the table beside the chart of score against build effort. Each idea keeps to its own sheet with 9 mm in hand. `tests/report.mjs format` measures it.

## The page icon

The card icon of Victor's website: Vici 2.0's sparkle, standalone, light on merlot in `favicon.svg` and in the band, with no cell or polygon around it. `tests/page-icon.mjs` checks the favicon, the header and the loading screen.

## Do's and Don'ts

- Do make one claim a step, with its figure, and give every exhibit its source line.
- Do keep 2 to 4 key figures, and explain each in the guide.
- Do write British English or German, with no dashes as punctuation.
- Don't add Play, a timer or anything that moves a step on by itself.
- Don't store anything but the language choice (`js/lang.js`); the key and the documents stay in the tab's memory.
- Don't change `vici/`: a fix goes to ViciDesign first.
