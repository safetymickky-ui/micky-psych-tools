# MEMORY — micky-psych-tools living state

Fast-moving state for this marketplace. `CLAUDE.md` holds the stable conventions;
this file holds what changes. Update it whenever you release, add a plugin, or close
a milestone.

## Identity

- Personal Claude Code plugin marketplace. Owner: Thanawat Suharit (Micky).
- Remote: `origin` → https://github.com/safetymickky-ui/micky-psych-tools (**private**), branch `master`.
- Installed to Claude Code as marketplace `micky-psych-tools` (user scope).
- GitHub account `safetymickky-ui` (gh authed, `repo` scope).

## Current versions — 2026-09-29

| item                  | version |
| --------------------- | ------- |
| marketplace catalog   | 1.16.0  |
| pubmed-research-note   | 1.8.1   |
| intent-lock           | 1.1.0   |
| plugin-creator        | 0.3.1   |
| vault-keeper          | 0.5.0   |
| psych-paper-digest    | 0.1.1   |
| comprehensive-review  | 0.3.0   |
| clinical-infographic  | 0.3.0   |
| firecrawl             | 0.2.0   |
| gridgeist             | 0.1.0   |
| code-explainer        | 0.1.0   |
| concept-lab           | 1.4.0   |
| decision-interview    | 0.1.1   |
| plan-critique         | 0.1.0   |
| clinical-minimal      | 0.1.0   |
| bullet-reconstruct    | 0.1.0   |
| vi-stock-screen-research | 0.1.0 |
| vi-stock-trends       | 0.1.1   |
| stock-reversal-chart  | 0.1.1   |
| tutor                 | 0.3.0   |
| design-md-generator   | 0.2.0   |
| idea-to-3d            | 2.1.0   |
| learning-map          | 0.1.0   |
| egm-conductor         | 0.1.0   |
| visual-lock           | 0.1.0   |
| session-recap         | 0.1.0   |

The version lives in `plugins/<name>/.claude-plugin/plugin.json` only; the
`.claude-plugin/marketplace.json` entry carries none. Never hand-edit versions; bump with
`python3 scripts/bump.py <plugin> patch|minor|major --write` (a dry run without `--write`).

## Plugins at a glance

- **pubmed-research-note** — answers a clinical question from primary literature; quantified,
  adjudicated, trial-registry-checked evidence reports with a clearly marked verdict and full
  per-study depth. Default output pipeline: write md → show inline → file to vault as an
  artifact via vault-keeper; atomic notes on "atomize" only. ALWAYS runs intent-lock first as
  a mandatory Step 0 gate (explicit opt-out only — "just search"). **No fixed frames, no fixed
  template, no fixed shape** (frames/template removed in 1.5.0; the verdict-first mandate,
  topic-heading ban, and 6–12 source ceiling removed in 1.7.0): the interview builds a bespoke
  *decision brief*, and the report takes whatever shape serves the question — decision-shaped
  or topic-shaped — under a binding depth contract (load-bearing studies as developed
  paragraphs, mechanism woven in, sources capped by relevance never count; the two failure
  directions are the unanswered survey and the hollowed answer). Delegates vault writes to
  vault-keeper.
- **intent-lock** — pre-build alignment gate. Picker questions on kind of output, use, and depth
  and breadth in at most 3 rounds, then work; a written lock; a check of the finished work against
  the lock before delivery; 3–5 lock lines on top of the output. Ships `intent-lock` +
  `misread-capture`. The ledger is the "Misread Ledger" artifact (collections `checks`, `entries`),
  written by Claude without asking. Mid-task execution forks route onward to decision-interview.
- **plugin-creator** — meta-plugin: `/new-plugin` scaffolds, `/refine-plugin` audits/refines,
  `/route` regenerates `ROUTING.md` and routes a request to the owning skill/command. Create and
  refine keep the router in sync automatically.
- **vault-keeper** — shared knowledge-vault manager for repo-root `vault/`; five jobs: init, save,
  index, query, empty. The single place every skill's output lands. The `empty-vault` skill
  (+ `/empty-vault [topic]`) drains the vault into the Learn hub: hands each artifact to
  learn-hub's `digest-report` skill (which authors atomic Learn notes + syncs to Supabase),
  then deletes only after verified sync + git-committed state + explicit confirmation.
- **psych-paper-digest** — watchlist literature surveillance; sweeps PubMed + ClinicalTrials.gov
  since `last_swept`, triages Act / Read / Suppressed, never adjudicates (Act items hand off to
  pubmed-research-note). Skill + `/digest [domain]`; state in `.psych-paper-digest.json`.
- **comprehensive-review** — whole-disorder academic reviews, textbook-chapter breadth across
  ten coverage domains (definition → controversies), never silently narrowed to Rx-only.
  **Coverage is the contract, structure is free** (0.3.0): the arc is a coverage map, the
  outline is designed per topic (reorder/split/merge/nest, H3 anywhere, subdivide-don't-cut),
  load-bearing studies get full per-study depth, no source ceiling. Intent-lock is the
  mandatory Step 0 gate; own PubMed + CT.gov pipeline; deliverable is an md file filed to the
  vault via vault-keeper (chat gets the Close, not the chapter). Skill + `/comprehensive-review
  [topic]`. Decisions still route to pubmed-research-note.
- **clinical-infographic** — the pipeline's last mile: renders a SOURCED report into a
  professional, print-ready medical summary infographic for clinical reference — one
  self-contained HTML file (inline styles + inline SVG, no external CSS/JS/fonts/images) with
  color-coded phase/theme columns, stat tiles, and a mandatory "medications to avoid" safety
  banner. **Visual-first (v0.2.0):** a diagram grammar — a *signature visual* (journey/timeline
  curve, mechanism strip, decision-flow, escalation ladder, paired-opposite split) designed
  before the columns, with template scaffolds; schematics must be labelled illustrative + carry
  only sourced numbers; a render-&-verify step (rasterise + OCR) before filing; PNG a named
  deliverable; a worked **dense reference** example under `examples/`. **Rendering layer, not a
  research tool** — ships no search engines and never
  fabricates a clinical fact: it resolves a source in order (this session's report → an existing
  vault artifact via vault-keeper → generate one with comprehensive-review / pubmed-research-note)
  and enforces a fidelity contract (nothing untraceable, numbers keep units + qualifiers,
  contraindications always reach the safety banner, `[unverified]` never rendered as fact). Files
  the HTML as an **asset** via vault-keeper, wired into the source report's MOC. Skill +
  `/infographic [topic-or-source]`.
- **firecrawl** — Firecrawl onboarding + routing for general-web data (search / scrape /
  interact / crawl / map via the Firecrawl CLI or API). Skill body is the vendor's official
  AI-onboarding guide kept verbatim: one install command, three vendor skill segments
  (CLI / build / workflow), six usage paths A–F. **Deep-integrated (0.2.0):** the
  marketplace's general-web evidence engine — pubmed-research-note (fifth engine in its
  catalog) and comprehensive-review call it for documents outside PubMed/CT.gov (regulator
  labels, guideline full texts, gray literature; clean markdown + URL + access date,
  fetch-only, blog ban stands); Path C deliverables gate through intent-lock and vault via
  vault-keeper on explicit request; clinical-infographic and psych-paper-digest explicitly
  not chained. Boundary: biomedical literature stays with the PubMed-facing plugins;
  `FIRECRAWL_API_KEY` lives in the environment, never the repo. One skill + 8 evals,
  no commands.
- **code-explainer** — explains given code as one self-contained interactive HTML page: source
  left in a VS Code shell (Dark Modern palette, gutter with breakpoint dots + `▶` execution
  arrow, tab bar, breadcrumb, bottom FLOW/STATE panel, `#007acc` status bar, floating
  debug-toolbar), explanation right, cross-linked over a single `data-range` id space. Three
  mandatory modes (linked line↔card highlighting · step-through in *execution* order ·
  clickable inline SVG flow diagram) + optional STATE trace. **Syntax is pre-tokenised by the
  skill** into a closed 13-class set — no runtime highlighter ships. Accuracy contract: source
  byte-for-byte verbatim, defects named not smoothed, no invented runtime values, `& < >`
  escaped before tokenising. Conditional intent-lock gate (fires only on multi-reading asks);
  vault opt-in. Skill + `/explain-code [code-or-path]`; shell/contract/template in references.
- **concept-lab** (was ml-concept-lab until 1.0.0) — one interactive page for one concept, any
  field. Phone first, minimal (one view, ≤3 controls, 2–4 presets, one status line), dark, own
  artifact per lab. Computed mode (model runs live), authored mode (reveal / branch / sort /
  compare, labelled) or watch mode (scene-by-scene animation; concept-animation was merged in). Clinical facts from sourced reports only. Checks live in
  `window.__lab.checks()`; `scripts/verify.mjs` must exit 0 before publishing. Intent-lock is
  Step 0. Skill + `/visualize [concept]` + `/animate`.
- **decision-interview** — mid-task decision gate, the execution-phase sibling of intent-lock:
  collects every open decision the agent cannot make for the user (blockers, silent defaults,
  lookahead) and resolves them all in one batched option-picker interview. Admission threshold
  gates the questions (materially-different-work only; destructive/irreversible/outward-facing
  always ask; already-answered resolved in place); dependency order, recommended option first;
  resolutions land in a decision ledger that is never re-asked. Autonomous fallback: reversible
  → recommended default in a "Decided without you" ledger; destructive → halt with a written
  decision request. Skill + `/resolve-decisions [task or scope]`.
- **plan-critique** — adversarial critique of an existing plan that ends in a better plan;
  third gate in the alignment family (intent-lock = pre-build request meaning, this = an
  existing plan artifact, decision-interview = the agent's own mid-execution decisions) and
  the inversion of intent-lock's rule: handed a plan, proposing better IS the job — but only
  the plan moves, never the goal. Nine lenses (goal-fit, completeness, sequencing,
  feasibility, risk, hidden assumptions, verifiability, simplicity, alternatives), every
  finding carries a repair or a fork; dominant repairs applied, owner-held forks resolved in
  a relentless batched option-picker interview (uncapped rounds, dependency order,
  recommended repair first; ends only on saturation, a user stop, or two empty rounds).
  Verdict-first delivery: verdict → findings by severity → full revised plan under a
  decision ledger; changes trace to findings/answers. Destructive/irreversible/outward
  plan steps always earn a question, never a silent repair; evidence questions route to
  pubmed-research-note; drafting-from-scratch routes to intent-lock. Autonomous fallback:
  reversible forks take the recommended repair (`Decided without you:`), destructive ones
  ship as marked decision points. Skill + `/critique-plan [plan-or-path]`; lens catalog in
  references; vault opt-in only.

- **clinical-minimal** — the user's personal Office design system ("Clinical Minimal") for every
  .docx/.pptx/.xlsx: white page, one clinical-teal accent, Leelawadee UI (Thai + English), no personal
  branding. Decides how a file looks while the calling plugin decides what it says. Ships `cm.py` build
  helpers, `slidecheck.py` + `slideprobe.ps1` (per-slide verification: PowerPoint lays the deck out,
  automatic FAIL/WARN rules, then a recorded full-size visual review per slide — exit 0 required before
  delivery) and `imgpick.py` (picture selection: brief → Google Images candidates → filter → score incl.
  subject fill → contact sheet as placed → visual judgement → choose, credits recorded). Brand book is the
  Clinical Minimal Design System artifact. Windows + Microsoft Office required. One skill, no commands.

- **bullet-reconstruct** — distils a dense source (paper, chapter, review, transcript) into scannable
  bullets with measured, bounded loss under 10%: units frozen from the source before writing, anchors
  checked in the output by `coverage_check.py` (downgrades what the notes do not support; `distorted`
  = full loss; every number traced back to the source text). Keeps figures and tables as image snips
  (`snip_figures.py`, vector tables included) and delivers one self-contained HTML (`build_html.py`);
  the .md stays as the vault source. Evidence tier (hedge, species, design, population) is part of each
  unit. One skill, no commands; script tests in `plugins/bullet-reconstruct/tests/`.

- **vi-stock-screen-research** — value-investing screen + full company review for SET and US
  stocks (category `finance`). Screen on TradingView (quality at a fair price), ranked top 10,
  stops for the user's pick; deep research runs TradingView → Jitta (user's Chrome, when fewer
  than 8 fiscal years) → 56-1 / 10-K, and ships a multi-page Word report + Excel valuation model
  through clinical-minimal. Intent-lock first in both modes. One skill + `/vi-screen`,
  `/vi-research`; TradingView MCP bundled.
- **vi-stock-trends** — statements, price history and value reading of one stock on one Thai page.
  Skill + `/stock-trends`.
- **stock-reversal-chart** — Elliott Wave, Fibonacci, SMA, MACD, RSI and reversal signs of one
  stock, with each signal's own record. Skill + `/reversal-chart`.

- **tutor** — chunked teaching for fields below the owner's specialist level (category
  `education`). Contract locked 2026-10-12, revised in 0.3.0: a picker interview before every chunk (know,
  why, depth; no guess); one small idea per message, "say next"; answer first; options only after
  the last step. (0.1.0–0.2.0 had a guess before
  why/what-if ideas); no quizzes, checks or reviews; worked code that really ran; exercises only
  on request. Lessons live on the "Tutor tracker" artifact (database collections `tracks`,
  `lessons`), not in the vault. Four domain packs (cp, py, dl, ms). One skill + `/tutor`.

- **design-md-generator** — generates a spec-valid DESIGN.md (Google Stitch format: YAML tokens + ordered
  sections, plus the Responsive / Iteration Guide / Known Gaps extensions from VoltAgent/awesome-design-md)
  from a site URL, a brief, a codebase, or a remixed kit (awesome-design-md or the user-scope designmd MCP).
  Mandatory `@google/design.md` lint; never overwrites an existing DESIGN.md. One skill + `/design-md`.
- **egm-conductor** — master controller for Google's Elephant-Goldfish Model (`egm@egm`, installed
  user scope from marketplace `egm` = google/elephant-goldfish-model). Runs brainstorm → draft →
  Goldfish review/resolve → human gate → implement → drift end to end, state in the project's
  `.egm-conductor/state.json`. Two skills (`conduct`, `status`) + `scripts/egm_status.py`.
- **visual-lock** — look interview before a visual build (category `design`). Eight slots; a slot
  is asked only when the user's words, a fixed look and the saved rules all leave it open. Words
  first (picker, ≤2 rounds), one sample sheet of 2–4 variants only when words cannot settle it.
  Measurable spec, render check before delivery, look lines with the delivery. Choices and
  corrections live on the "Look Book" artifact (collections `rules`, `builds`), found by exact
  title and a `visual-lock` meta marker. One skill + `/visual-lock`.
- **session-recap** — one page per session, on request only (category `productivity`): outcome,
  still open, done with evidence, decisions, checks, changes, requests. `build_recap.py` checks
  the data (exact statuses, a passed check behind "verified", evidence behind changes, no
  secrets) and renders the page from `assets/recap.template.html`; English and Thai headings.
  Published as a private artifact, or sent as an HTML file. One skill + `/recap`.

- **learning-map** — one material in, one learning map out (category `education`): the prerequisite
  knowledge as a dependency ladder (Level 0 foundations → Level 1 core → Level 2 what the material
  assumes; edges only point down a level, no orphans), 5–12 pearls anchored to the material (numbers
  checked against its text by `check_map.py --source`), and a 3–7 step concepts-only path (deeper,
  wider, apply, challenge). Maps live on the "Learn" artifact (database collection `maps`), not in
  the vault; the skill finds it by exact title and a `learning-map` meta marker. One skill +
  `/learning-map`.

## Recent milestones

- **2026-12-31** — **vi-stock-trends 0.1.1** and **stock-reversal-chart 0.1.1**: fixes from a dry run
  by a fresh session on HCA. Wrong before: past P/E used another lag than today's, the direction after
  waves 1, 3 and A, a day still trading shown as a close, and FMP debt that counted leases twice.
