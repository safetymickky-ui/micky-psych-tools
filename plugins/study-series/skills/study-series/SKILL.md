---
name: study-series
description: Builds self-learning material for one topic in two linked forms - one long study page (intuition, rendered maths, code that really ran, interactive models at the end) and a series of 10-14 step-by-step lab pages, one per part, each its own artifact and linked to the next. Use when the user says "lab split", "create a self learning material for <topic>", "divide into many parts, explain each part step by step", "split this study page into step-by-step parts", or wants a whole topic (e.g. Markov chains in computational psychiatry) taught to a beginner with words and a picture first and every formula symbol tappable. Not for one concept on one page (concept-lab), chunked teaching in chat (tutor), a prerequisite map (learning-map), or a literature review (comprehensive-review).
---

# study-series

Turns one topic into self-learning material in two forms that share one toy model and the
same numbers: **Part A**, one long study page, and **Part B**, a series of step-by-step lab
pages (concept-lab walkthroughs), one artifact per part, linked in order. "Lab split" means
Part B built from a study page that already exists in the session.

The shape comes from the Markov chain build of 2026-12-11 (worked example in
`examples/markov/`): the owner first picked one long page, then asked to "divide into many
part, explain each part with step by step for beginner psychiatrist", with words first,
formulas second, every symbol tappable, and no code in the labs.

Read before building: [references/study-page.md](references/study-page.md) for Part A,
[references/lab-series.md](references/lab-series.md) for Part B, and concept-lab's
`references/build-contract.md` plus its field pack for the topic's field
(`references/fields/computational-psychiatry.md` for comp psych).

## Step 0 - Intent-lock gate (mandatory)

Run **intent-lock** first; skip only on an explicit opt-out ("just build it"). The slots that
change the work:

- **What to make**: Part A only, Part B only, or both (Part B from an existing page = lab split).
- **Breadth**: which models or ideas the topic covers (the Markov example: chain, then HMM, then
  MDP linked to Q-learning). Name any addition in the option label.
- **Real-world content**: toy examples only, or real studies too (each checked against the paper
  through **pubmed-research-note**, named by design and size).
- **Maths per step**: words and a picture first, then the formula with tappable symbols; or
  words only; or the same maths in smaller steps.
- **Code**: in the study page by default; dropped from the labs unless asked.

## Step 1 - One toy world

Pick one model that runs through every part and compute every number in code: Python for the
study page, JavaScript inside each lab. Never type a number from memory. When a lesson needs
data, search seeds in a quick script until the base case teaches it (a rare state visited a few
times, a filter and a decoder that disagree). Say once, on every page, that the numbers are
invented and describe no patient group.

## Step 2 - Part A, the study page

Build it as in `references/study-page.md`: one scrolling page, each part in the order
intuition, maths, code, with the interactive models together at the end; maths rendered at
build time with KaTeX; figures drawn from the same model; code blocks run for real with their
output embedded. Then `scripts/page_check.py` (no formula wider than a 360 px column, no NaN,
no sideways scroll) and `scripts/page_shots.py` at phone and desktop size, and look at every
screenshot. Publish it as one artifact (a hand-built page; Docs does not open on his phone).

## Step 3 - Plan the series

List 10-14 parts, one question each, in teaching order. For each: title, the question, the
main view, 5-14 steps, 1-3 "what if" cases, the checks. Write the plan to `plan.md` in the
series folder before any code. Step 1 of every part has no calculation to reveal.

## Step 4 - Build and check each part

Write `kit.js` (the series' names, model numbers, shared views) and `parts/pNN.js` (a META
header and a `LAB` object; API in `references/lab-series.md`). Then, for every part:

1. `python3 scripts/build_labs.py SERIES_DIR pNN`
2. concept-lab's `verify.mjs` on `out/pNN.html` - must exit 0. Find it with
   `find / -path '*concept-lab/scripts/verify.mjs' 2>/dev/null | head -1`.
3. `python3 scripts/check_cards.py out/pNN.html` and `python3 scripts/sym_audit.py out/pNN.html`
   - both must report nothing.
4. `python3 scripts/contact_sheet.py out/shots-pNN` and look at every phone step: is it clear
   where to look, does the card say what the highlight shows, is anything cramped?

Fix and repeat until all four hold. The pitfalls list in `references/lab-series.md` is what
broke the first series; check it before writing a part.

## Step 5 - Publish in reverse order

Fill `links.json` with each part's next-part title. Publish the last part first (its link
points back to the study page), then for each earlier part run
`python3 scripts/set_link.py SERIES_DIR pNN <url of part NN+1>` and publish it. Each part is
its own artifact, titled "N · <topic of the part>". Never report a publish that did not happen.

## Step 6 - Check and reply

Compare the work with the lock (intent-lock Step 6): every picked option's clauses ticked, a
clause about every item (every symbol tappable) ticked by script. Reply short: the lock lines,
the parts in order with part 1 as the start, and one or two "what if" cases worth trying first.
Log drifts to the Misread Ledger (intent-lock Step 7).

## Not for

One concept on one page (concept-lab), a chunked lesson in chat (tutor), a prerequisite map of
one material (learning-map), a literature review or verdict (comprehensive-review,
pubmed-research-note), or a print one-pager (clinical-infographic). Clinical drugs, doses and
thresholds never appear unless they come from a sourced report, as in concept-lab.
