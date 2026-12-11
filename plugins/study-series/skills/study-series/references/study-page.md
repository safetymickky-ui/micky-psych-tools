# Part A - the long study page

One scrolling page for the whole topic, built from files on disk and published as one
artifact. Worked example: `examples/markov/page/` (`build.py` builds it; read `template.html`
first).

## Shape (locked by the owner's picks on 2026-12-11)

- Title, a one-paragraph lede, one line saying the numbers are invented, a row of section links.
- An overview figure that shows how the parts relate (the Markov example: chain, + hidden
  layer, + choices and rewards), with a colour key used on every figure and formula.
- Each part in the order **intuition → maths → code**. Intuition: what the model says, in plain
  words, with a figure. Maths: answer first, then the notation, every symbol defined in the
  sentence that introduces it, worked numbers in a shaded box. Code: one block per part.
- The interactive models together at the end (one panel per part, at most two sliders each).
- A footer that names what the toy keeps and drops, and the packages the code needs.
- No tabs, no step navigation, no model to operate at the top: still figures carry the teaching.

## Maths

- Write LaTeX in `\( … \)` and `\[ … \]` in the template; `assets/page/render_math.js` renders
  it with KaTeX at build time (`npm i katex@0.16.11` in the page folder first). The page loads
  only the KaTeX CSS from `cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css`.
- Colour macros `\cD{…}`, `\cE{…}`, `\cM{…}` (categories), `\cP{…}` (a distribution or
  belief), `\cB{…}` (what a state gives out: ratings, rewards) map to CSS classes.
- A display formula must fit a 360 px column (about 328 px of maths). Break long ones with
  `aligned`, put a sum in `\sum` form, or split one rule into two displays.
- Inline maths followed by punctuation is wrapped in a no-break span by the renderer.
- Keep one meaning per symbol on the page: the Markov page wrote the distribution as p and
  kept π for the policy, and wrote the learning rate as η because α was the HMM belief.

## Figures

Static inline SVG generated in Python from the same model module the code uses
(`figures.py` + `model.py` in the example), about 360 units wide so text is near true size on
a phone, `max-width: 470px` on desktop. Classes, not colours, so both themes work. Every
number on a figure comes from the model.

## Code

Each block is a real file under `code/`, run by the build; the page shows the source
(highlighted, with a Copy button) and the captured stdout. Comments on their own lines, lines
under about 56 characters, variable names that match the page's notation. Numbers quoted in the
text (counts, estimates, log-likelihoods) must match the output; recheck after any edit.

## Checks before publishing

1. `python3 scripts/page_check.py index.html` - no display formula overflow at 360 and 390 px,
   no NaN/Infinity/undefined, no control under 40 px, no sideways scroll.
2. `python3 scripts/page_shots.py index.html 390 800 phone light` and
   `… 1280 900 desk dark`, then look at every shot (labels clipped, figures overlapping,
   wrapped punctuation).
3. Drive each play panel (a short Playwright script) and compare its numbers with Python.
4. Voice pass: plain textbook voice, short sentences, no idioms or metaphors carrying a point,
   no heading or sentence that opens with a label, no "notice that".

## Design

Follow the artifact guide's scientific-plate card: Literata, white / night ground, three
category colours used the same way in text, maths and figures, ochre for distributions,
violet for what a state gives out. One reading column under 70 characters.