- **2026-12-31** — Added **vi-stock-trends 0.1.0** and **stock-reversal-chart 0.1.0** (category
  `finance`). Data routes checked that day: the terms of Jitta and StockAnalysis bar automated
  reading, so both are links only; the FMP free plan gives US statements (5 years) and daily prices
  from 2015 and refuses Thai and Hong Kong symbols; those go through EODHD on Firecrawl (20 credits a
  stock) or the company's own filing. Tried on KO, NKE, BABA, NVDA (prices), KO, BDMS and 0027
  (statements). **Still open:** no real EODHD answer has gone through the scripts yet, because the
  Firecrawl credits were used up; try BDMS and 0027 first.
- **2026-11-11** — **intent-lock 1.1.0**: the Misread Ledger page was rebuilt (three views: Overview timeline, Checks by health, Log; merge and undo for duplicate checks). The skills now write a mismatch `type` (`shape`, `frame`, `depth`, `structure`, `other`) on entries and checks and append each fire date to `fire_dates`. The page owns `merged_into`, `merged_from`, `merge_prev_text` and `merge_prev_last_fired`; the skills never write them. Page source and tests were built in a scratch session folder, not in this repo.

- **2026-11-11** — **concept-lab 1.4.0**: field packs for endocrinology, general psychiatry and computational psychiatry under `references/fields/`, read first in Step 1. The owner first asked for a separate plugin for the three fields; a check of 210 skill descriptions showed concept-lab already owns "one concept, one interactive page, its own artifact", so he chose to nest the specialisation inside it: no new skill, command or trigger phrase (description 1019 of 1024 characters). Endocrinology is for his partner, an endocrine fellow, who opens the published pages by link. Packs hold pictures and source rules, not clinical numbers. Not yet judged on a real page by either reader.

- **2026-11-10** — **concept-lab 1.3.0**: third feedback round ("a bit more interactivity in each section"). The owner picked in a picker: tap a part of the picture, tap a term or symbol, tap to reveal the calculation (not: nudge a value), and lively motion. Contract gained "Things to tap inside every step" (pop-up rules, glossary table, reveal that the picture follows, four meaningful motions); `verify.mjs` walks every reveal state and tests a term pop-up and a part pop-up per step. Example rebuilt.

- **2026-11-10** — Added **visual-lock 0.1.0** and **session-recap 0.1.0**. The owner's request came through dictation as "interview users for Visual Precision, or Guide Dance"; one picker round settled it: the interview pins down the look of a visual build and saves the choices for reuse; questions in words first, rendered samples only when needed; the session summary is one private artifact page per session, on request only. Tested in the cloud session: `build_recap.py` has 45 unit tests; the recap page, the Look Book page (with a mock db: retire, use again, delete) and the sample sheet were rendered headless at 390 and 1280 px in light and dark with no overflow. **Not yet done:** neither skill has run on a real request, the "Look Book" artifact does not exist yet (the skill creates it at its first save), and the eval cases have not been run.

- **2026-11-10** — **concept-lab 1.2.0**: second feedback round on the backpropagation page ("on the right track"). Added to the contract: formulas in native MathML, colour-coded by kind of quantity and matched to the picture's labels, with a live number line; step cards of two or three sentences plus an optional small model-drawn figure; a picture that encodes values (fill level, line thickness) and direction (arrows, moving dots), built once so changes animate; a phase bar; swipe and a Next button that previews the next step. Example rebuilt.

- **2026-11-10** — **concept-lab 1.1.0**: the owner tested 1.0.0 with a backpropagation page and corrected the shape: he did not know where to look first, it was not step by step, the controls needed a long scroll, the view was crowded, and the look was "very AI-generated". Now: guided walkthrough by default (one highlighted focus per step, the rest dimmed, parts revealed in order), a step card with beginner text and one calculation line, Back/Next in a fixed bottom bar, no scrolling at 390×700, no Play button, no sliders by default, "what if" cases on the last step, warm dark palette with serif headings. `verify.mjs` walks every step and case and catches overlapping or covered labels and pages taller than the screen. Example is now `examples/backprop.html`; the free-play learning-rate example was removed. No free-play, authored or watch example yet.

- **2026-11-10** — **intent-lock 1.0.0**, a rewrite from an owner interview (3 picker rounds). The
  owner's two complaints: the questions miss the point, and the work drifts from a goal that was
  locked correctly. Decisions: round 1 targets kind / use / depth and breadth; a hard cap of 3
  rounds; a check of the work against the lock before delivery; lock lines on top of the output
  (plain sentences, no lead-in labels); one ledger that Claude may write (the July "only the user
  diagnoses" rule is dropped); the ledger lives on the pinned "Misread Ledger" artifact
  (slug `2af470bc-0d78-4d63-abe3-0cd473022fca`), seeded with the 3 known entries. Found on the way:
  ledger writes to the plugin tree never persisted in cloud sessions (the Sep 2026 entry was
  missing), and an unanswered picker gives Claude no turn, so "silence = stop, then work" could
  not run. Main SKILL.md 26 KB → 10 KB. Not yet run on a real request. **Differs from the rewrite
  plan:** H03 (`state/misreads.md` + `ledger.py`) is solved by the artifact instead;
  `docs/plugin-rewrite/` and `h-coverage.md` were not edited.

- **2026-11-10** — **concept-lab 1.0.0**: ml-concept-lab redesigned and renamed. The owner picked, in two picker rounds: problems = output hard to use + scope too narrow; scope = any concept; destination = its own artifact per lab; screen = phone first; no-model concepts = authored interactive; density = minimal; theme = dark; name = concept-lab. Closed the nine `ml-concept-lab-*` defects (layout collapse, verify recipe, gradient check, clinical routing, example path, doctype, evals). The rebuilt example passes `verify.mjs` at 390×844 and 1280×800 in both motion modes. Trigger lock: old skill's phrases retired, concept-lab's extracted. Later the same day the owner chose to **merge concept-animation into concept-lab** as watch mode: `/animate` and the animation grammar moved over, the concept-animation plugin and its catalog entry were removed, and its old example (built to the fixed-height layout) was dropped. Authored mode and watch mode have no worked example yet.

- **2026-10-26** — **egm-conductor 0.1.0** added. EGM skills set `disable-model-invocation: true`, so the conductor reads each EGM `SKILL.md` from the install path in `installed_plugins.json` and follows it, substituting EGM's root for `${CLAUDE_PLUGIN_ROOT}`. Status script tested on empty / design-doc / saved-state projects; no full end-to-end EGM run yet.

- **2026-10-23** — Added **learning-map 0.1.0** (category `education`). The owner picked, in one
  picker round: a dependency ladder for "multilevel" prerequisites, a dedicated "Learn" artifact as
  the output, and a concepts-only explore-next path (no sources). Dogfooded on Huys et al. 2013
  (anhedonia × RL meta-analysis, PMC full text): the map passed `check_map.py` with numbers checked
  against the text, and the page rendered headless with a mock db (phone and desktop, light and
  dark, no overflow, chain tracing and the owned filter driven). The "Learn" artifact was then
  created by the skill's own steps (template publish, `get` → `set` of `maps/huys-2013-anhedonia-rl`,
  read back identical), so the first map in Learn is that paper.

- **2026-10-21** — **idea-to-3d 2.1.0**: humanoid presets animate in one `meshy_animate` `action_ids` call (one multi-clip GLB, one `anim-bundle` task, still 3 credits per action); optional custom clips via `meshy_text_to_motion` (prime 10 / swift 3, + 3 to apply; biped only; 3-day expiry). `import-merge.py --bundle-clips` names the bundle's clips in file order, so `--clip` is only for the free walk, custom motions and single-clip fixes. Core files (`core-files.txt`) untouched. Built and tested without spending credits; the bundle path is not yet proven on a paid run.

- **2026-10-20** — **idea-to-3d 2.0.1**: fixes the three bugs from the paid tracer run. `record-task` updates keep the stored fields they leave out (`--settings` included). `init --non-humanoid` expects `idle` only, and check-glb/export-check accept a lone clip when `expected_clips` names one, so no `--allow-single-clip` is needed. Reviser rule 5 copies `fix` into `change` character for character, with extra guidance in `why`.

- **2026-10-20** — **idea-to-3d 2.0.0**: ported from the Antigravity plugin with a maker → Gemini critic → reviser loop at gates A1/A2/B/C. Gemini CLI personal OAuth is retired (`IneligibleTierError`); the critic runs through `agy` with `gemini-4-argon-medium`, and images are generated free through `agy` too.

- **2026-10-19** — **design-md-generator 0.2.0**: `design-md-apply` skill + SessionStart hook make every
  UI/Artifact use the active DESIGN.md. Personal default `~/.claude/DESIGN.md` = "Clinical-Minimal-Web"
  (Notion kit remix: warm neutrals + clinical teal + Inter/Noto Sans Thai + full dark theme), lint 0
  errors. Lint via the `designmd` bin; the `design.md` bin is broken on Windows.

- **2026-10-19** — Added **design-md-generator 0.1.0** (branch `feat/design-md-generator`). designmd MCP is
  installed at user scope, not bundled (stdio + personal API key).

- **2026-10-12** — **tutor 0.3.0**: the owner said the guess misread him ("I want it to explain
  step by step as a teacher"). Locked by picker: interview before every chunk (Know, Why, Depth),
  then one small idea per message ending "say next"; no guess; each step saved for resume.
- **2026-10-12** — **tutor 0.2.0**: the owner replaced the one-line text guess with an
  AskUserQuestion picker (three predictions + Just tell me + own words); never scored; text
  prompt kept only as the no-picker fallback.
- **2026-10-12** — Added **tutor 0.1.0** (category `education`) after a brainstorm and a three-round
  picker interview. Locked: answer-first chunks; a one-line guess only before why/what-if ideas; no
  quizzes, mastery checks or review schedule (the owner chose this over the retrieval-practice
  evidence shown to him); worked code that really ran; exercises only on "give me an exercise"
  (scaffold fades over 4 levels); plugin, not a personal skill; lessons saved to a "Tutor tracker"
  artifact with a shared database (the vault was ruled out because `/empty-vault` deletes what it
  drains); all four domain packs in v1. An independent dry run of five cases found 26 gaps (routing
  by verb, pack guesses on notation chunks, tracker-less resume, gapped exercises that cannot run);
  all were fixed before release, and 25 pack guesses were pruned or rephrased.

- **2026-09-29** — Added **vi-stock-screen-research 0.1.0**, moved in from the claude.ai-saved skill
  (`anthropic-skills:vi-stock-screen-research`) after an intent-lock interview that locked: full company
  review (not valuation-first), Clinical Minimal Word + Excel output (the one-pager skeleton grown to a
  multi-page report), intent-lock in both modes, screen = quality at a fair price only, the screen stops
  for the user's pick. Size floor fixed to per-market values (the saved skill used 5,000,000,000 in local
  currency for both SET and US). The upload is to be deleted once the marketplace copy is installed
  (name collision).

- **2026-09-26** — **plugin-creator 0.3.1**: the unfilled SKILL template
  (`skills/plugin-creator/references/templates/SKILL.md`) was listed as a live skill
  `skill-name` with the `{{placeholder}}` description by a surface that scans nested folders
  (CLI 2.1.283 loads only `skills/<skill>/SKILL.md` and did not list it). Renamed to
  `SKILL.template.md`; `validate.py` now fails on any `SKILL.md` outside `skills/<skill>/`
  (new CLAUDE.md hard rule). Same release: CP-23 interim fix (scaffold registers entries
  without `version`; refine-plugin releases with `bump.py --write`) and the W0 smoke seeds
  re-seeded to that contract (CP-27, version parts).
- **2026-09-26** — Added **bullet-reconstruct 0.1.0**, moved in from the claude.ai-uploaded skill
  (`anthropic-skills:bullet-reconstruct`, the synced name in rewrite family 4) after a refine-plugin
  audit found a self-graded gate, recall-only checking, lost evidence tiers, no figure images,
  md-only output, hard-coded delivery paths and a Not-for naming the non-existent crq-essay-review.
  The upload is to be deleted once the marketplace copy is installed (name collision).
- **2026-09-26** — **Quality pass: pubmed-research-note 1.8.0, clinical-infographic 0.3.0**
  (branch `claude/pubmed-clinical-infographic-quality-ei2th0`; plan, evidence and deferred
  findings in `docs/quality-pass/`). Diagnosed 12 plugins with live probes; the owner then
  scoped the fix to these two plugins, high findings only (14), one plan, one critique pass.
  Measured: pubmed reports 92–95% claim-accurate with errors clustered in the verdict and
  adjudication, an abstract hiding a null outcome, a 2009 label cited as current, and a wrong
  number in the skill's own model sentence (CAPS-B2 3.2 vs published 0.2); infographic probes
  passing a 100% number trace yet altering 6 and 11 claims, `µg` rendering as `ΜG`, the
  example printing as one stacked column on 3 pages, the banner keyed on the word "avoid",
  and every file grader using a glob path the harness reads literally. Fixed: pubmed
  `references/evidence-checks.md` (provenance, appraisal, counter-search against the
  provisional verdict, label + safety step with Thai FDA first, GRADE confidence, claim
  check); infographic Step 2.6 fidelity script + claim ledger, safety band by clinical class,
  A4 print, unit case, S06-W1-1 done ahead of wave. The 221 other findings (10 plugins + this
  pair's medium/low) wait in `docs/quality-pass/deferred-findings.md`.
- **2026-09-24** — Added **clinical-minimal 0.1.0**, moved from the standalone
  `~/.claude/skills/clinical-minimal` skill (branch `claude/clinical-minimal-plugin`). Adds the per-slide
  verification layer (`slidecheck.py`) and picture selection algorithm (`imgpick.py`) built after the lithium
  journal-club deck feedback ("some render isn't good and some picture isn't relevant"). Fixed its SKILL.md
  frontmatter (description is now a YAML block scalar; it failed to parse before).
- **2026-08-09** — Filed **Psychotherapy for Social Anxiety Disorder — a Comprehensive Clinical
  Manual** to the vault via comprehensive-review → vault-keeper (branch
  `claude/psychotherapy-social-anxiety-0l8pgd`). First **Social Anxiety Disorder MOC**. Intent-lock
  Step 0 ran and the picker was **answered**: "manual + evidence" over an academic-review-only or
  protocol-only reading — a session-level delivery manual that is also fully sourced — filed to
  the marketplace vault over a Learn-hub digest. Register locked to practising clinician,
  adults primary (special populations in their own section), pharmacotherapy present only as
  comparator/combination since the object is psychotherapy. Built as a 13-domain parallel harvest
  (964 raw sources / 215 registry hits) reduced to a **760-DOI, 141-NCT registry independently
  verified against NCBI esummary and the ClinicalTrials.gov API v2** (754 exact PubMed matches,
  5 pre-DOI-era records recovered via CrossRef with journal+year cross-checks and one false
  match caught and dropped, one bad agent-reported DOI corrected) *before* a single section was
  drafted — the highest-leverage point to catch a fabricated citation is before it reaches prose.
  15 sections written from that verified base and each adversarially re-checked at high effort
  against the harvest and the registry, catching and fixing 12 real defects across both passes:
  an inverted SMD direction that would have told a clinician self-help outperforms SSRIs when the
  opposite is true, swapped BDD↔SAD comorbidity percentages, a reversed-direction youth-iCBT
  trial finding, a mislabelled self-report-vs-clinician outcome measure, wrong ns (437 vs the
  correct 323 randomised responders in the paroxetine relapse trial), a wrong arm count, a
  misattributed NCT termination reason, and several conflated-trial citations. Final cross-check
  found **zero** fabricated DOIs or NCTs across all 746 citations (586 unique) in the assembled
  manual. **Spine:** individual cognitive therapy on the Clark and Wells model carries the
  largest effect in the field's anchor 101-trial NICE network meta-analysis (SMD −1.56 vs
  waitlist) and is one of only two classes — with the antidepressants — that beats its own
  matched placebo, but that specificity is modest (−0.56 vs psychological placebo, next to
  SSRIs' −0.44 vs pill placebo): roughly half of even the best treatment's apparent effect is
  non-specific, and waitlist-vs-placebo choice explains most of the field's apparent
  disagreements (pre-post d 1.29 for pill placebo, 0.83 for psychological placebo, 0.20 for
  waitlist). SOPHO-NET's psychodynamic-vs-CBT gap closes by 2-year follow-up (≈70%/≈40% response/
  remission both arms); the combination-with-medication evidence is genuinely contradictory
  (one trial finds combination beats both monotherapies, one finds it adds nothing, one finds it
  is *worse* than cognitive therapy alone at 12 months); d-cycloserine augmentation is
  indistinguishable from zero and shrinking with study quality; and social anxiety disorder
  carries among the lowest CBT remission rates of any anxiety disorder. Sections span the
  disorder and its models (§1–2), assessment and differential/comorbidity (§3–4), the full
  comparative-efficacy evidence (§5), individual CT and group CBT/exposure as session-level
  protocols (§6–7), third-wave/psychodynamic/IPT/digital alternatives (§8–10), medication
  combination (§11), special populations (§12), non-response (§13), outcome/durability (§14),
  and controversies plus the live registry pipeline (§15) — 15 sections, ~78,000 words.
  `validate.py` clean; ROUTING.md unchanged (no plugin/skill/command touched).

