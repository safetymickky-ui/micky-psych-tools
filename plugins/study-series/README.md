# study-series

Give it a topic. It makes self-learning material in two linked forms that share one toy model
and the same computed numbers:

- **A study page** — one long page: each part in the order intuition, maths, code (code that
  really ran, output shown), with the interactive models together at the end.
- **A lab series** — 10–14 step-by-step pages, one per part, each a concept-lab walkthrough on
  one phone screen: words and a picture first, then the formula with every symbol tappable, the
  calculation revealed line by line, a few "what if" cases at the end. Each part is its own
  artifact, and its last step links to the next.

Say "lab split" to turn a study page you already have into the series.

## Use

```
Create a self learning material for Bayesian belief updating in computational psychiatry
lab split
```

Intent-lock runs first (what to make, breadth, toy or real studies, maths per step, code).

## Build pieces

- `skills/study-series/assets/labs/` — the shared lab engine; a part is a `LAB` object.
- `skills/study-series/assets/page/render_math.js` — KaTeX at build time for the study page.
- `skills/study-series/scripts/` — `build_labs.py`, `check_cards.py`, `sym_audit.py`,
  `contact_sheet.py`, `set_link.py`, `page_check.py`, `page_shots.py`.
- concept-lab's `scripts/verify.mjs` must exit 0 for every part.

Needs Python 3 with Playwright and numpy, Node with Playwright's Chromium, and
`npm i katex@0.16.11` in the study page folder.

## Worked example

`examples/markov/` — the Markov chain study page (`page/build.py`) and its 13 parts
(`labs/`, build with `python3 skills/study-series/scripts/build_labs.py examples/markov/labs`).
