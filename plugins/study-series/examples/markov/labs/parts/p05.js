/*META {"slug":"p05","title":"5 · Estimating the matrix from data","h1":"5 · Estimating P from data","aria":"Top: a record of weekly mood states drawn as a strip of coloured squares, one per week. Bottom: a three by three table that counts the moves from each state to the next, and then turns the counts into estimated chances.","search":"A step-by-step phone lab on estimating a Markov chain's transition matrix from recorded weekly states. The reader counts moves between neighbouring weeks, divides by each row's total, and sees that a rarely visited state gives a rough estimate. Warm dark notebook look."}*/
const SQ = 15, GAP = 2, SX0 = 30, SY0 = 14, PER = 20, GX = [150, 232, 314], GY = [132, 172, 212], GLX = 74, CW = 70, CH = 32;
const LAB = {
  mode: "computed",
  phases: ["The record", "Counting", "How good"],
  source: "Computed in this page. Simulated toy data, not patient data.",
  next: null,
  init(S) { S.N = 60; },
  cases: {
    base: { set() {}, at: 0 },
    long: { label: "Ten years of data", at: 5, set(S) { S.N = 520; } },
    short: { label: "Only 20 weeks", at: 5, set(S) { S.N = 20; } },
  },
  compute(S) {
    const rng = mulberry32(44), seq = [1];
    for (let t = 1; t < S.N; t++) seq.push(draw(P0[seq[t - 1]], rng()));
    const n = [0, 1, 2].map(() => [0, 0, 0]);
    for (let t = 1; t < seq.length; t++) n[seq[t - 1]][seq[t]]++;
    const tot = n.map(sum), Phat = n.map((r, i) => tot[i] ? r.map((x) => x / tot[i]) : [NaN, NaN, NaN]);
    let pair = 1; for (let t = 1; t < seq.length; t++) if (seq[t - 1] !== seq[t]) { pair = t; break; }
    const err = Phat.map((r, i) => tot[i] ? Math.max(...r.map((x, j) => Math.abs(x - P0[i][j]))) : NaN);
    return { N: S.N, seq, n, tot, Phat, pair, err };
  },
  checks(m) {
    return [
      { name: "counts add up to the number of steps", pass: sum(m.tot) === m.N - 1 },
      { name: "each estimated row sums to 1 (rows with data)", pass: m.Phat.every((r, i) => !m.tot[i] || Math.abs(sum(r) - 1) < 1e-9) },
      { name: "counts match the record", pass: m.seq.slice(1).every((s, t) => s >= 0 && s < 3) },
    ];
  },
  gloss: {
    record: ["The record", "The state written down every week. In real use this would come from interviews or ratings; here it is simulated from the toy chain."],
    step: ["A step", "Two neighbouring weeks: the state one week and the state the next week. N weeks give N − 1 steps."],
    count: ["nᵢⱼ", "How many steps went from state i to state j in the record."],
    total: ["Row total", "How many steps started in state i, whatever came next."],
    hat: ["P̂ᵢⱼ (P-hat)", "The estimate of Pᵢⱼ made from data. The hat marks an estimate, not the true value."],
    mle: ["Maximum-likelihood estimate", "The table of chances under which the recorded sequence is most probable. For a Markov chain it is exactly the counts divided by the row totals."],
    rough: ["Rough estimate", "With few steps from a state, chance alone moves the counts a lot, so the estimate can be far from the true value."],
    i: ["i", "The state the step starts in (this week)."],
    j: ["j", "The state the step ends in (next week)."],
    k: ["k", "Runs over all three states, to add up the whole row."],
    sum: ["∑ₖ (sum over k)", "Add up the counts of row i: every step that started in state i."],
    error: ["Error of a row", "How far the estimated row is from the true row of the toy chain: the largest gap among its three entries."],
    max: ["max over j", "Take the largest value as j runs over the three states."],
    P: ["Pᵢⱼ", "The true chance in the toy chain. With real patients it is unknown; here we know it because we made the data."],
  },
  steps: [
    { phase: 0, title: "A recorded year", strip: true,
      body: (m) => `Here is a ${T("record", "record")} of one person's state, week by week, for ${m.N} weeks (simulated from the toy chain). Each square is a week, read left to right. We do not know P; we only have this record.`,
      hint: "Tap a square or a table cell to ask about it." },
    { phase: 0, title: "Steps between weeks", strip: true, pairOn: true,
      body: (m) => `Each pair of neighbouring weeks is one ${T("step", "step")}: from this week's state to next week's. The outlined pair is week ${m.pair} → week ${m.pair + 1}. ${m.N} weeks give ${m.N - 1} steps.` },
    { phase: 1, title: "Count the steps out of D", strip: true, grid: true, row: 0, show: (cx) => cx.r >= 1 ? "n" : "",
      body: () => `Go through the record and count every step that starts in ${sx(0)}, by where it ends. Then add the row to get the ${T("total", "row total")}.`,
      math: () => M(msub(mi("n", "", "count"), row(mi("i", "", "i"), mi("j", "", "j")), "count"), mo("="), mt("number of steps "), mi("i", "", "i"), mo("→"), mi("j", "", "j")),
      nums: (m) => [`${[0, 1, 2].map((j) => `n<sub>${ST[0]}${ST[j]}</sub> = ${res("", m.n[0][j], "int")}`).join(", ")}`, `total from ${sx(0)} = ${res("mr", m.tot[0], "int")}`] },
    { phase: 1, title: "Counts into chances", strip: true, grid: true, row: 0, show: (cx) => cx.r >= 1 ? "p" : "n",
      body: () => `Divide each count by its row total. The result estimates the chance of each move from ${sx(0)}. It is the ${T("mle", "maximum-likelihood estimate")}.`,
      math: () => M(msub(hat(mi("P", "", "hat"), "hat"), row(mi("i", "", "i"), mi("j", "", "j")), "hat"), mo("="), frac(msub(mi("n", "", "count"), row(mi("i", "", "i"), mi("j", "", "j")), "count"), row(munder(mo("∑"), mi("k", "", "k"), "sum"), msub(mi("n", "", "count"), row(mi("i", "", "i"), mi("k", "", "k")), "count")))),
      nums: (m) => m.tot[0] ? [`${[0, 1, 2].map((j) => `${m.n[0][j]}/${m.tot[0]}`).join(", ")} = ${m.Phat[0].map((x) => res("mr", x, "f2")).join(", ")}`] : [`No step started in ${sx(0)}, so this row cannot be estimated.`] },
    { phase: 1, title: "Every row", strip: true, grid: true, rows: [1, 2], show: (cx) => cx.r,
      body: () => `The same count and divide for the steps that start in ${sx(1)} and in ${sx(2)} completes the estimated matrix P̂.`,
      math: () => M(msub(hat(mi("P", "", "hat"), "hat"), row(mi("i", "", "i"), mi("j", "", "j")), "hat"), mo("="), msub(mi("n", "", "count"), row(mi("i", "", "i"), mi("j", "", "j")), "count"), mo("/"), mt("row total", "", "total")),
      nums: (m) => [1, 2].map((i) => m.tot[i] ? `from ${sx(i)} (${m.tot[i]} steps): ${m.Phat[i].map((x) => res("mr", x, "f2")).join(", ")}` : `from ${sx(i)}: no steps, no estimate`) },
    { phase: 2, title: "Few steps, rough guess", strip: true, grid: true, rows: [0, 1, 2], full: true, focusRow: 2,
      body: (m) => m.tot[2] === 0 ? `The person was never elevated in this record, so row ${sx(2)} cannot be estimated at all. More data is the only fix.`
        : `Row ${sx(2)} rests on only ${m.tot[2]} step${m.tot[2] > 1 ? "s" : ""}, so it is a ${T("rough", "rough guess")}: P̂<sub>MM</sub> = ${f2(m.Phat[2][2])} against the true 0.60. Rows with many steps land closer.`,
      math: () => M(msub(mt("error", "", "error"), mi("i", "", "i")), mo("="), munder(mi("max", "", "max"), mi("j", "", "j"), "max"), mo("|"), msub(hat(mi("P", "", "hat"), "hat"), row(mi("i", "", "i"), mi("j", "", "j")), "hat"), mo("−"), msub(mi("P", "", "P"), row(mi("i", "", "i"), mi("j", "", "j")), "P"), mo("|")),
      nums: (m) => [0, 1, 2].map((i) => `row ${sx(i)}: ${m.tot[i]} steps, error ${m.tot[i] ? res("mr", m.err[i], "f2") : "–"}`) },
    { phase: 2, title: "Estimation, in one line", strip: true, grid: true, rows: [0, 1, 2], full: true, litAll: true,
      body: () => `Count the steps, then divide by the row total. Darker cells are higher chances. Part 6 hides the states.` },
  ],
  build(svg, tappable) {
    const V = this.V = { sq: [], cells: [] };
    for (let w = 0; w < 60; w++) {
      const x = SX0 + (w % PER) * (SQ + GAP), y = SY0 + Math.floor(w / PER) * (SQ + GAP);
      const g = el("g", {}), r = el("rect", { class: "box", x, y, width: SQ, height: SQ, rx: 3, style: "stroke:none" });
      g.append(r); svg.append(g); tappable(g, "w" + w, `Week ${w + 1} of the record`); V.sq.push({ g, r });
    }
    V.pair = el("rect", { x: 0, y: 0, width: 2 * SQ + GAP + 6, height: SQ + 6, rx: 5, fill: "none", stroke: "#f0c36b", "stroke-width": 2.5, class: "off" }); svg.append(V.pair);
    V.more = el("text", { x: SX0, y: SY0 + 3 * (SQ + GAP) + 12, class: "cap" }); svg.append(V.more);
    V.head = [0, 1, 2].map((j) => { const t = el("text", { x: GX[j], y: GY[0] - CH / 2 - 8, "text-anchor": "middle", class: TCL[j] + " big" }, `→ ${ST[j]}`); svg.append(t); return t; });
    V.rowl = [0, 1, 2].map((i) => { const t = el("text", { x: GLX, y: GY[i] + 5, "text-anchor": "middle", class: TCL[i] + " big" }, `${ST[i]} →`); svg.append(t); return t; });
    for (let i = 0; i < 3; i++) { V.cells.push([]); for (let j = 0; j < 3; j++) {
      const g = el("g", {}), w = el("g", {}), r = el("rect", { class: "box", x: GX[j] - CW / 2, y: GY[i] - CH / 2, width: CW, height: CH, rx: 8 });
      const t = el("text", { x: GX[j], y: GY[i] + 5, "text-anchor": "middle", class: "big" });
      w.append(r, t); g.append(w); svg.append(g); tappable(g, `c${i}${j}`, `Steps from ${SNAME[i]} to ${SNAME[j]}`); V.cells[i].push({ g: w, r, t });
    } }
  },
  cellMode(cx, i) {        // what cell row i shows now: "" (empty), "n" (counts) or "p" (estimates)
    const st = cx.st;
    if (!st.grid) return "";
    if (st.full) return "p";
    if (st.row === i) return st.show(cx);
    if (st.rows) { const idx = st.rows.indexOf(i); if (idx >= 0) return cx.r > idx ? "p" : ""; }
    return cx.k > 3 || (cx.k === 3 && i === 0) ? "p" : "";
  },
  draw(cx) {
    const { m, st } = cx, V = this.V;
    V.sq.forEach((q, w) => {
      const on = w < m.seq.length;
      q.r.setAttribute("class", "box " + (on ? FCL[m.seq[w]] : ""));
      const inPair = st.pairOn && (w === m.pair - 1 || w === m.pair);
      q.g.setAttribute("class", !on ? "off" : st.grid && !st.litAll ? "dim" : "");
      if (inPair) q.g.setAttribute("class", "");
    });
    if (st.pairOn) { const w = m.pair - 1, x = SX0 + (w % PER) * (SQ + GAP) - 3, y = SY0 + Math.floor(w / PER) * (SQ + GAP) - 3;
      V.pair.setAttribute("x", x); V.pair.setAttribute("y", y); V.pair.setAttribute("width", (w % PER === PER - 1 ? 1 : 2) * (SQ + GAP) + 4); V.pair.setAttribute("class", ""); }
    else V.pair.setAttribute("class", "off");
    V.more.textContent = m.N > 60 ? `first 60 of ${m.N} weeks shown` : "";
    V.more.setAttribute("class", "cap" + (m.N > 60 ? "" : " off"));
    const gridOn = !!st.grid;
    V.head.forEach((t) => t.setAttribute("class", t.getAttribute("class").replace(" off", "") + (gridOn ? "" : " off")));
    for (let i = 0; i < 3; i++) {
      const mode = this.cellMode(cx, i), isFocus = (st.row === i) || (st.rows && !st.full && st.rows[cx.r - 1] === i) || st.focusRow === i;
      V.rowl[i].setAttribute("class", TCL[i] + " big" + (gridOn ? "" : " off"));
      for (let j = 0; j < 3; j++) {
        const C = V.cells[i][j];
        C.g.setAttribute("class", !gridOn ? "off" : isFocus && !st.litAll ? "focus" : st.litAll || mode ? "" : "dim");
        const txt = mode === "n" ? String(m.n[i][j]) : mode === "p" ? (m.tot[i] ? f2(m.Phat[i][j]) : "–") : "";
        const showText = isFocus && !st.litAll && !!txt;
        const fillV = mode === "p" && m.tot[i] ? m.Phat[i][j] : 0;
        C.r.style.fill = fillV ? `var(--s${ST[j]})` : ""; C.r.style.fillOpacity = fillV ? (0.12 + 0.7 * fillV).toFixed(2) : "";
        const was = C.t.textContent; C.t.textContent = txt; C.t.setAttribute("class", "big" + (showText ? "" : " off"));
        if (cx.popLine && txt && was !== txt) bump(C.g);
      }
    }
  },
  part(id, cx) {
    const m = cx.m, v = (s) => `<span class="v">${s}</span>`;
    if (id[0] === "w") { const w = +id.slice(1), s = m.seq[w];
      return [`Week ${w + 1}: ${SNAME[s]}`, w + 1 < m.seq.length ? `Next week was ${v(SNAME[m.seq[w + 1]])}, so this pair is one step ${ST[s]} → ${ST[m.seq[w + 1]]}.` : `The last recorded week.`]; }
    const i = +id[1], j = +id[2], mode = this.cellMode(cx, i);
    if (!mode) return [`${ST[i]} → ${ST[j]}`, `This cell is filled in at step ${i === 0 ? 3 : 5}.`];
    return [`${ST[i]} → ${ST[j]}: ${m.n[i][j]} of ${m.tot[i]} steps`, m.tot[i] ? `Estimated chance ${v(f2(m.Phat[i][j]))}; the toy chain's true value is ${v(fp(P0[i][j]))}.` : `No step started here, so there is nothing to divide.`];
  },
};