- **2026-08-08** — **Freed the report shape and made depth contractual** in the two literature
  writers: **pubmed-research-note → 1.7.0** and **comprehensive-review → 0.3.0** (branch
  `claude/plugin-pubmed-research-23gnyf`), via a refine-plugin pain-point interview with the
  owner. The pain: both plugins' output was *too rigidly structured* and *over-summarized* —
  reports needed rework and re-research. The owner picked "make structure fully adaptive" over
  a depth-dial or audit-first. What changed: **PRN** dropped the verdict-first mandate (a
  marked verdict must exist — leading or closing — with confidence; the two failure directions
  are now the *unanswered survey* and the *hollowed answer*), unbanned topic-domain headings
  (Mechanism/Adverse effects are legitimate structure, chosen not copied), and removed the
  6–12 source ceiling; **CR** demoted the ten-section arc to a coverage map (outline designed
  per topic; every domain present or consciously excluded in the preface; treatment never
  absorbs the review), dropped H3-only-in-Treatment and "cut, don't chunk" (subdivide, don't
  amputate), and removed the 15–30 source budget (which past reviews had already repeatedly
  been forced to exceed). Both gained the same **depth contract**: load-bearing studies as
  developed paragraphs (design, population, n, comparator, endpoint, effect size + CI),
  mechanism/background woven in, sources capped by relevance never count, compression named
  the characteristic failure mode. **The PRN↔CR boundary is now scope, not shape** (one
  question vs whole disorder) — routing carve-outs unchanged. References rewritten
  (report-craft, decision-brief, intent-lock-pairing, review-arc), evals retargeted + new
  depth/adaptive-structure cases, CR gained its missing README + CHANGELOG (audit gap),
  descriptions retrimmed under the 1024 cap, ROUTING.md regenerated, `validate.py` clean.
  Collateral: **psych-paper-digest → 0.1.1** (its description + README described PRN's output
  as "verdict-first" — retagged to the new contract), root README count fixed (fourteen
  plugins) and its PRN blurb updated, PRN's atomic-note-template register note reworded.

- **2026-08-06** — Added **plan-critique 0.1.0** (fourteenth plugin; catalog → 1.16.0, branch
  `claude/plugin-creator-plan-critique-8uu5uk`) — "critique an existing plan, find the way to
  improve it, and interview the user relentlessly when a decision needs the user". Built via
  plugin-creator as the **third gate in the alignment family**, completing the timeline:
  intent-lock owns what a *request* means before work starts (and never proposes better),
  plan-critique owns an *existing plan artifact* (where proposing better IS the job — but only
  the plan moves, never the goal), decision-interview owns the *agent's own* mid-execution
  decisions. Nine critique lenses (goal-fit, completeness, sequencing, feasibility, risk,
  hidden assumptions, verifiability, simplicity, alternatives — full probe catalog in
  `references/critique-lenses.md`) with a hard **repair-or-fork contract** on every finding
  ("commentary is cut"); dominant repairs applied directly, owner-held forks (scope cuts,
  deadline vs quality, risk appetite) resolved in a relentless batched option-picker
  interview — uncapped rounds, dependency order, concrete revised-plan outcomes as options,
  recommended repair first, ended only by saturation, a sovereign user stop, or the
  two-empty-rounds guard; destructive/irreversible/outward-facing plan steps always earn a
  question, never a silent repair. Verdict-first delivery (sound / sound with repairs / needs
  rework / wrong plan for the goal → findings by severity → the **full revised plan** under a
  decision ledger, unresolved forks marked inline); every change traces to a finding or an
  answer. Evidence stays out of scope: factual/clinical claims inside a plan are flagged and
  routed to pubmed-research-note, never adjudicated. Autonomous fallback mirrors
  decision-interview (`Decided without you:` for reversible forks; destructive ones ship as
  marked decision points). One skill + `/critique-plan [plan-or-path]` + 6 evals (Thai
  triggers included). Defaults chosen without asking (surfaced): plugin name, command name,
  `productivity` category, lens-catalog reference file, vault opt-in only. **Hardened by an
  ultracode adversarial review** (14-agent workflow: 4 lenses → per-finding refutation; 24
  raw findings, 10 verified, 10 confirmed, 0 refuted — all fixed): the abandoned-picker
  contradiction resolved (an explicit "stop"/"LOCK" ships unresolved forks as inline
  `[OPEN …]` markers; silence/abandonment routes to the autonomous fallback), the
  two-empty-rounds guard got the destructive-fork carve-out, the settled-clause can no
  longer swallow the always-fork override (a plan merely scheduling a destructive step
  never counts as the user confirming it), the yardstick round got its own option format
  (candidate constraint values, nothing "(Recommended)" — recommending a constraint is
  inventing it), answers re-triage the board (a contradicted repair is never shipped
  alongside the answer that broke it), an adopted lens-9 alternative becomes the object and
  is re-critiqued by lenses 1–8, and the Thai triggers were moved inside route.py's
  200-char cue window. The boundary was made **reciprocal**: intent-lock → 0.4.2 and
  decision-interview → 0.1.1, each description + body Not-for now carving out
  plan-critique's territory. From the review's sub-threshold tail: ramble-embedded partial
  plans are extracted, not rejected; an unattended missing yardstick ships as an assumed
  reading in the `Decided without you:` ledger; the fork materiality test is explicit; and
  "executing the plan" joined the description's Not-for.

- **2026-07-30** — Filed **Sparse Regularization: from L1 Corners to Dirac Measures** (branch
  `claude/regularization-functional-analysis-grzd41`), a ~33,400-word / 71-section newcomer study
  guide covering all 25 requested topics from lasso-vs-ridge geometry through representer theorems
  for $\mathcal{M}$-norm regularization. **First non-clinical artifact in the vault** — the topic
  is mathematics, so `comprehensive-review` (whole-*disorder* literature reviews) did not own it
  and the work was done bespoke against a written authoring contract; new MOC
  **Sparse Regularization and Functional Analysis**, wired into `index.md`. Merged `master` after
  PR #33 emptied the vault a second time (that empty deleted the Obesity and Cognition MOC and its
  two artifacts and reset `index.md`); resolved the `index.md` conflict by keeping only the new
  MOC, so **the vault currently holds exactly one MOC and one artifact**. Built by a 6-writer /
  6-checker workflow, but **6 of 13 agents died to transient API errors** (one 500, five 529s in
  one overload burst) and a later re-run was killed by an interrupt — so Parts IV and VI were
  verified by hand in the foreground instead. Lesson worth keeping: a `write:` stage that returns
  null makes `pipeline()` **drop the item**, so its downstream `verify:` agent is never created —
  the gap is silent, and resuming the original script would have re-run the writer and overwritten
  the already-verified file. Verification found real defects at a steady rate (10 / 14 / 14 in
  Parts I / II / V; 1 each in IV / VI), including a wrong divided-difference multiple in the
  unequal-spacing operator ($(k-1)!(x_{i+k}-x_i)$, not $k!$), Krein–Milman being credited with
  §VI.4's sparsity theorem, and a smoother-convention slip in the effective-df numbers. Every
  worked number in the artifact is independently reproduced; `validate.py` clean, `ROUTING.md`
  unchanged.

- **2026-07-29** — **Vault emptied into the Learn hub** via `empty-vault` (branch
  `claude/empty-vault-atomize-z0e168`). All four artifacts and the one asset were digested by
  learn-hub's `digest-report` / `ingest-animation` into **51 atomic notes across 5 new Learn
  topics**, verified provenance-scoped in Supabase *before* deletion (move → verify → delete):
  `lithium-serum-level-target` → 9, `tramadol-psychotropic-effect-verdict` → 10,
  `novel-antidepressants-approved-and-pipeline` → 14, `psychosocial-treatment-bipolar-ipsrt` → 14,
  and `assets/differentiation-three-ways.html` → a **`differentiation-three-ways` chapter of 4
  notes hosting the explorable as an `animations` row** (filed as an animation, not an
  infographic — it runs its own JS and needs the `allow-scripts` sandbox; poster baked from its
  reduced-motion frame). The asset was named in the deletion manifest and the user confirmed a
  full empty; git history is its archive. All three MOCs ended empty and were removed;
  `index.md` is back to the empty scaffold with the `.gitkeep` tree intact. `validate.py` clean.
  **The vault is now empty** — the next `save` starts a fresh MOC.

- **2026-07-29** — Filed **Psychosocial Treatment of Bipolar Disorder — IPSRT in Context —
  Comprehensive Review** via comprehensive-review → vault-keeper (same branch); first content
  under a new **Bipolar Disorder MOC** (wired into `index.md`, cross-linked to the lithium
  artifact under Psychopharmacology). Asked as "review of IPSRT for bipolar", but the intent-lock
  picker was **answered** and widened the object to the **whole psychosocial layer** with IPSRT as
  the anchor, depth locked on **theory/mechanism + components & delivery**, clinician self-study
  register. Object is a *treatment class*, so the ten-section arc was adapted class-wise
  (etiology → theory of change; clinical features → what the treatments must target across the
  course; assessment → the measurement apparatus, SRM/actigraphy/FAST/fidelity); all 10 present,
  H3 only inside Treatment. **Spine:** the modality brands are weaker than the field's marketing —
  the 39-trial component NMA (n=3,863) puts adjunctive manualised therapy at **OR 0.56 (0.43–0.74)**
  for recurrence but localises the effect in *ingredients and format*, not protocol identity
  (psychoeducation with guided skills practice in a **family/group** format vs the same
  individually: **OR 0.12, 0.02–0.94**; cognitive restructuring, **routine regulation**, and
  communication training the three carrying components), and STEP-BD (n=293) found **no
  significant difference among IPSRT, FFT, and CBT** while intensity separated arms (recovery
  **64.4% vs 51.5%**, HR 1.47). IPSRT's own pivotal trial (n=175) is read precisely: **no acute
  benefit**, prophylaxis *purchased* by acute-phase assignment (P=.01), rhythm regularity moved
  (P<.001) and mediated at **P=.05** — mechanism supported, not demonstrated. Durability crown goes
  to **group psychoeducation** (5-year: 3.86 vs 8.37 recurrences, **154 vs 586 days ill**); CBT's
  ceiling is the **<12-episode** interaction (overall HR 1.05, ns); bipolar II is the surprise
  moderator (German group RCT n=305: BD-II **61%** relapse, **70%** on the structured protocol, and
  SEKT ≈ FEST overall — the nonspecific-factors challenge). Also carries Judd's **47.3% of weeks
  symptomatic** (depression 31.9% vs mania 8.9%) as the burden the layer exists for, the
  functional-recovery lag, and **implementation as the binding constraint** (the field's own move
  to component-based low-training delivery). Registry: **6 trials**, incl. NCT04815239 (IPSRT vs
  active healthy-lifestyle control in at-risk youth, 2027) and NCT02604277 (four-way psychosocial
  comparison, 2026); no registered trial randomises *components*. **16 PubMed + 6 registry**;
  honest gaps left as `[unverified]` (older adults — no dedicated psychosocial trial found; and
  low-resource/non-Western delivery). `validate.py` clean; ROUTING.md regenerated unchanged.

- **2026-07-29** — Filed **Lithium Serum Level — Target for Efficacy Against Adverse Effects** to
  the vault via pubmed-research-note → vault-keeper (branch
  `claude/lithium-level-efficacy-adverse-xvq3si`); **Psychopharmacology MOC now 3 artifacts**.
  Intent-lock Step 0 ran and the picker was **answered**: locked the *dosing decision* ("which
  level do I aim for in this patient") over the teaching and whole-topic readings, scope = bipolar
  maintenance/mania **+** unipolar augmentation **+** older adults, counterweight = long-term organ
  harm **+** acute toxicity **+** tolerability/adherence. **Verdict:** 0.60–0.80 mmol/L for adult
  maintenance with **0.6 as a floor, not a midpoint** — the level-stratified post hoc of the
  104-week quetiapine-withdrawal trial found lithium <0.6 mEq/L (n=137) indistinguishable from
  placebo (n=404) while 0.6–1.2 (n=201) beat both; 0.8–1.0 reserved for manic-predominant illness
  and acute mania; 0.4–0.6 as a deliberate good-response/poor-tolerance choice, moved in ≤0.2 steps
  (abrupt reduction >0.2 mmol/L is itself a relapse risk — which is also how the 1989 Gelenberg
  RCT, relapse 13% vs 38%, RR 2.6, overstates the low-level penalty); ≥0.5 mEq/L for unipolar
  augmentation (OR 3.31, NNT 3.7); geriatric 0.4–0.6 maintenance but 0.80–0.99 for acute mania per
  GERI-BD (response 79% vs 73% divalproex, only 57% reached target, more tremor). The chapter's
  hardest adjudication is **renal**: the registry signals (CKD3 HR 1.93 with above-median levels;
  Danish HR 3.65 at ≥60 prescriptions) lose to the best-controlled longitudinal test (n=1,120,
  13,963 eGFR values, 12 y) in which **toxicity episodes, age, baseline eGFR and nephrotoxic
  co-prescriptions predicted decline — mean level and duration did not** → chasing a lower level
  for renal protection trades real prophylaxis for an undetectable benefit. Thyroid is the
  level-sensitive harm worth acting on (hypothyroidism OR 5.78 vs placebo; aHR 2.08 at higher
  levels) and the answer is thyroxine, not a lower target. Also carries the **measurement** point
  (eLi 12-hour estimation: 10% vs 25% mean deviation, closer in 97% of 102 off-schedule samples —
  a sampling artefact is as wide as the decision band) and three "don't promise" clauses (in-range
  ≠ toxicity-proof; low level ≠ renoprotective; ~0.5 ≠ anti-suicide — the 519-patient VA trial was
  stopped for futility at mean 0.54/0.46). **Publication-bias sweep is the headline negative:
  no trial anywhere randomises patients to competing target levels**, so the 0.6–0.8 standard (an
  ISBD/IGSLI Delphi consensus built on **zero** studies meeting strict inclusion criteria) will not
  be tested; the live registry is measurement + adjacent (NCT07306039 eLi12 feasibility 2027,
  NCT05409794 LIPS level-vs-suicidal-events 2026, NCT06184581 LiLa-Bipolar 2027, NCT06662526
  trace-dose cognition 2029) plus one flag — NCT05044611 (amiloride for lithium NDI, n=148) reached
  primary completion 2025-03-03 with no results posted. **24 PubMed + 5 registry trials**,
  DOI-only citations; confidence moderate (moderate-low for the geriatric target and every
  level-specific harm threshold). `validate.py` clean; ROUTING.md regenerated unchanged.

- **2026-07-28** — Added **decision-interview 0.1.0** (thirteenth plugin; catalog → 1.15.0,
  branch `claude/interview-plugin-agent-decisions-g70cbb`) — "interview the user to resolve
  all decisions when the agent needs a user decision". Built as the **execution-phase sibling
  of intent-lock**, not an overlap: intent-lock converges on what a request *means* before
  work starts; this fires *mid-task*, once execution has surfaced concrete decisions inside
  the locked goal (which file wins, overwrite-or-merge, which trade-off), and its prime move
  is **batching** — sweep the task end to end first (blockers + silent defaults + lookahead;
  "the second interview is the one you were supposed to prevent"), then one interview the
  user can clear in a single visit instead of scattered one-off questions or silent guesses.
  Borrowed intent-lock's admission threshold (a question only when the competing answers
  produce materially different work; everything else a stated default) with two overrides:
  destructive/irreversible/outward-facing actions **always** ask and are never defaulted,
  and anything the conversation/code/conventions already answer is resolved in place, source
  named. Interview mechanics: dependency order (never a question whose relevance hangs on an
  unanswered one), ≤4 questions per picker round, options as concrete outcomes, recommended
  option first so tapping recommendations clears the interview, typed answers beat the option
  set. Output is one compact **decision ledger** (`Decided: … / Defaults: … — say if wrong`)
  that governs the rest of the session — resolved decisions never re-asked, resolutions
  generalize, later decisions batch again. **Autonomous fallback** (built for unattended
  remote sessions): reversible decisions take the recommended default surfaced in a
  `Decided without you:` ledger; destructive ones halt that thread with a written decision
  request (decision, options, recommendation + reason) while everything unblocked finishes.
  One skill + `/resolve-decisions [task or scope]`; category productivity. Defaults chosen
  without asking (surfaced): plugin name, command name, category, no references/ (the skill
  is self-contained). **Hardened by an ultracode adversarial review** (11-agent workflow:
  4 lenses → per-finding refutation; 7 findings confirmed, all fixed): the description now
  front-loads the mid-task scoping so the boundary survives route.py's 200-char router cue
  (unscoped "ask me everything at once" would have claimed pre-build requests that belong to
  intent-lock); the unprompted trigger includes the single-blocking-decision case the body
  legislated for; the single-decision fast path still states sweep defaults and records the
  answer (skips only the multi-round machinery); blocker-first yields to dependency order
  when the blocker is downstream; and destructive items can't launder through "already
  answered" — only an explicit user choice qualifies, inherited defaults/assumptions re-enter
  the interview. The boundary was also made **reciprocal**: intent-lock 0.4.1 carves out
  mid-task execution forks in its description, routes them to decision-interview at the end
  of its Phase 3, and its picker-caps line now correctly attributes the 3-question round cap
  to the skill, not the tool (the tool's ceiling is four questions; the four-option ceiling
  stands). `validate.py` clean; ROUTING.md regenerated (13 plugins, 27 components).

