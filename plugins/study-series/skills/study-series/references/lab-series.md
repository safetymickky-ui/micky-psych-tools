# Part B - the step-by-step lab series

Each part is one concept-lab guided walkthrough (concept-lab's build contract holds: one
focus per step, phone first at 390×700 with no scrolling, Back/Next, things to tap in every
step, MathML colour-coded, warm dark look, 5-14 steps, 0-4 "what if" cases on the last step,
checks in `window.__lab.checks()`). This plugin adds a shared engine so a whole series can be
written as small part files. Worked example: `examples/markov/labs/` (13 parts).

## Files

```
SERIES_DIR/
  plan.md          the parts, their questions, views, steps and cases (write first)
  kit.js           series names, model numbers, shared views, KIT_GLOSS (optional)
  parts/pNN.js     /*META {...}*/ then const LAB = {...}
  links.json       {"pNN": {"title": "N+1 · …", "url": "…", "label": "optional link text"}}
  out/pNN.html     built by scripts/build_labs.py
```

`build_labs.py` inlines, inside one IIFE: `assets/labs/helpers.js`, `kit.js`, the part,
`LAB.next` from links.json, `assets/labs/engine.js`; styles from `assets/labs/engine.css`.

## META

`{"slug": "p03", "title": "3 · …", "h1": "3 · …" (short, fits the header), "aria": "what the
view shows", "search": "2-4 sentences for claude:search"}`.

## LAB

```js
const LAB = {
  mode: "computed",                       // or "authored" / "mixed"
  phases: ["…", "…", "…"],                // the phase bar; each step names its phase index
  source: "Computed in this page. Toy numbers, not patient data.",
  next: null,                             // set by build_labs.py from links.json
  init(S) {},                             // base inputs on S
  cases: { base: { set() {}, at: 0 }, name: { label: "…", at: k, set(S) {} } },
  compute(S) { return m; },               // the whole model; no DOM
  checks(m, S) { return [{ name, pass, detail }]; },
  gloss: { key: ["Title", "One to three sentences."] },
  steps: [{ phase, title, body(m, cx), math?(m, S), nums?(m, S), hint?, onReveal?(r, cx), onEnter?(cx), ...view fields }],
  build(svg, tappable) {},                // build the SVG once; tappable(g, id, aria)
  draw(cx) {},                            // restyle for cx = {m, S, k, st, r, shown, seen, popLine}
  part(id, cx) { return ["Title", "html"]; },   // pop-up for a tapped picture part
};
```

`cx.r` is how many calculation lines of the current step are revealed; the picture should
follow it. Text that depends on a case is chosen by a computed condition, never typed per case.

## Helpers (assets/labs/helpers.js)

Numbers: `f1 f2 f3 f4 fp` (0.80 but 0.045) `pct pct1 sg int`, `res(cls, v, fmt)` for a line's
result (counts up), `c(cls, s)`, `T(key, text)` for a tappable term. MathML: `M(...)`,
`M2(a, b)`, `ML(...lines)` for a formula on several lines, `mi(ch, cls, term) mn mo mt row
msub msup msubsup frac munder hat sp` — pass a glossary key as `term` on every letter.
Maths: `vecMat sum norm argmax stationary mulberry32 draw rowsSumTo1`. SVG: `el countUp bump
travelPath label(svg, x, y, cls)` → `{t, bg, set(text, show, cls)}`.

## Budgets that held on a 375×700 phone

- Card: title, a body of at most three short sentences, a formula of one line (two with `ML`),
  at most four number lines. The last step: a two-sentence summary, the cases, the source line,
  the next-part link.
- View: at most 10 pieces of full-strength text. Show numbers only for the focus row or branch;
  dim or hide the rest; drop tick labels before dropping meaning.
- Page load under about 300 ms on desktop: heavy fits on flat typed arrays, extra runs computed
  lazily and memoised.

## Pitfalls that broke the first series (check each part against them)

1. Step 1 has no calculation to reveal: verify.mjs compares the card after going Back.
2. Never give LAB a method called `mode`: it replaces `LAB.mode` and the page fails.
3. `label().set(text, show, cls)` needs an explicit boolean `show`.
4. A formula wider than the card is clipped silently: use `∑` notation or `ML`, then
   `check_cards.py`.
5. Draw lines and markers before the labels and chips that sit on them, or a shape covers a label.
6. `<mo>` brackets are non-stretchy by default; leading and trailing spaces in `mt()` are kept.
7. Every letter in a formula needs a glossary entry (`sym_audit.py`); the kit's `KIT_GLOSS`
   covers shared ones such as the state letters.
8. Pick seeds and inputs so the base case shows the lesson (a rarely visited state, a filter and
   decoder that disagree, a policy that flips); confirm in a quick node or Python run.
9. Plain textbook voice: no idioms or metaphors ("staying put", "turn the knob", "swings",
   "the pull is reversed"), no title or sentence opening with a label.
10. EM and other slow fits: start from a sensible guess and say so in the card; random starts
   belong to the "several starts" step.

## Colours (engine.css)

Three category colours `sD sE sM` (fills `fD fE fM`, text `tD tE tM`), `--give` for what a state
gives out (ratings, rewards), `--ok` for computed results, `--focus` for where to look. Each
colour means one thing across the whole series.
