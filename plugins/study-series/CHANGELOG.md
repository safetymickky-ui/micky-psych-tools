# Changelog

## 0.1.0 — 2026-12-12

- First release, wrapped from the Markov chain build of 2026-12-11 ("Create a self learning
  material for Markov chain in computational psychiatry", then "divide into many part —> explain
  each part with step by step for beginner psychiatrist").
- One skill, `study-series`: intent-lock gate, one toy model with computed numbers, Part A (one
  long study page: intuition → maths → code → play at the end, KaTeX rendered at build time) and
  Part B (10–14 concept-lab walkthroughs, one artifact each, published in reverse order with
  next-part links). Trigger phrase "lab split" for Part B from an existing page.
- Shared lab engine under `skills/study-series/assets/labs/` (engine.css, engine.js, helpers.js)
  so a part is a small `LAB` object; series names and views go in a per-series `kit.js`.
- Scripts: `build_labs.py`, `check_cards.py` (formula width and card fit at 375 px),
  `sym_audit.py` (every formula letter has a meaning), `contact_sheet.py`, `set_link.py`,
  `page_check.py`, `page_shots.py`. concept-lab's `verify.mjs` stays the gate for each part.
- Worked example under `examples/markov/`: the study page sources and the 13-part lab series
  (chain, HMM, MDP, Q-learning).