- **2026-07-28** — Added **ml-concept-lab 0.1.0** (twelfth plugin; catalog → 1.14.0, branch
  `claude/ml-ai-visualization-plugin-9qzzr8`) — "visualization + interactive + animation to
  illustrate a given concept, focused on ML / AI / CS". Built as a **sibling to
  concept-animation, not an overlap**: the boundary is *watch-only linear film* (concept-animation,
  and clinical content stays there) versus *user-driven explorable where the algorithm runs live*
  (this). The domain is what makes the split real — ML/AI/CS concepts are **executable**, so the
  plugin's prime directive is **"the picture is computed, not drawn"**: the fake demo (a
  hand-drawn curve that merely looks like gradient descent, an attention matrix of invented
  numbers) is the failure mode it exists to prevent, and a fake demo is indistinguishable from a
  real one until you poke it. Supporting rules: seeded PRNG with the seed visible (unseeded runs
  are incomparable, which destroys the point of a control); toy models labelled with what they
  preserve and drop; published numbers sourced or absent; **every control names the question it
  asks** and the sliders must reach the broken end ("the lesson lives at the broken end" — the
  pretty-regime clamp is listed as an anti-pattern). Correctness is enforced *in the artifact*
  by a **self-check panel** asserting invariants on the running values. Ships one skill +
  `/visualize [concept]` + two references: a **build contract** (state/step/render engine,
  determinism, canvas-vs-SVG, complexity honesty via live counters, performance, fit-to-viewport,
  accessibility, palette with roles, and a copy-ready Playwright **drive-it** recipe) and a
  **concept-patterns catalog** covering eight families (optimization · NN internals · transformers
  & LLM internals · classical ML · probability & information · algorithms & data structures ·
  complexity & systems · RL), each with state, linked views, controls-as-questions, invariants,
  failure regimes, and the misconception to kill — plus six named anti-patterns. Step 3.5 is
  **drive-and-verify, not screenshot-and-hope** — the domain needs interaction proven, not layout.
  Shipped with a **verified worked example**, `examples/learning-rate-and-conditioning.html`:
  real least-squares descent on 40 seeded points, the loss field evaluated on a grid (not a drawn
  ellipse), heavy-ball updates, and the Hessian's λmax with the stability bound **2/λmax computed
  live** — 1.000 standardized vs **0.0022** on raw x (λmax 2.0 vs 903.9), which is the conditioning
  lesson as a number the page derived. Five presets: converges (step 102) · stalls at the 3000-step
  cap · **diverges at step 38** with lr 1.2 > bound 1.000, halted and explained, `NaN` never
  rendered · ravine (1.09 from optimum at the cap) · **ravine + momentum, same lr → 7.5e-4**.
  Driving it headless caught a **real bug in its own self-check**: the ∇-vs-finite-difference test
  used a *relative* error, which blows up at the optimum where the gradient goes to zero and the
  finite difference is pure floating-point cancellation — fixed to an absolute difference against a
  cancellation-noise floor, and the verify script tightened to read the chips after every preset
  (the gap that let it through). Verified green in both motion modes. Defaults chosen without
  asking (surfaced): plugin name, `/visualize` as the command, `education` category, intent-lock
  gate + vault-keeper filing by house convention. `validate.py` clean. Landed by merging master (which took **code-explainer** in first via PR #26) into the
  branch: the marketplace-entry, CLAUDE.md, and MEMORY conflicts were resolved by **keeping both plugins**, and
  ROUTING.md was regenerated rather than hand-merged — 12 plugins, 25 components, catalog 1.14.0. A boundary
  line against code-explainer was added to the skill on the way (a concrete listing handed over and explained
  line by line is its job; a running model of a concept is this one's). PR #27.

- **2026-07-26** — Filed **Novel Antidepressants — FDA-Approved and in the Pipeline — Comprehensive
  Review** to the vault via the comprehensive-review → vault-keeper flow (branch
  `claude/antidepressant-fda-approval-review-xz226r`). First **psychopharmacology drug-class** review.
  Filed under the **Psychopharmacology MOC** — which this branch and the tramadol branch (PR #24,
  merged first) each created independently the same day; resolved on merge by **extending the one
  MOC** to carry both artifacts rather than keeping two, and its scope line now spans drug-level
  verdicts *and* class-level approval cohorts. Intent-lock Step 0 ran and the picker was **answered** (unlike the
  Deep TMS / dose-occupancy runs): locked **all agents approved since ~2010 regardless of mechanism**
  (not mechanism-novel only), **approved agents deep drug-by-drug + pipeline as landscape**, and a
  **FDA + EMA/global regulatory frame** (Thai availability lens explicitly out — surfaced in the
  preface). Object is an *approval cohort* not a disorder, so the ten-section arc was adapted
  drug-class-wise (definition/nosology of "novel" → burden that created the market → mechanistic
  rationale → what the drugs target → patient selection → comparators → agents by mechanism family →
  populations → durability → pipeline); all 10 present, H3 only inside Treatment. **Spine:** the
  cohort is **15 FDA approvals 2009–April 2025 + 18 phase 3 agents**, and the mechanistically novel
  ones (esketamine, brexanolone, dextromethorphan–bupropion, zuranolone) were **none of them approved
  for MDD as DSM-5 defines it** — TRD, PPD, acute suicidality; the niche came first and the diagnosis
  fractured to fit the pharmacology. Adjudicated the field's real argument as **effect size, not
  significance**, against the **6.5-point MADRS threshold the pivotal esketamine trials were designed
  around**: adjunctive esketamine **−2.94** on independent IPD re-analysis (7 RCTs, n=1505, GRADE
  moderate; sedation RR 3.70, dissociation RR 2.36, AE IRR 3.91, SAE ns) versus the strong
  **monotherapy** result (n=378; −5.1/−6.8, ES 0.48/0.63, remission 22.5% vs 7.6%, approved
  2025-01-21) and the strong **head-to-head** (ESCAPE-TRD remission 27.1% vs 17.6% quetiapine XR,
  55.7% vs 36.3% at wk32 in the US-label subgroup) — with COMP360 psilocybin's two positive phase 3s
  landing at **−3.6 / −3.8** and azetukalner at **−3.04 (p=0.14)**. Neurosteroids split by dosing
  model: Cochrane (6 RCTs, 674 women, **all industry-sponsored, no child outcomes measured**) finds IV
  brexanolone response **RR 1.24 (0.74–2.06)** with dropout **RR 2.77** but oral zuranolone response
  **RR 1.26 (1.03–1.55)** / remission **RR 1.65** at day 45 — and zuranolone's MDD signal
  (**−2.40 HAM-D**) drew an FDA **CRL**, with the EU likewise authorising PPD only (2025-09-17).
  Vortioxetine's procognitive claim flagged as **contested** (2025 MA: DSST gain small and NS; umbrella
  review: "robust" — the disagreement is placebo vs active comparator). Recorded the **kappa-opioid
  graveyard** as the chapter's hardest lesson (aticaprant VENTURA discontinued 2025-03-06; navacaprant
  KOASTAL-1/2/3 all failed → programme ended 2026-06 — despite **87–95% receptor occupancy**), and the
  **blinding** threat (an enhanced-blinding fixed-order psilocybin trial found **no significant
  difference vs placebo**; 40 CT.gov ketamine protocols handle expectancy inconsistently). Also
  corrected the reflexive "rising placebo response" story — 121 studies 2001–2015 show a significant
  **decrease**. Live pipeline captured with readouts (DT120/lysergide phase 3 Emerge **−8.1**, n=149,
  2026-06; NBI-1065845 ×4 to 2029; seltorexant; azetukalner ×2; CYB003 ×2; Usona psilocybin; VA
  psilocybin to 2030) plus **access as the binding constraint** (REMS 2 h observation, $600–1,200/session,
  ~$6,785 first month). **41 PubMed + 24 registry trials**, DOI-only citations, clean prose; the
  15–30-source budget was deliberately exceeded for the locked drug-by-drug breadth, as the Deep TMS
  and ADHD/ASD reviews were. Honest gaps left in place as `[unverified]`: brexanolone and gepirone EU
  status, CYP2D6-metaboliser-stratified efficacy for dextromethorphan–bupropion, zuranolone
  breastfeeding balance. `validate.py` clean; ROUTING.md regenerated.

- **2026-07-26** — First artifact filed into the shared vault (it had been empty since the last
  `/empty-vault` drain): **pubmed-research-note** run on *tramadol as a psychotropic in
  psychiatric patients*, intent-lock gating the frame to a **contested-claim** ruling (the
  co-prescribing-safety and tramadol-use-disorder readings were offered and killed at the gate).
  Verdict: unsettled, leaning no independent mood effect — the only adequately powered human test
  (NCT03309163, n=1230) missed its primary endpoint and survives as a high-risk subgroup.
  Created `vault/MOCs/Psychopharmacology MOC.md` + `vault/artifacts/tramadol-psychotropic-effect-verdict.md`,
  wired into `index.md`. Also corrected two stale generated/state records found on the way:
  `ROUTING.md` and the MEMORY versions table both still said concept-animation 0.1.0 (actual: 0.1.1,
  manifest/catalog parity was already fine).

- **2026-07-19** — Added **concept-animation 0.1.0** (tenth plugin; catalog → 1.12.0, branch
  `claude/animation-plugin-concept-2s2vlc`) — creates an animation that illustrates a given
  concept, built exactly as the owner asked: **intent-lock first, then plugin-creator**. The
  interview locked three forks on their recommended readings via one picker round: (1)
  medium = one **self-contained HTML file** (inline CSS/SVG/JS, no external anything, opens
  offline) — the animated sibling of clinical-infographic; (2) scope = **any concept**, with
  the clinical fidelity contract firing only when content is clinical (drugs/doses/thresholds
  come from a sourced report — session / vault / generated first via comprehensive-review or
  pubmed-research-note — never invented); (3) wiring = **full pipeline citizen** (intent-lock
  as the plugin's own mandatory Step 0 gate, vault filing as an asset via vault-keeper by
  default). Prime directive: **motion must explain, never decorate** — every animated property
  makes a nameable claim (a semantic motion vocabulary: sequence = causality, path = flow,
  morph = state change…), the final frame is a complete labelled summary, and a
  `prefers-reduced-motion` stepped-storyboard fallback is mandatory. Ships one skill
  (storyboard-first procedure: gate → source → storyboard → build → render-&-verify scene by
  scene → vault) + `/animate [concept-or-source]` + a motion-grammar reference (scene
  architecture 3–8 scenes, technical contract, accessibility, on-screen fidelity rules).
  New **education** category. Defaults chosen without asking (surfaced): name, command name,
  category. `validate.py` clean; ROUTING.md regenerated (10 plugins, 21 components).

- **2026-07-17** — **Emptied the vault into the Learn hub** (`empty-vault`, whole-vault scope, branch
  `claude/empty-vaults-plugin-z8blf7`). The entire **Neuromodulation** set — the Deep TMS comprehensive
  review, the dTMS-vs-standard-rTMS decision, and the TMS-in-ADHD/autism decision, plus the Deep TMS
  protocol-reference infographic — moved into `learn-hub` and **deleted from this vault**
  (move → verify → delete, explicit-confirmed). It landed as **3 Learn topics / 27 atomic notes**
  (13 + 6 + 8, every provenance handshake satisfied) + **1 infographic**
  (`deep-tms-protocol-reference-infographic`, `infographics` table). The first two reports and the
  infographic were digested/ingested earlier on this same branch (commits `a4e862c`, `51d42d7`); this
  run digested the **third** report (`tms-adhd-autism-evidence` → 8 notes, per-note `md5(body_md)`
  verified **byte-exact** vs source, provenance count 8/8) and completed the drain. All content verified
  in Supabase `juvoohejxuuvwolmgoep`; learn-hub committed + pushed. The vault is back to the empty
  scaffold (`index.md` + `.gitkeep`s); everything git-recoverable. Toolchain note: learn-hub still has no
  `.env.local`/service-role key, so the third topic's sync went through the Supabase MCP `execute_sql`
  — scoped per-topic SQL generated via the sync's own `vault-sql` helpers (~24 KB, under the ~200 KB MCP
  ceiling) rather than the full 204-topic vault; the deployed-app revalidate was skipped (no
  `APP_URL`/`REVALIDATE_SECRET` locally) so content surfaces within the 1 h safety revalidate.

- **2026-07-17** — **TMS in ADHD & autism evidence report** (branch `claude/tms-adhd-autism-evidence-gwt4tz`) —
  ran **pubmed-research-note** on the bare topic "TMS in ADHD and autism evidence" in an autonomous session (no
  interactive intent-lock available → built the decision brief self-serve, declared in the preface, as the Deep TMS
  decision did). **Decision** (`vault/artifacts/tms-adhd-autism-evidence.md`): *do not offer rTMS for the core symptoms
  of ADHD or autism outside a trial — both investigational, no regulator clearance.* Adjudicated the split ADHD
  literature — headline effect sizes (inattention Hedges g up to −1.44) come from ~7 tiny, heterogeneous, mostly
  unblinded trials and the pooled evidence is officially "inconclusive"; the careful syntheses (37-RCT network
  meta-analysis, 2022 umbrella review, multiple null MAs) show rTMS doesn't beat sham and it's no stimulant substitute.
  Autism: only a small, bias-prone LF-rTMS/DLPFC signal on *repetitive behaviour* in intellectually-capable youth; the
  RCT-only network meta-analysis (16 RCTs, N=709) shows nothing on the social-communication core; flagged the common
  conflation with TMS-for-comorbid-depression (a separate, cleared indication). Publication-bias sweep found the
  industry deep-TMS programmes in both disorders terminated/unpublished; large multi-centre RCTs read out 2026–2029
  (autism pBFS-iTBS NCT06255535 n=215 ~2026 the load-bearing one). PubMed 16 · trials 12; confidence moderate. Wired
  into the **Neuromodulation MOC** (## Artifacts + frontmatter links). `validate.py` clean. Distinct from the
  2026-07-14 *whole-disorder* ADHD/autism comprehensive reviews (since emptied to the Learn hub) — this is a
  modality-specific decision report.

- **2026-07-16** — **Deep TMS follow-ups on the same branch** — rendered a **clinical-infographic** and spun off a
  **pubmed-research-note** decision, both from the just-filed comprehensive review (user asked for intent-lock first;
  the picker was interrupted again → proceeded on surfaced defaults, both easily re-cut). **Infographic**
  (`vault/assets/deep-tms-protocol-reference-infographic.html` + render-verified `.preview.png`, 2400×2940) — a
  protocol & efficacy reference card: signature mechanism strip (H-coil ~4–5 cm field + the "not proven > focal rTMS"
  caveat), three colour-coded protocol columns (MDD/H1 · OCD/H7 · smoking/H4) with parameter stat tiles + pivotal
  efficacy, an evidence-strength ladder (OCD→PTSD), and the mandatory critical-safety banner; rendered via headless
  Chromium and eyeballed before filing; every fact traces to the review (fidelity contract held). **Decision**
  (`vault/artifacts/deep-tms-vs-standard-rtms-depression.md`) — verdict-first: **for TRD, don't choose Deep TMS for
  its depth** — the one adequately-sized *industry-independent* head-to-head (Filipčić, n=228) found NO remission
  superiority over figure-8 (OR 1.74, ns), pro-deep signal only in secondary outcomes; newest NMA (141 trials, 10,587)
  ranks iTBS top and doesn't place deep above sham on response; deep costs more, HTA favours HF-rTMS/iTBS → choose by
  access/throughput/cost, not depth; confidence moderate (definitive double-blind head-to-head NCT06813313 reads out
  ~2027). Resolved the parent review's earlier "unpublished n=228 mood-disorders" registry flag — it is the
  *published* Filipčić head-to-head (NCT02917499). Both wired into the **Neuromodulation MOC** (## Artifacts + a new
  ## Assets section) and cross-linked from the review; the decision's fresh dTMS-vs-rTMS evidence was harvested via a
  background subagent (PubMed 12 · trials 4). `validate.py` clean.

- **2026-07-16** — Filed **Deep Transcranial Magnetic Stimulation (Deep TMS) — Comprehensive Review** to the vault
  via the comprehensive-review → vault-keeper flow (branch `claude/deep-tms-protocol-review-z5ika8`). First
  **neuromodulation** topic and first vault content since the 2026-07-15 empty-vault drain; new **Neuromodulation
  MOC** (umbrella for brain-stimulation reviews — room for rTMS/ECT/tDCS/DBS/VNS) wired into `index.md`. Intent-lock
  Step 0 ran but the picker was interrupted (permission stream closed) → proceeded on locked defaults, surfaced in
  the preface: whole-modality review, protocols+efficacy emphasis, all indications, clinician self-study. Object is a
  treatment *technology* not a disorder, so the ten-section disorder arc was **adapted to a device/modality arc**
  (device class → reach → mechanism → course → selection → comparators → protocols&efficacy-by-indication → special
  pops → durability → controversies); all 10 sections present, H3 used only inside Treatment (by indication). Spine
  adjudicates the central tension: dTMS is **efficacious but not shown superior to standard figure-8 rTMS** — the H1
  field reaches ~4–5 cm vs ~1.5 cm for figure-8 but the 81-study network meta-analysis found **deep rTMS not > sham**
  while HF-rTMS was (OR 3.07), and "deep" likely means broader cortical/network engagement, not direct deep-structure
  stimulation (biophysics consensus: TMS excites axon terminals at the gyral crown, superficial field, trans-synaptic
  spread). Indication signals ranked honestly: **OCD strongest** (pivotal n=99, response 38.1 vs 11.1%),
  **substance-use largest effect** (umbrella SMD 1.16; smoking pivotal n=262, quit 19.4 vs 8.7%, first-ever FDA
  smoking-cessation device, 2020), **MDD moderate** (pivotal n=212, remission 32.6 vs 14.6%; a GRADE appraisal
  dissents "insufficient"), **anxious depression** a 2021 label expansion with no dedicated trial, and **PTSD a
  NEGATIVE pivotal** (n=125, sham numerically better, p=0.027; a second n=203 trial terminated). Durability rests on
  maintenance (stable vs rise at 6/12 mo). Registry: addiction-heavy pipeline (AUD registration n=186 → 2027, meth,
  cocaine+CM) + a single-sponsor reporting-transparency flag (large completed manufacturer trials with no CT.gov
  results posted; several completed/unknown-status trials unpublished). Built with two parallel harvest subagents
  (PubMed digest + CT.gov sweep), adjudicated and written in one pass. **42 PubMed + 17 registry trials**, all 10 arc
  sections, DOI-only citations, clean prose. `validate.py` clean.

- **2026-07-15** — **Emptied the vault into the Learn hub** (`empty-vault`, whole-vault scope, branch
  `claude/empty-vault-learn-hub-92vttb`). The entire **Psychopharmacology Reference** set —
  the dose–occupancy report + the receptor-fingerprint atlas + **both infographics** — moved into
  `learn-hub` and **deleted from this vault** (move → verify → delete, explicit-confirmed). It landed as
  **one combined `psychopharmacology-reference` topic**: 13 atomic notes digested from the two reports
  (provenance 7 dose-occupancy + 6 fingerprint, both empty-vault handshakes satisfied), cross-linked,
  each adversarially fidelity-checked against its source. **New in learn-hub for this:** an
  `infographic` content type (migration 0012 `infographics` table, sync-owned, RLS read-for-auth,
  service-role writes) — the two HTML infographics are stored **byte-exact** (md5-verified vs source)
  and render in a deny-all sandboxed iframe at `/infographic/[id]`; the topic page lists them. All 15
  content rows + 2 infographics verified in Supabase `juvoohejxuuvwolmgoep`; learn-hub committed + pushed.
  The vault is back to the empty scaffold (`index.md` + `.gitkeep`s); everything git-recoverable.

- **2026-07-15** — Added **gridgeist 0.1.0** (ninth plugin; catalog → 1.11.0), the first
  non-clinical plugin in the marketplace — a frontend/web-design skill (strong grid, precise
  typography, product-specific visual systems) vendored from upstream `ohmiler` under MIT, with
  the LICENSE kept at `plugins/gridgeist/LICENSE`. One skill (`gridgeist`), no commands; body
  plus two references (`design-language.md`, `review-checklist.md`). Landed on `master` after a
  rebase over 29 stale commits — the marketplace-entry conflict against firecrawl was resolved
  by keeping both, and ROUTING.md was regenerated rather than hand-merged (9 plugins, 19
  components).

- **2026-07-15** — Added the **full receptor-fingerprint companion** to the dose–occupancy reference (same branch),
  on the user's "add the full receptor fingerprint version." Filed **Antipsychotic & Antidepressant
  Receptor-Binding Fingerprints — Affinity Atlas** (`vault/artifacts/psychotropic-receptor-binding-fingerprints.md`)
  + a **heatmap infographic** (`vault/assets/psychotropic-receptor-binding-fingerprints-infographic.html` + preview),
  both under the same **Psychopharmacology Reference MOC**, cross-linked bidirectionally with the occupancy report
  (occupancy = in-vivo primary target; fingerprint = in-vitro affinity across the whole panel → side-effect profile).
  Covers **51 drugs** × the full panel (antipsychotics D1/D2/D3/5-HT1A/5-HT2A/5-HT2C/5-HT7/H1/M1/α1/α2; antidepressants
  SERT/NET/DAT/5-HT1A/5-HT2A/5-HT2C/5-HT3/H1/M1/α1/σ1/MAO), Ki binned +++/++/+/±/–. **Built with the Workflow tool
  (ultracode)**: a 21-agent pipeline — per-class assemble → 2 independent adversarial verify lenses
  (pharmacology-correctness + Ki-fabrication/traceability) → reconcile → synthesize (legend + 9 cross-consistency
  checks + safety + caveats); ~711k subagent tokens, 0 errors. The verification demonstrably worked: it nulled
  spuriously-precise/single-source Ki (kept the bin), corrected haloperidol H1 → weak, fixed the milnacipran-vs-eutomer
  SERT ordering, and downgraded risperidone/paliperidone 5-HT1A to distinguish them from true low-nM 5-HT1A partial
  agonists. Both deliverables **generated from the verified JSON by a script** (no hand transcription); heatmap
  render-verified. Grounded in the classic binding compilations — **Kroeze 2003, Richelson & Souder 2000, Owens 1997,
  Tatsumi 1997/1999, Siafis 2018, Nasrallah 2007** + NIMH PDSP + manufacturer/FDA data for newer agents (flagged
  approximate). Governing caveat carried on both: affinity ≠ occupancy ≠ functional direction (D2 +++ = prolactin-raising
  for risperidone but prolactin-sparing partial agonism for aripiprazole). `validate.py` clean. No plugin version bump.
- **2026-07-15** — Filed **Antipsychotics & Antidepressants — Dose Range and Receptor Occupancy Reference**
  to the vault and rendered it into a **clinical-infographic** asset (branch
  `claude/antipsychotic-antidepressant-dosing-6f25y9`). First **cross-drug pharmacology reference sheet**
  (not a decision report or disorder review) → new **Psychopharmacology Reference MOC**, the first vault
  content since the 2026-07-13 empty-vault drain. Terse owner request ("all antipsychotic & antidepressant
  dose range and receptor occupancy"); the intent-lock picker was interrupted (permission stream closed in
  the remote session) so proceeded on the highest-value defaults matching what "receptor occupancy" means in
  psychopharmacology: **report → infographic**, **occupancy-anchor depth** (primary-target occupancy across
  the dose range: striatal D2 for antipsychotics, SERT for antidepressants, + tolerability-driving secondary
  receptors), **full marketed spectrum**. The spine is the two PET occupancy frameworks: the **65–80% striatal
  D2 window** (Kapur 2000 thresholds — response >65% / prolactin >72% / EPS >78%; Seeman 2002 fast-off theory)
  with its three exceptions (**partial agonists** aripiprazole/brexpiprazole/cariprazine occupy >90% without
  EPS — Yokoi/Gründer 2002; **fast-off** clozapine/quetiapine low/transient D2; **low/non-D2** lumateperone,
  pimavanserin), and the **~80% SERT threshold at the minimum antidepressant dose** with a hyperbolic
  dose–occupancy plateau (Meyer 2004 five SSRIs; Sørensen 2021 systematic review; Hart 2024 SNRI-NET /
  bupropion-DAT / MAOI). Drug-specific occupancy directly cited where measured (haloperidol, aripiprazole,
  lurasidone Wong 2013, cariprazine Seneca 2011, escitalopram Lundberg 2007 / Kim 2017, vortioxetine
  Stenkrona 2013, bupropion DAT ~26% Learned-Coughlin 2003); "~" values flagged as representative of the PET
  review literature. Mandatory safety banner carries 6 avoid-groups (MAOI+serotonergic → serotonin syndrome;
  don't chase D2 >80%; QT dose caps incl. citalopram 40 mg; clozapine hazards; TCA overdose lethality; broad
  serotonin-syndrome). **14 PubMed PET / systematic-review sources**, all with DOIs. Deliverables:
  `vault/artifacts/psychotropic-dose-receptor-occupancy.md`,
  `vault/assets/psychotropic-dose-receptor-occupancy-infographic.html` (+ `.preview.png`, render-verified),
  new MOC wired into `index.md`. `validate.py` clean. No plugin version bump (vault content only).
- **2026-07-14** — Filed **Matrix Intensive Outpatient Treatment — Comprehensive Review** to the vault via the
  comprehensive-review → vault-keeper flow (branch `claude/matrix-iop-review-w6v68x`). A **comprehensive
  review** filed under the **Addiction Psychiatry MOC** (now **18 artifacts** — 16 decision reports + 2
  comprehensive reviews; the Twelve-Step review was filed concurrently on another branch and merged in) — the
  whole-topic academic companion to decision report #8 (the Matrix evidence-base "honest ceiling"), not a
  program question.
  Intent-lock gate ran first (active prior #1 fired on "review"): 3-question picker locked **comparative scope**
  (Matrix as anchor within the IOP/psychosocial landscape, a "where Matrix sits" map — not a Matrix-only
  monograph), **components & fidelity emphasis**, and **clinician self-study** register. Because the object is a
  treatment *model* not a disorder, the canonical disorder-arc was **adapted to a treatment-model arc** (origins →
  reach → theory-of-change → components → assessment/fidelity → comparators → efficacy → populations → durability →
  future); H3 used in the components + efficacy cores by design (surfaced in the preface). The spine adjudicates the
  central misreading of the model: Matrix is a **manualised container** of individually-evidence-based components
  (CBT + MI + CM + 12-step + family), whose active ingredient is **retention + in-treatment abstinence**, and which
  is **not shown superior** to its own best components. Load-bearing evidence: MTP RCT (n=978, 8 sites — in-treatment
  superiority over TAU that did NOT persist at discharge/6 mo); IOP-as-level-of-care ≈ inpatient (McCarty, evidence
  graded high); **CM+CRA the only NMA winner** (De Crescenzo 50 RCTs, OR 2.84 / 7.60 / 3.08); **2024 Cochrane** (64
  RCTs, 8241) — psychosocial cuts dropout RR 0.82, continuous abstinence RR 1.89, but ≈ TAU on abstinence; Khalili
  72-RCT NMA (no moderate/high-certainty benefit, Matrix appears as a combination partner); residential 1-yr
  abstinence 23% with weeks-in-tx/rapport/individual-counselling as predictors; US facilities pair CM+Matrix only
  25% of the time; Thai **FAST > Matrix** RCT as the fidelity-vs-adaptation tension. Future = augment/re-deliver the
  core (digital/peer CM, tDCS+Matrix RCT n=60, **Vietnam Matrix+CM at MMT clinics** NCT07121296, non-abstinence
  outcomes). **26 PubMed + 8 CT.gov trials**, all 10 arc sections present, cross-linked to the Matrix evidence-base,
  CM, and short-stay-vs-outpatient artifacts. `validate.py` clean.
- **2026-07-14** — Filed **Twelve-Step Treatment for Addiction — Comprehensive Review** to the vault via the
  comprehensive-review → vault-keeper flow (branch `claude/12-step-treatment-review-2wnm8o`); **Addiction
  Psychiatry MOC now 18 artifacts** — one of two comprehensive reviews filed the same day (with the Matrix IOP
  review, merged concurrently); the other 16 are decision reports. Intent-lock Step 0 ran as a silent cold read (unattended session; ledger prior #1 checked — the
  full-arc frame is fixed by the skill itself): locked a **whole-modality review** (AA/NA fellowships +
  manualized TSF, all SUDs, alcohol evidence dominant), clinician self-study register, ten-section arc adapted
  treatment-modality-wise, assumptions surfaced in the preface. The chapter's spine: **the manual moved
  12-step from faith to evidence** — the 2006→2020 Cochrane reversal (8 trials "no unequivocal evidence" →
  27 studies/10,565: manualized TSF **beats CBT for continuous abstinence at 12 mo, RR 1.21 high-certainty**,
  holding at 24/36 mo), with self-selection answered by the instrumental-variables re-analysis (attendance
  *causes* abstinence, B=0.38/0.42). Mechanisms are **social-network change + abstinence self-efficacy**
  (43–67% mediated), spiritual pathway only in the high-severity minority; gendered (women: negative-affect
  self-efficacy). Clinical job = **intensive referral, not a meeting list** (Timko: 1-y abstinence 51% vs 41%;
  involvement > attendance — record sponsors/service, not counts); durability is the comparative advantage
  (≥27 wks first-year AA → better **16-year** outcomes) vs the CBT/Matrix decay curves; cheapest continuing
  care in the literature (2-y 49.5% vs 37.0% abstinence, ~$2,440/patient saved). Honest ceilings: drug-
  population evidence one tier weaker (STAGE-12 mixed; NA+buprenorphine observational only), coerced bare
  attendance worse than alternatives (grade belongs to voluntary facilitated engagement — links the
  quasi-coerced report), adolescent iTSF engagement-positive not abstinence-superior, dual-dx TSF raises
  participation not outcomes. Registry quiet: 3 active trials only (TSF as comparator/platform — NCT05363371
  2027, NCT04793685 2026) + one n=3,483 implementation RCT completed 2015 with **no results posted**
  (publication-bias flag) → frontier is implementation; **Thai adaptation flagged as a publishable local
  gap**. 25 PubMed + 3 CT.gov; all 10 arc sections present. `validate.py` clean.
- **2026-07-14** — **Completed the addiction-service accreditation research program** — filed the final Tier 3
  reports (#12–#16), bringing the **Addiction Psychiatry MOC to 16 artifacts** (all 16 decision-locked
  questions → 16 reports), via pubmed-research-note → vault-keeper. This batch: **#12 harm reduction for
  stimulants** (beyond NSP: safer-smoking supplies, drug checking for fentanyl-adulterated supply,
  integrated sexual-health/HIV/PrEP, naloxone; no proven stimulant substitution; evidence mostly
  observational — implement with measurement); **#13 CBTx + QoL instrument** (CBTx = delivery framework,
  claim components' evidence + measure own; task-shifted community tx works in Thai low-resource — CETA;
  **QoL = WHOQOL-BREF**, Thai/SUD-validated, paired with a substance-specific outcome); **#14 quasi-coerced
  treatment** (detention compulsory tx = no benefit + harm — Werb; **legal leverage** retains/completes ≥
  self-referral — Copeland; same evidence-based tx both streams + front-load engagement); **#15 emerging
  local substances** (one combined artifact, 3 parts — **ketamine**: screen chronic users for uropathy,
  abstinence + joint urology–addiction; **kratom/cannabis**: risk = adulterated kratom cocktails + cannabis
  perception–evidence gap/psychosis, Assanangkornchai Thai post-legalization data, not traditional use;
  **adolescent vaping**: text-message cessation works — Graham JAMA RR 1.35 — + school prevention, NOT adult
  pharmacotherapy); **#16 KPI panel** (no single adopted standard set → compact 4-domain panel: retention at
  ≥3/6 mo fixed-definition · use/remission · functioning/QoL=WHOQOL-BREF · safety/harm; mix process+outcome,
  hold definitions constant, keep small — answers the surveyor recommendation at the root). **Program summary:**
  16 reports, Tier 1 (#1–5 protocols) → Tier 2 (#6–7 R2R candidates) → Tier 3 (#8–16 service/context), all
  under one new **Addiction Psychiatry MOC** (first content since the empty-vault drain); recurring threads —
  CM is the strongest stimulant intervention and the backbone; retention/continuing-care is the durable active
  ingredient; honest ceilings stated (Matrix in-treatment-only, coerced-detention harm, generic-QoL modest
  responsiveness); several **Thai-language validation / local-audit** publication hooks flagged. `validate.py`
  clean throughout; seven commits on branch `claude/addiction-protocols-research-sng1gs`.
- **2026-07-14** — Filed the **two service-model reports (#8, #9)** of the addiction-service accreditation
  research program (same branch); **Addiction Psychiatry MOC now 11 artifacts**. **#8 Matrix Model evidence
  base — the honest ceiling:** the Rawson MTP RCT (n=978) shows Matrix > TAU on **in-treatment** outcomes
  (retention, sessions, MA-free urines, in-treatment abstinence) but the superiority **did NOT persist** at
  discharge/6 mo (both arms converged); Matrix is a well-manualised packaging of generically-effective
  components, **not shown superior to CBT/MI/CRA** (only CM+CRA reliably beats TAU — De Crescenzo; CBT core
  decays by 8+ mo — Boness); in-treatment abstinence is the mechanism (Rawson 2012, strongest predictor of
  follow-up); a Thai DDTC study found a local model (**FAST) outperformed Matrix** → local adaptation isn't
  outcome-harming but moves you off the tested manual, so grade **"Matrix-informed" on your own outcomes**, not
  a borrowed III-4; highest-yield upgrade = add CM (#6) + continuing care (#9). 7 PubMed. **#9 Short-stay
  residential vs outpatient — the aftercare reframe:** **no**, brief inpatient doesn't reliably beat intensive
  outpatient for most (McKay/ASAM RCT: even inpatient-matched patients no better; residential completion low —
  Keen); the **durable active ingredient is continuing care**, but only when **longer + actively delivered**,
  higher-risk benefit most (McKay 2021/2009 reviews; Cacciola/McKay FCC: participation→outcomes). **Reframe: the
  14-day ward = stabilisation/engagement; the 10-visit follow-up IS the treatment** — protect its dose, make it
  active (assertive contact, risk-targeted, + CM), keep residential for the unstable/unsafe-environment/OP-failure
  patients. Contrary local point flagged (Perngparn FAST>Matrix, confounded). 7 PubMed. Both feed the service
  model's defensibility and route follow-through to #6/#7. Tiers 1–2 done; Tier 3 remainder = #12 (harm reduction),
  #13 (CBTx/QoL), #14 (quasi-coerced), #15 (emerging locals), #16 (KPIs). `validate.py` clean.
- **2026-07-14** — Filed the **two clinical pathways (#10, #11)** — the "pathways you'll author" — opening Tier 3
  of the addiction-service accreditation research program (same branch); **Addiction Psychiatry MOC now 9
  artifacts**. **#10 Suicide risk in stimulant users — the 8Q-positive pathway:** the screen isn't the
  intervention — stratify (8Q tier + acute modifiers) → **immediate safety** (means restriction/observation;
  don't discharge mid-crash/intoxication) → brief structured intervention (**safety planning ALONE is null** —
  Albaum adolescent meta; works only bundled) → **sustained follow-up contact** (the load-bearing part —
  brief-contact/caring-contacts, VigilanS/ALGOS crisis-card + phone-recontact + postcards) → addiction linkage.
  Justified by post-crash epidemiology (injection-MA suicide-attempt aHR 1.80 Marshall; MA→SI OR ~2.6; MA→greater
  injury severity). 8 PubMed. **#11 Violence risk in SUD, the SMI-V layer:** match tool to job — **V-RISK-10** for
  the brief acute SMI-V admission screen, **HCR-20** reserved for complex/forensic; all structured tools are
  **rule-out not rule-in** (Fazel/Singh meta 73 samples: violence NPV ~91% / PPV ~41% → not sole basis for
  detention); the **OAS MEASURES an aggressive event after it happens, it does not predict** (Eikelboom 2025 — the
  key correction for มาตรการที่ 3); the modifiable drivers are **recent substance/alcohol misuse, non-adherence,
  impulsivity, hostility** (Witt 110-study meta) + paranoid ideation (Coid AOR 2.26) — i.e. the "substance behind
  it" is the actionable core. 8 PubMed. Both flag a **Thai-language validation** (8Q pathway audit; V-RISK-10/OAS
  local validation) as the publishable next step. Tiers 1–2 done; Tier 3 remainder = #8 (Matrix), #9 (short-stay
  vs outpatient), #12 (harm reduction), #13 (CBTx/QoL), #14 (quasi-coerced), #15 (emerging locals), #16 (KPIs).
  `validate.py` clean.
- **2026-07-14** — Filed the **Tier 2 R2R/publication candidates** (#6, #7) of the addiction-service
  accreditation research program (same branch), taking the **Addiction Psychiatry MOC to 7 artifacts** via
  pubmed-research-note → vault-keeper. **#6 Contingency management for stimulant UD — build-and-design:**
  verdict *build it* — CM is the **only** treatment reliably tied to stimulant abstinence (Bentzley meta 157
  studies: OR 2.13; Bolívar d≈0.70; De Crescenzo NMA: CM+CRA the only psychosocial intervention beating TAU,
  OR 2.84 end / 7.60 at 12 wk / 3.08 follow-up; Cochrane RR 1.89); design spec from the dismantling
  literature — objective single target (abstinence r=0.32 > attendance r=0.15, Lussier), **adequate magnitude**
  + immediacy (both dose-response moderators), **escalation with reset**, 2–3×/wk, **≥12 wk** (Ginley: longer
  active tx the durability moderator), **prize-based fishbowl** for low cost (Petry/Walker, counsellor-
  delivered), plan for **decay**; ethics guardrail (gambling-history → fixed vouchers). 9 PubMed. **#7 Retention
  interventions — what works + how to defend 30.9→79.8%:** honest finding that the stand-alone retention-
  intervention base is **thin/mixed**; best levers = **attendance-CM** (dropout RR 0.82; CM+CRA OR 3.63),
  **case management/assertive outreach** (Miler review-of-reviews), **structural supports** (phones/flexible
  scheduling — Stewart); **MI NOT reliable for retention** (Smedslund Cochrane: no better than TAU) and generic
  added counselling didn't help (Wyse); **no single retention definition** (fixed-timepoint 3/6/12-mo [OAT
  standard, Degenhardt] vs 45-day-gap [Mintz] vs planned-discharge completion [Daly 58.1%]) — recommend one,
  held constant; the **30.9→79.8% jump** is real but pre/post ⇒ **association not causation** — name RTM,
  **definition drift**, case-mix, secular trend; strengthen with constant definition + case-mix adjustment +
  **ITS/comparison arm** to make it publishable. 11 PubMed. Both are prime R2R candidates and interlock with #5→#6.
  Tiers 1–2 (#1–#7) complete; Tier 3 (#8–#16: Matrix, short-stay, suicide/violence pathways, harm reduction,
  emerging local substances, KPIs) remains. `validate.py` clean.
- **2026-07-14** — Closed **Tier 1** of the addiction-service accreditation research program (same branch),
  filing reports **#3** and **#5** to the **Addiction Psychiatry MOC** (now 5 artifacts) via pubmed-research-note
  → vault-keeper. **#3 AUD relapse-prevention pharmacotherapy (limited adherence support):** naltrexone first
  (once-daily/XR fits low supervision; JAMA 2023 meta 118 trials — NNT to prevent return to any drinking:
  **acamprosate 11, naltrexone 18**; naltrexone NNT 11 for heavy drinking), acamprosate co-first-line (abstinent/
  **hepatic** — renally cleared), **disulfiram ONLY supervised** (Skinner meta: effect appears only in open-label
  trials g 0.70, vanishes when blinded — the anti-goal is the unsupervised default), second-line topiramate/
  gabapentin/**baclofen** (niche = advanced liver disease); Bahji NMA (156 trials) for the comparative RRs. 7
  PubMed + 4 CT.gov (mature field — only mechanistic/formulation trials ongoing). **#5 Methamphetamine use
  disorder pharmacotherapy (usable-now vs wait):** **nothing approved**; **ADAPT-2** combo (XR-naltrexone + ER
  bupropion) the best off-label try-now (Trivedi NEJM n=403, response 13.6% vs 2.5%, **effect 11.1 pp**, NNT ~9,
  reduced-use not abstinence), **mirtazapine** reasonable adjunct (Colfax RR 0.57 / Coffin RR 0.67–0.73; meta RR
  0.81 small — best where insomnia/depression/high-risk behaviour coexist), bupropion marginal (RR 0.90), agonists
  (dexamfetamine/methylphenidate) most-consistent signal but **watch** (regulatory/diversion); **CM is the
  backbone** (Cochrane RR 1.89 continuous abstinence) → hands to report #6. Live frontier = **GLP-1 agonists**
  (semaglutide Phase 2, 2027–2030) + **ketamine** (NIDA CTN-0132, 2026) + extended ADAPT-2 delivery. 8 PubMed + 5
  CT.gov. Tier 1 (#1–#5) complete; Tier 2 (#6 CM, #7 retention — the R2R/publication candidates) and Tier 3 next.
  `validate.py` clean.
- **2026-07-14** — Completed the **pre-meeting trio** of the addiction-service accreditation research program
  (same branch), filing reports **#2** and **#4** to the **Addiction Psychiatry MOC** (now 3 artifacts) via
  the pubmed-research-note → vault-keeper flow. **#2 Methamphetamine-associated psychosis — consult protocol:**
  olanzapine/quetiapine first-line (Chiang Mai NMA, 6 RCTs/395; aripiprazole significantly inferior; Thanyarak
  quetiapine≈haloperidol RCT n=80), lower doses/brisk response, **time-limited not indefinite**; transition to
  schizophrenia **≈22%** (Murrie meta 50 studies/40,783), most within 2–5 y (Alderson), so surveillance is the
  core, not the drug; **LAI reserved on borrowed schizophrenia evidence — no MAP-specific LAI trial exists** and
  none ongoing (honest gap); antipsychotics treat psychosis not use (Kishi null), and the ~76% violence rate ties
  it to the SMI-V layer (report #11). 14 PubMed + 3 CT.gov. **#4 Smoking cessation for a counselling-only public
  clinic:** adding pharmacotherapy ≈**doubles** abstinence (~11%→~20%+); **cytisine first-line for a public system**
  (≈varenicline efficacy, cheaper, fewer AEs — RAUORA Māori RCT 12.1% vs 7.9%; Ofori meta RR 1.13 NS vs varenicline),
  varenicline + combination NRT co-first-line, bupropion reserved; **EAGLES (n=8,144) cleared the neuropsychiatric
  fear** → comorbidity is not a barrier (directly relevant to a psych clinic). Anchored on the Cochrane component
  NMA (319 RCTs/157,179). 8 PubMed; field mature so no CT.gov sweep load-bearing (stated). Sequence 1→2→4 as
  advised; #3, #5, and Tiers 2–3 remain. `validate.py` clean.
- **2026-07-14** — Filed **Alcohol Withdrawal on a District-Hospital Ward — Protocol Choice and Thiamine
  Dosing** to the vault via the pubmed-research-note → vault-keeper flow (branch
  `claude/addiction-protocols-research-sng1gs`). First report of the **addiction-service accreditation
  research program** (a 16-item decision-locked plan; this is Tier-1 #1, "the single most defensible gap").
  Decision was handed over pre-locked, so intent-lock was bypassed (valid opt-out) and the brief named at
  the top. Verdict adjudicates a real trap: symptom-triggered CIWA-Ar dosing is the specialist-unit
  "textbook best" (Holleck meta: duration −60.4 h, BZD −10.5 mg lorazepam-eq) but the same meta rates its
  **general-hospital applicability low** — it presupposes reliable hourly CIWA-Ar scoring a district ward
  lacks. So the recommendation is a **risk-stratified, benzodiazepine-anchored** protocol: PAWSS ≥4 gate
  (validation n=403: sens 93.1%, spec 99.5%; JAMA RCE LR+ 174) → front-loaded long-acting diazepam
  (pharmacokinetic self-taper, monitoring only during the loading window) → **phenobarbital as reserve, not
  first-line** (retrospective series positive but the two ED meta-analyses null: ICU RR 0.92; intubation RR
  0.70 NS — believe the nulls) → **parenteral thiamine before glucose** (100–250 mg/d prophylaxis; 500 mg IV
  TID for suspected Wernicke), the high dose justified by harm-asymmetry not by the one dosing RCT (Dingwall:
  no high-dose benefit, but underpowered). Publication-bias sweep: 14 ongoing AWS trials, **none** re-litigate
  regimen choice or thiamine dosing (all adjuncts/novel — prazosin, CBD, ketones, neurostim), so "wait" is not
  a reason to defer standardisation; Rosenson's phenobarbital RCT (NCT01184417) is published, no hidden
  negative. 21 PubMed + 4 CT.gov trials; confidence moderate-high on the skeleton, moderate on the specific
  regimen (no RCT in a low-resource ward). New **Addiction Psychiatry MOC** (umbrella for the whole program —
  reports #2–#16 to follow) wired into `index.md`; first vault content since the empty-vault drain.
  `validate.py` clean.
- **2026-07-14** — Filed **two separate whole-disorder comprehensive reviews — ADHD and Autism
  Spectrum Disorder** — to the vault via the comprehensive-review → vault-keeper flow (branch
  `claude/adhd-asd-plugin-review-20vuac`). Intent-lock gate ran first (active prior #1 fired on
  "review"): a 3-question picker locked **two separate reviews** (not one combined/overlap review,
  not a balanced two-disorder arc), the **novel-concept emphasis across all four axes**
  (co-occurrence/AuDHD, dimensional nosology, shared mechanism/biomarkers, emerging treatments),
  and **clinician self-study** register. First **neurodevelopmental** topics in the (recently
  drained) vault; two new MOCs — **ADHD MOC** and **Autism Spectrum Disorder MOC** — cross-linked
  through the shared AuDHD overlap and wired into `index.md`. Both reviews keep the full
  ten-section arc (breadth is the contract) with depth concentrated on the emerging concepts.
  Shared spine across the pair: the **AuDHD** reconceptualization DSM-5 (2013) enabled by deleting
  the ASD/ADHD exclusion (ADHD in **28%** of autistic people; ~170 pleiotropic ADHD/ASD/intelligence
  loci; **84–98%** of ADHD common-variant liability shared with other psychiatric disorders); the
  dimensional turn (ADHD as trait-extreme; autism's one-spectrum-vs-"profound-autism" tension +
  neurodiversity); and the biomarker-negative bottom line (ENIGMA subcortical Cohen's d −0.10 to
  −0.19, non-significant in adults; autism social-looking markers with no clear-cut relation to
  autism). Emerging-treatment stories diverge sharply — ADHD's is incremental success (viloxazine,
  centanafadine, FDA-cleared EndeavorRx digital therapeutic, home tDCS / eTNS) while autism's is a
  catalogue of pivotal failures (oxytocin SOARS-B P=0.61, balovaptan primary miss, cannabidiol
  "insufficient," microbiome open-label-only, bumetanide phase-3 halted). **ADHD: 27 PubMed + 16
  registry trials; ASD: 29 PubMed + 17 registry trials**, all real DOIs/NCTs (parallel harvest
  agents + targeted gap-filling: AuDHD rate, twin heritability 0.76, US NSCH trend). `validate.py`
  clean. Honest gaps flagged in-text as `[thin]`/`[unverified]` (ADHD reciprocal AuDHD rate,
  RDoC-specific framing; autism epilepsy pooled rate, employment/optimal-outcome rates, ICD-11
  severity-level validation).
- **2026-07-14** — **Treatment deep-dive follow-up** (same branch), on the user's "dig deep more on
  treatment side of adhd and autistic." Expanded §7 of both reviews in place (full arc preserved,
  H3 modality split kept — allowed only in Treatment). Two parallel treatment-harvest agents added
  **~44 new sources**: ADHD → PubMed 27→**55**, trials 16→**22** (MTA 14-mo→8-yr→young-adult arc:
  acute efficacy strong but the randomized-group advantage gone by 8 yr and extended use → ~2.5 cm
  adult-height suppression *without* lower symptom severity; alpha-2 agonists guanfacine/clonidine
  ER mono + adjunct; atomoxetine SMD −0.45, ≈ OROS-MPH but slower; switching rescue 42–43%; adult
  CBT SMD −0.84/−1.22; solriamfetol phase 3; CV safety HR 0.75 / RR 0.83; deprescribing).
  Autism → PubMed 29→**52**, trials 17→**19** (ESDM IQ +17.6 vs +7.0; **Sandbank 2024** intensity
  has no dose–response — undercuts 20–40 h/wk; Project AIM/Gosling detection-bias null; **PACT**
  durable ES 0.55 at 6 yr; risperidone 69% vs 12% but +2.7 kg; **Meza 2025** Cochrane NMA
  risperidone −7.89 > aripiprazole −6.26 > lurasidone nil, weight-gain RR 2.40 / EPS RR 2.36;
  SSRIs negative for repetitive behavior — citalopram STAART RR 0.96; adapted CBT 92% response;
  melatonin NNT 3.4; adult-treatment evidence gap). Shared **AuDHD treatment-collision** subsection
  in both (methylphenidate 49% response + 18% AE dropout; guanfacine ER the standout, ES 1.67;
  alpha-2 often first-line in AuDHD), cross-linked. Citation contract held (0 inline PMIDs/author-year,
  DOI-only sources, counts match headers). `validate.py` clean.
- **2026-07-13** — **firecrawl deep-integration wave** (same branch; released firecrawl
  0.2.0, pubmed-research-note 1.6.0, comprehensive-review 0.2.0; catalog → 1.10.0). Wired
  the new plugin into the pipeline in both directions. **Inbound:** firecrawl is now the
  general-web document engine — pubmed-research-note's tool catalog grew from four engines
  to five (regulator labels FDA/EMA/MHRA, guideline full texts NICE/APA/WFSBP, gray
  literature; `firecrawl search` / `firecrawl scrape`, WebFetch fallback, never blocks a
  run) and comprehensive-review gained the same engine in Step 2 + Handoffs; both keep the
  contract *widens where documents come from, never the evidence bar* — fetch-only,
  adjudication stays with the caller, the blog ban stands, scraped sources cite exact URL +
  access date (`<topic> — <URL> (accessed YYYY-MM-DD)` in `## Sources`). **Outbound:**
  firecrawl's Path C deliverables now gate through intent-lock (explicit opt-out only) and
  file to the vault via vault-keeper on explicit request (opt-in like psych-paper-digest);
  clinical-infographic (sourced clinical reports only) and psych-paper-digest (fixed sweep
  engines) explicitly not chained. Firecrawl's description rewritten action-first with the
  handoffs; first 8 evals shipped. A four-way adversarial audit followed (contracts /
  conventions / consistency / regressions — no blockers): the web-document citation format
  was propagated into pubmed's citation-discipline + report-craft (it had only reached the
  engine catalog), "publication year" disambiguated from the access date in both research
  plugins' failure tells, firecrawl's vault bullet gained the HTML/binary→`asset` carve-out,
  and two pre-existing README drifts were fixed (pubmed's stale opt-in vault framing →
  write→show→file default; vault-keeper's "four jobs" → five with the empty row).
  `validate.py` clean; ROUTING.md regenerated.
- **2026-07-13** — Added **firecrawl 0.1.0** (eighth plugin; catalog → 1.9.0, branch
  `claude/firecrawl-docs-5qlw5z`), packaging Firecrawl's official AI-onboarding guide as a
  marketplace skill. Body kept verbatim (install command, CLI/build/workflow skill segments,
  usage paths A–F: live tools, app integration, deliverables, auth, REST-only, keyless
  fallback); two local adaptations only — the frontmatter description gained this
  marketplace's Use-when / Not-for clauses (biomedical literature carved out to the
  PubMed-facing plugins), and the vendor doc's session-specific API-key block was replaced by
  a credentials-hygiene rule (keys live in the environment, never the repo; a key that
  appears in chat is exposed — rotate it). Note: the onboarding doc that seeded this plugin
  arrived carrying a live `fc-…` key; it was NOT committed anywhere and should be rotated.
  `validate.py` clean; ROUTING.md regenerated (8 plugins, 18 components).
- **2026-07-13** — **First empty-vault run — drained the whole vault into the Learn hub** (same
  branch). Ran the new skill end to end: 9 artifacts → 9 Learn topics / **97 atomic notes / 301
  links**, each report handed to learn-hub's `digest-report` skill, distilled, and synced to the
  shared Supabase project `juvoohejxuuvwolmgoep`. Sync integrity was proven, not assumed —
  every note body was **md5-verified byte-exact** (local `md5(content.trim())` vs Postgres
  `md5(body_md)`, 97/97 match) before any deletion. Then the double gate: files were already
  git-committed, and with that satisfied the 9 artifacts, the 2 PPGL infographic assets
  (html+png), and all 7 MOCs were deleted and `index.md` rebuilt to the empty scaffold
  (`.gitkeep` tree kept). Everything remains recoverable from git history. New panic-disorder
  reports (3) grouped under a shared `book: "Panic Disorder"`; the other 6 are standalone topics
  by domain (Psychiatry / Pharmacology / Endocrinology / Neurology). Toolchain notes for next
  time: learn-hub had no `.env.local`/service-role key, so the sync went through the Supabase MCP
  `execute_sql` (per-topic SQL under the ~200 KB ceiling) rather than `npm run sync:apply`; the
  deployed-app cache revalidate was skipped (no `APP_URL`/`REVALIDATE_SECRET` locally) so content
  surfaces within the 1 h safety revalidate.
- **2026-07-13** — **vault-keeper 0.4.0 — the empty-vault skill** (catalog → 1.8.0, branch
  `claude/micky-vault-emptying-skill-2z107h`). New fifth job: **empty** — drain the vault into the
  Learn hub. The skill is a mover/eraser, never an author: it resolves both roots (psych vault per
  Step 0; the learn-hub checkout found or asked for, never guessed), inventories a manifest
  (artifacts / notes / assets / MOCs), hands each artifact to **learn-hub's new `digest-report`
  skill** (created in the learn-hub repo, same branch: distills a report into one Learn topic +
  6–12 atomic notes with deterministic ids + `sources[]` provenance, syncs via sync-vault, verifies
  a provenance-scoped Supabase count — that verification is the deletion handshake), then deletes
  **only** verified files behind a double gate (git-committed + explicit user confirmation), prunes
  MOCs, and rebuilds `index.md` (whole-vault empty → empty scaffold). Supports topic scoping via
  `/empty-vault [topic]`. Ships SKILL.md + command + 6 evals; ROUTING.md regenerated
  (7 plugins, 17 components); `validate.py` clean.
- **2026-07-13** — Filed **Choosing an Antidepressant by Mechanism — a Phenotype-to-Drug Selection Guide** to the
  vault via the pubmed-research-note → vault-keeper flow (branch `claude/antidepressant-pharmacology-research-yoma58`).
  Intent-lock gate ran first: a 3-question picker locked the shape from a topic-shaped 8-item list (serotonin receptor
  map → SSRI transporter comparison → dose–occupancy/adaptation → activation/akathisia/blunting → PK-vs-PD → α₂δ
  pharmacology → misuse/withdrawal → clinical selection). User chose **selection instrument** (item 8's phenotype→drug
  framework is the verdict; items 1–7 are the mechanistic argument beneath it — not an atlas, not 8 notes), **full
  antidepressant spectrum + α₂δ ligands**, **clinician self-study** register. Active prior #1 fired (don't collapse a
  broad "research" list) — here the risk was the opposite, an item-by-item receptor encyclopedia, so the picker forced
  the culminating decision to lead. The spine adjudicates a real tension: efficacy is a class near-tie (Cipriani 21-drug
  NMA, OR 1.37–2.13 vs placebo, head-to-head diffs only 1.15–1.55) and PET shows why (SERT ~80% occupancy at the min
  effective dose; high dose → ~85% but only more dropout), so **selection belongs to mechanism/tolerability/PK matched
  to phenotype, not efficacy ranking**. Cashes out to: receptor fingerprint → side-effect forecast; half-life → the
  discontinuation you choose at the start (Henssler 2024: ~15% attributable, ~1 in 6–7, severe 2.8%; short-t½
  paroxetine/venlafaxine worst; hyperbolic taper per Horowitz); emotional blunting ~46% and partly residual depression
  (Goodwin); α₂δ ligands as the non-monoamine anxiety option (Slee GAD NMA pregabalin −2.79 HAM-A; Taylor α₂δ-1
  mechanism) capped hard by dependence (Evoy: 1.6% general vs 3–68% opioid-user misuse). **17 PubMed + 3 CT.gov trials**
  (hyperbolic-vs-linear taper NCT07393919 2027; deprescribing NCT07398053; pharmacogenomic-guided NCT06729541 2026).
  New **Antidepressant Pharmacology MOC** (seventh MOC) — first drug-side, cross-disorder pharmacology MOC — wired into
  `index.md` and cross-linked to Depression — Treatment. Confidence moderate-high on the spine, moderate on the specific
  phenotype mappings. `validate.py` clean.
- **2026-07-13** — Filed **Tension-Type Headache and Migraine — Comprehensive Review** to the vault via
  the comprehensive-review → vault-keeper flow (branch `claude/tension-migraine-review-ep6xs5`). Intent-lock
  gate ran first (active prior #1 fired on "review"): a 3-question picker locked **one combined review** (both
  disorders through a single ten-section arc, compared section by section — not two separate reviews),
  **balanced emphasis** (equal depth, no section favored), and **clinician self-study** register. First
  **neurology** topic in the vault and first **combined two-disorder** review; new **Primary Headache Disorders
  MOC** (sixth MOC) wired into `index.md`. The chapter's spine is the prevalence/disability inversion + the
  research-attention asymmetry: TTH is far more prevalent (GBD 2016: **1.89 billion** vs migraine's 1.04 billion)
  but migraine owns the disability (**45.1M vs 7.2M YLDs**; #1 disabler in women 15–49) and the entire
  therapeutic revolution — the 137-RCT acute NMA (triptans still first-line; gepants/ditans for cardiovascular
  risk), best-in-class CGRP-antibody prevention (74-trial NMA), onabotulinumtoxinA for chronic migraine, and a
  novel post-CGRP target (anti-PACAP **Lu AG09222**, n=874) — while TTH has only amitriptyline and "little
  progress since the early 2000s," a gap the registry confirms (migraine pipeline = drugs, TTH pipeline =
  physiotherapy). MOH treated as the shared secondary complication; stroke comorbidity OR 2.04; CHAMP pediatric
  futility (52/55/61%). **30 PubMed sources + 5 CT.gov trials**, all 10 arc sections present. `validate.py` clean.
- **2026-07-12** — **Interconnect + conflict-resolution wave** (7-plugin review; released pubmed
  1.5.1, vault-keeper 0.3.0, clinical-infographic 0.2.1; catalog → 1.7.0). Fixed the asymmetric
  "review X" routing: pubmed-research-note's NOT-for now carves out whole-disorder reviews to
  comprehensive-review (the IED-collapse gap, closed at the description layer). Unified the
  asset handoff contract: vault-keeper gained an `asset` target type (binary → `assets/`, wired
  into the topic MOC's `## Assets` section; companion note optional) and clinical-infographic
  now hands over exactly that payload. Codified the canonical MOC section vocabulary
  (`## Artifacts / ## Assets / ## Notes`) in vault-layout.md and normalized the Panic Disorder
  MOC to it. Also: artifact titles clarified as human titles (kebab filename is vault-keeper's),
  clinical-infographic got its first evals, the stray root-level adjunctive-treatment duplicate
  was removed, README refreshed to 7 plugins, CLAUDE.md notes digest vault saves are opt-in.
  Left by design: triple MCP wiring (self-contained plugins), stale `frame:` frontmatter in old
  artifacts (historical records), no validate.py cross-ref linter (false-positive risk).
- **2026-07-12** — First run of **comprehensive-review** end-to-end: filed **CBT for Panic Disorder —
  Comprehensive Review** (same branch), the third artifact under the **Panic Disorder MOC** (now split
  into Decision reports + Reviews). Ledger prior #1 fired on "review" — intent-lock round confirmed the
  user wanted the **comprehensive academic review**, not another decision report (emphasis: components &
  mechanism + who-responds/relapse). Adapted the disorder-arc to a treatment-modality arc (model →
  components → efficacy → formats → mechanism → predictors → durability → limitations → controversies).
  Key numbers: Pompoli component NMA (interoceptive exposure + face-to-face = active ingredients;
  relaxation/VR *lower* efficacy; best-vs-worst remission OR 7.69), efficacy g 0.5–1.0 (JAMA 2025 unified
  meta, 375 trials), predictors (agoraphobic avoidance most consistent, Cluster C; 5-HTTLPR null), and the
  honest weak point — CBT panic gains hold to ~12 months but are **not significant beyond 12 months**
  (van Dis). 23 PubMed + 5 CT.gov trials. `validate.py` clean.
- **2026-07-12** — Filed a second panic report, **Panic disorder — novel & emerging treatments (try-now vs
  watch)**, to the vault (same branch), extending the **Panic Disorder MOC** to two artifacts. Follow-up
  to the pharmacology report; intent-lock picker hit a transport error so proceeded on a declared broad
  reading (all modalities; actionable-first then horizon). Verdict: **watch, don't prescribe** — for panic
  *specifically*, nothing novel is prescribable now except better-delivered CBT (digital/VR: VRET g≈0.90,
  guided iCBT ≈ face-to-face). The novelty gradient is **inverted from the hype**: psychedelics
  (psilocybin g −1.49; MM120/LSD −5 to −6 HAM-A points) + ketamine are aimed at GAD/depression/PTSD, not
  panic; rTMS **null in panic** (SMD 1.19, P=.054) though positive in GAD; D-cycloserine near-null (Cochrane
  RR 1.10) and cannabidiol negative in refractory panic. CT.gov: ~35 active panic trials, almost all
  psychotherapy-delivery — no ongoing panic-specific psychedelic/ketamine trial. 12 PubMed + 6 CT.gov
  trials. `validate.py` clean.
- **2026-07-12** — Filed **Panic disorder — pharmacological management** decision report to the vault
  via the pubmed-research-note → vault-keeper flow (branch `claude/panic-disorder-pharmacology-mw7hqv`).
  Intent-lock gate ran first (active prior #1 fired): a 2-question round locked the *whole
  pharmacological algorithm* for an uncomplicated adult outpatient (not first-line-only, not a
  whole-disorder review). The verdict adjudicates a real tension — the Cochrane 2023 NMA (70 RCTs)
  ranks benzodiazepines/TCAs above SSRIs on *acute* response and dropout, but the BMJ 2022 NMA
  (87 RCTs, 12,800) remission-vs-adverse-event cluster puts **SSRIs (sertraline/escitalopram)** as
  the best tradeoff; report believes the tradeoff over the raw ranking (BDZ evidence low-quality,
  "acceptability" = acute-trial dropout that misses dependence/mortality). Rests on 15 PubMed sources
  + 1 CT.gov trial: benzo-as-bridge-only, continue 6–12 months then **slow taper + psychological
  support** (Batelaan 2017: relapse OR 3.11, 36.4% vs 16.4%; Lancet Psychiatry 2026 deprescribing NMA:
  taper-alone no better than abrupt), switch-not-augment on failure (augmentation meta RR 1.08 NS).
  Field is mature/quiet — only ongoing trial is NCT05737511 (hydroxyzine vs escitalopram, n≈80, 2026).
  New **Panic Disorder MOC** (fifth MOC) wired into `index.md`. `validate.py` clean.
- **2026-07-11** — **clinical-infographic 0.2.0 — visual-first upgrade** (same PPGL branch),
  driven by feedback that the first render was text-heavy. Design system gains a **diagram
  grammar** (name a *signature visual* before the columns; journey/timeline curve, mechanism
  strip, decision-flow, escalation ladder, paired-opposite split) with commented scaffolds in
  the template; a **schematic-fidelity rule** (illustrative figures must be labelled, sourced-
  numbers-only, no fake axis) in the source contract; a **render-&-verify** Step 2.5 (rasterise
  + eyeball + optional OCR before filing; PNG is a named deliverable); and an `examples/` dir
  holding a worked **dense reference infographic** (the PPGL one). Rationale kept in
  `references/lessons-learned.md`. The PPGL infographic itself gained a mechanism strip, a
  haemodynamic-journey curve, a which-α-blocker decision-flow, and an escalation ladder (rung
  arrows corrected to point down-flow). Bumped via `scripts/bump.py`; validate + route clean.
- **2026-07-11** — First real run of the **research → infographic** pipeline end-to-end (branch
  `claude/ppgl-perioperative-infographic-2ghpcr`): filed a sourced **Perioperative Management of
  PPGL** decision report to the vault and rendered it into a **clinical-infographic** asset — the
  exact PPGL perioperative reference that motivated building the plugin. Report (`pubmed-research-note`
  style, opt-out/autonomous, phase-structured Pre-op → Intra-op → Post-op) rests on 15 PubMed sources
  + 4 CT.gov trials: Endocrine Society guideline (all functional PPGL blocked pre-op), the **PRESCRIPT
  RCT** settling phenoxybenzamine vs doxazosin to "either" (time outside BP target 11.1% vs 12.2%,
  P=.75), selective-vs-nonselective series, PHEO-RISK complications, and the contraindicated-drugs
  literature; forward-looking flag = **NCT05702944** (live RCT testing whether normotensive tumours can
  skip α-blockade, readout 2027). Fidelity contract held: sodium-nitroprusside, "Roizen criteria", and
  glucagon-as-crisis-trigger were deliberately **excluded** as untraceable to the retrieved sources.
  Deliverables: `vault/artifacts/ppgl-perioperative-management.md`,
  `vault/assets/ppgl-perioperative-management-infographic.html` (self-contained, print-ready, AA), new
  `Pheochromocytoma & Paraganglioma MOC` (fourth MOC) wired into `index.md`. `validate.py` clean.
- **2026-07-11** — Added **clinical-infographic 0.1.0** (seventh plugin; catalog → 1.6.0), built
  via the plugin-creator flow. It is the visual **last mile** of the research pipeline: renders a
  SOURCED comprehensive-review / pubmed-research-note report into a professional medical summary
  infographic for clinical reference — one **self-contained** HTML file (inline styles + inline
  SVG icons, zero external CSS/JS/fonts/images; opens offline, prints identically) with
  color-coded phase/theme columns, stat tiles, and a mandatory `CRITICAL SAFETY — MEDICATIONS /
  ACTIONS TO AVOID` banner modelled on the reference standard. Deliberately **ships no search
  engines** — the guardrail against a confident-but-fabricated panel: it resolves a source in
  order (this session → vault artifact via vault-keeper → generate with the two research plugins,
  never author facts itself) and enforces a fidelity contract (nothing untraceable to the source,
  numbers keep units + qualifiers, contraindications always reach the safety banner, `[unverified]`
  never rendered as fact). Files the HTML as an **asset** via vault-keeper, wired into the source
  report's MOC. Ships the `clinical-infographic` skill, `/infographic [topic-or-source]`, and three
  references (source-contract, design-system, fillable infographic-template.html). `route.py`
  regenerated (7 plugins, 15 components); validate clean. Prompted by a request for a PPGL
  perioperative-management reference infographic (NotebookLM-style) — the plugin generalises that
  into a repeatable, source-locked renderer.
- **2026-07-11** — Filed **Adjustment Disorder** comprehensive review to the vault via the
  comprehensive-review → vault-keeper flow (branch `claude/adjustment-disorder-vault-1xg0lo`).
  Intent-lock gate ran first (misread prior #1 fired): locked clinician self-study register +
  treatment/management emphasis, full ten-section arc preserved. Deliverable centres on the DSM-5-TR
  (residual) vs ICD-11 (stress-response syndrome) reconceptualisation and the thin treatment base
  (etifoxine, plant extracts, digital self-help; psychotherapy first-line; foregrounded suicide
  risk). 30 PubMed sources + 3 registry trials (psilocybin, work-CBT, US-military ADNM). New
  `Adjustment Disorder MOC` wired into `index.md` (third MOC alongside Depression, IED). One
  `[unverified]` gap flagged: no dedicated AjD-specific suicide-mortality register study located.
- **2026-07-11** — pubmed-research-note **1.5.0**: **deleted the four fixed frames and the
  fixed report template**, the skill's two most rigid structures. Rx / Service / Truth /
  Teaching are replaced by a bespoke **decision brief** built fresh per request from a shared
  six-slot anatomy (decision · verdict's shape · what settles it · what's counted · mandatory
  checks · anti-goal) — `references/decision-frames.md` → new `references/decision-brief.md`.
  The five-heading report skeleton is replaced by report-craft *principles*
  (`references/report-craft.md`): answer first, headings from the decision not the topic,
  numbers everywhere, adjudicate don't list, as long as the decision needs. The old hard
  "Failure conditions" + forbidden-headings ban became motivated *tells of drift* toward the
  encyclopedia — guidance, not enforcement (Micky's explicit call: delete the frames entirely,
  loosen invariants to principles). De-framed `intent-lock-pairing.md` (four what-the-user-wants
  slots, not "the frame") and `tool-catalog.md` (engine mandates tied to the decision at stake,
  not named frames); rewrote all 16 evals to test brief-building + verdict-first + decision-shaped
  headings + adjudication. `route.py` regenerated; validate clean.
- **2026-07-11** — Added **comprehensive-review 0.1.0** (sixth plugin; catalog → 1.5.0), built via
  the plugin-creator flow with an intent-lock interview up front. Closes the gap the IED misread
  exposed: "comprehensive review" is now a first-class deliverable, not a frame pubmed-research-note
  must be talked into. Locked in the interview: whole-disorder textbook-chapter reviews, own
  PubMed + CT.gov pipeline (pubmed-research-note stays the decision tool), output is an md file
  kept in the vault via vault-keeper. Skill + `/comprehensive-review [topic]`; ROUTING.md
  regenerated (6 plugins, 13 components).
- **2026-07-11** — pubmed-research-note **1.4.0**: intent-lock is now a **mandatory Step 0 gate**
  before any search (was conditional — only fired on bare topics, frame-ties, or expensive runs).
  The frame now *falls out of the interview* instead of being inferred; the only bypass is an
  explicit opt-out ("just search" / "don't interview me"), which must be the user's own words —
  an opt-out may never be inferred from an ordinary "research this and file it." Prompted by an
  IED report that silently collapsed a "comprehensive review" request into an Rx-only decision.
  Rewrote Step 0, the intent-lock pairing section + trigger table (`references/intent-lock-pairing.md`),
  and the failure conditions; logged the misread to the intent-lock ledger as a new active prior.
  `route.py` regenerated. Then re-ran the IED vault artifact *through* the new gate: intent-lock
  locked an academic, whole-disorder frame, so the Rx-only artifact was replaced by a comprehensive
  academic review (`intermittent-explosive-disorder-review`) and its MOC promoted to a whole-disorder
  `Intermittent Explosive Disorder MOC`.
- **2026-07-10** — pubmed-research-note **1.3.0**: output is now a three-step default
  pipeline — write the md report, render it inline in the chat, then file it to the vault as
  an artifact via vault-keeper (was working-directory only, vault opt-in). Atomic-note
  distillation stays word-gated on "atomize"; failure conditions, Close, manifest + SKILL
  descriptions and ROUTING.md updated to match. First real report — the difficult-to-treat-
  depression Rx note — filed to the vault under a new `Depression — Treatment MOC`.
- **2026-07-10** — Added **psych-paper-digest 0.1.0** (fifth plugin; catalog → 1.4.0), built
  via the plugin-creator flow from a profile-based brainstorm. Fills the temporal gap next to
  pubmed-research-note: pull-based decision research vs scheduled watchlist surveillance —
  the carve-out named in pubmed's description since 1.2.0 now resolves to a real plugin.
- **2026-07-10** — Full four-plugin audit produced an 11-task improvement plan
  (`docs/superpowers/plans/2026-07-10-improve-all-plugins.md`), EXECUTED same day (branch
  `improve-all-plugins`, 22 commits). Fixed: intent-lock misread-ledger path collision,
  pubmed sandbox-only paths + vault-logic duplication (now delegates to vault-keeper via a
  producer→vault-keeper handoff), `route.py` routing on first sentence not Use-when, validator
  gaps. Released pubmed 1.2.0, intent-lock 0.4.0, plugin-creator 0.3.0, vault-keeper 0.2.0,
  catalog 1.3.0. `validate.py` now also checks per-skill evals + command/agent frontmatter
  descriptions. Merged to `master` (`57e470e`).

## Machine toolchain — audited 2026-07-12

All plugin/skill dependencies on this machine are satisfied; don't re-audit or suggest installing these.

- **CLIs:** python 3.14, node 24, npm, pnpm, git, gh, pandoc, mermaid-cli (`mmdc`), rg, curl, jq 1.8.2, rtk, firebase-tools, vercel, firecrawl-cli, poppler 26.02.0 (`pdftoppm`, `pdftotext`, `pdfinfo`, …).
- **Poppler location:** `C:\Users\User\Desktop\My skill\tools\poppler-26.02.0\Library\bin`, on user PATH.
- **Python packages:** yfinance, pandas, numpy, matplotlib 3.11, openpyxl, python-docx, python-pptx, pypdf, PyMuPDF, Pillow, weasyprint, reportlab, svglib, pdfplumber, curl_cffi, requests, bs4, lxml, httpx, yaml.
- **Deliberately skipped** (install only when a use case appears): LibreOffice, ffmpeg, ImageMagick, playwright, cairosvg, edge-tts, uv, feedparser.

## Open threads

- idea-to-3d 2.0.0: installed from the marketplace 2026-10-20; the v1 user-scope copies
  (5 skills + `rules/idea-to-3d.md`) moved to `~/.claude/_backup/idea-to-3d-v1/` and the
  user-scope `meshy` MCP removed (restore command saved there). Free dry check passed
  2026-10-20 (0 credits): A1 REVISE→reviser free-route fixes→maker→REVISE with only
  user-choice issues→checkpoint; A2 REVISE (back view at 3/4)→fix→PASS. Paid tracer run
  2026-10-20 (20 credits: meshy-6-lite try 15 + remesh 5): B PASS r0; C REVISE (procedural
  `wave` warps a prop) → reviser rebuilt with `--clips idle --allow-single-clip` → PASS r1.
  The three bugs it found are fixed in 2.0.1 (see Recent milestones).
- plugin-creator 0.3.1: after updating the plugin, confirm `skill-name` is gone from the
  surface that listed it; if it stays, that surface holds a cached copy — remove it there.
- Local branch `improve-all-plugins` still present — delete once its merge into `master` is confirmed.
- Quality pass 2026-09-26: owner must push the `pre-rewrite` tag at `fd47fba` before the
  branch merges; `auditInfographicResponsive` check for S06-W1-1 still owed (needs
  `$LEARN_HUB_DIR`); next pass works from `docs/quality-pass/deferred-findings.md`
  (verify the "deduped, not verified" rows first).
- Plugin rewrite (both repos): plan in `docs/plugin-rewrite/` (`plan.md`, 21 specs, 296 steps of which 280 active, waves W0–W5). All ODs and OQs answered 2026-09-24 (recommended options; OQ6 = a chosen by Claude). W0 in progress on branch `claude/skill-plugin-rewrite-plan-cckyld` in both repos. Open: OQ3 dollar caps (S12-W0-9, set from the W0-d probe: USD 0.05 per one-case smoke run); `pre-rewrite` tag push (cloud proxy refused it); OD8 owner edit of the synced `daily-random-review` skill (W2); whole-`Bash` eval grants fail in the cloud container (seccomp cannot write uid_map).

## Health check

- `python3 scripts/validate.py` → must print `all checks passed`.
- `python3 scripts/route.py` → regenerates `ROUTING.md` (never hand-edit the router).
