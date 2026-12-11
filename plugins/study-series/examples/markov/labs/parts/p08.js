/*META {"slug":"p08","title":"8 · Decoding: the Viterbi path","h1":"8 · The Viterbi path","aria":"A grid of six weeks by three hidden states. Each dot's size shows the score of the best path that ends there. Short arrows point back to the best way into each dot, and the most likely path through all six weeks is drawn as one thick line.","search":"A step-by-step phone lab on the Viterbi algorithm for a hidden Markov model. The reader scores each hidden state week by week, keeps only the best way in, traces the single most likely path back from the last week, and compares it with week-by-week filtering. Warm dark notebook look."}*/
const VX = [72, 130, 188, 246, 304, 362], VY = [78, 136, 194];
const PSTAR = [0.258, 0.663, 0.079];
const LAB = {
  mode: "computed",
  phases: ["Scores", "Best ways in", "The path"],
  source: "Computed in this page. Toy numbers, not patient data.",
  next: null,
  init(S) { S.O = [1, 0, 0, 1, 0, 0]; S.B = B0.map((r) => r.slice()); S.kind = "base"; },
  cases: {
    base: { set() {}, at: 0 },
    ok5: { label: "Week 5 rated ok", at: 4, set(S) { S.O = [1, 0, 0, 1, 1, 0]; S.kind = "ok5"; } },
    clear: { label: "Clearer ratings", at: 4, set(S) { S.B = [[0.9, 0.08, 0.02], [0.05, 0.9, 0.05], [0.02, 0.08, 0.9]]; S.kind = "clear"; } },
  },
  compute(S) {
    const O = S.O, B = S.B, d = [PSTAR.map((x, j) => x * B[j][O[0]])], bp = [null], cand = [];
    for (let t = 1; t < 6; t++) {
      const prev = d[t - 1], row_ = [], ptr = [];
      for (let j = 0; j < 3; j++) { const cs = [0, 1, 2].map((i) => prev[i] * P0[i][j]); const bi = argmax(cs); ptr.push(bi); row_.push(cs[bi] * B[j][O[t]]); if (t === 1) cand.push(cs); }
      d.push(row_); bp.push(ptr);
    }
    const path = [argmax(d[5])]; for (let t = 5; t > 0; t--) path.unshift(bp[t][path[0]]);
    let a = PSTAR.map((x, j) => x * B[j][O[0]]); const filt = [argmax(a)];
    for (let t = 1; t < 6; t++) { a = norm(vecMat(norm(a), P0).map((x, j) => x * B[j][O[t]])); filt.push(argmax(a)); }
    const stay = P0[0][0] * B[0][1] * P0[0][0], sw = P0[0][1] * B[1][1] * P0[1][0];
    return { O, B, d, bp, cand, path, filt, stay, sw, kind: S.kind };
  },
  checks(m) {
    let best = -1, arg = null;
    for (let c = 0; c < 729; c++) { const s = Array.from({ length: 6 }, (_, t) => Math.floor(c / 3 ** t) % 3);
      let q = PSTAR[s[0]] * m.B[s[0]][m.O[0]]; for (let t = 1; t < 6; t++) q *= P0[s[t - 1]][s[t]] * m.B[s[t]][m.O[t]]; if (q > best) { best = q; arg = s; } }
    return [
      { name: "Viterbi path = best of all 729 paths", pass: arg.every((x, t) => x === m.path[t]) },
      { name: "its score = the largest final score", pass: Math.abs(best - Math.max(...m.d[5])) < 1e-15 },
      { name: "all scores finite and positive", pass: m.d.flat().every((x) => Number.isFinite(x) && x > 0) },
    ];
  },
  gloss: {
    path: ["A path", "One guess of the hidden state for every week. With 3 states and 6 weeks there are 3⁶ = 729 paths."],
    decode: ["Decoding", "Finding the single most likely path of hidden states, given all the ratings."],
    delta: ["δₜ(j), the score", "The chance of the best path that ends in state j at week t, ratings included."],
    max: ["max over i", "Keep only the largest value as i runs over last week's three states. Filtering added them; Viterbi keeps the best one."],
    pointer: ["Back-pointer", "For each state and week, which state last week gave its best way in. Following them backwards gives the path."],
    trace: ["Trace back", "Start at the best state in the last week and follow the back-pointers to week 1."],
    A: ["Aᵢⱼ", "The chance of moving from hidden state i to j in one week."],
    B: ["B with oₜ", "The chance that state j gives this week's rating."],
    i: ["i", "Last week's hidden state."],
    j: ["j", "This week's hidden state."],
    p0: ["p₀", "The long-run mix from part 3, the starting chances."],
    t: ["t", "The week number."],
  },
  steps: [
    { phase: 0, title: "One path through six weeks", lattice: "all",
      body: () => `${T("decode", "Decoding")} asks for one guess per week: the single most likely ${T("path", "path")} of hidden states, using all six ratings at once. There are 729 possible paths.`,
      hint: "Rows are states, columns are weeks. Tap a dot or a rating to ask about it." },
    { phase: 0, title: "Week 1 scores", lattice: "week1", fw: 0,
      body: () => `Score each state in week 1: its starting chance times its chance of giving week 1's rating. A bigger dot is a bigger score.`,
      math: () => M(msub(mi("δ", "mn", "delta"), mn("1"), "delta"), mo("("), mi("j", "", "j"), mo(")"), mo("="), msub(mi("p", "mn", "p0"), mn("0"), "p0"), mo("("), mi("j", "", "j"), mo(")"), msub(mi("B", "mg", "B"), row(mi("j", "", "j"), msub(mi("o"), mn("1"))), "B")),
      nums: (m) => [`δ₁ = ${m.d[0].map((x, k) => res(SCL[k], x)).join(", ")}`] },
    { phase: 1, title: "Keep the best way in", lattice: "week2D", fw: 1,
      body: () => `For ${sx(0)} in week 2, try each way in from week 1. Keep only the ${T("max", "best one")}, remember where it came from (a ${T("pointer", "back-pointer")}), then times the rating's chance.`,
      math: () => M(msub(mi("δ", "mn", "delta"), mi("t", "", "t"), "delta"), mo("("), mi("j", "", "j"), mo(")"), mo("="), msub(mi("B", "mg", "B"), row(mi("j", "", "j"), msub(mi("o"), mi("t"))), "B"), munder(mi("max", "", "max"), mi("i", "", "i"), "max"), msub(mi("δ", "mn", "delta"), row(mi("t"), mo("−"), mn("1")), "delta"), mo("("), mi("i", "", "i"), mo(")"), msub(mi("A", "", "A"), row(mi("i", "", "i"), mi("j", "", "j")), "A")),
      nums: (m) => [`from ${m.cand[0].map((x, i) => `${sx(i)} ${f3(x)}`).join(", ")}`, `best: from ${sx(argmax(m.cand[0]))}, × ${c("mg", fp(m.B[0][m.O[1]]))} = ${res("mn", m.d[1][0])}`] },
    { phase: 1, title: "Every state, every week", lattice: (cx) => "upto" + (cx.r + 1),
      body: () => `Do the same for every state in every week. Each dot keeps one arrow back to its best way in; all other ways in are dropped for good.`,
      math: () => M(mt("score"), mo("="), mt("rating"), mo("×"), mt("best way in", "", "max")),
      nums: (m) => [2, 3, 4, 5].map((t) => `week ${t + 1}: ${[0, 1, 2].map((j) => `${sx(j)}←${sx(m.bp[t][j])}`).join(" ")}`) },
    { phase: 2, title: "Trace back from the end", lattice: (cx) => cx.r >= 2 ? "path" : cx.r >= 1 ? "end" : "upto5",
      body: () => `In week 6, start at the state with the highest score. Then ${T("trace", "follow the back-pointers")} to week 1. That chain of states is the Viterbi path.`,
      math: () => M(mt("path"), mo("="), mt("trace back from "), munder(mi("max", "", "max"), mi("j", "", "j"), "max"), msub(mi("δ", "mn", "delta"), mn("6"), "delta"), mo("("), mi("j", "", "j"), mo(")")),
      nums: (m) => [`best in week 6: ${sx(m.path[5])}`, `path: ${m.path.map((s) => sx(s)).join(" ")}`] },
    { phase: 2, title: "Why week 4 stays put", lattice: "path", fw: 3,
      body: (m) => m.path[3] === 0
        ? `Week 4 was "ok", and filtering in part 7 said ${sx(m.filt[3])} for it. Viterbi also sees the "low" weeks after it, and compares staying in ${sx(0)} with leaving and coming back.`
        : `Here the whole path is ${sx(m.path[3])}: with ${m.kind === "ok5" ? `two "ok" weeks in a row` : `these ratings`}, explaining the "low" weeks as noise beats switching states.`,
      math: () => ML([mt("stay: "), ms(0), mo("→"), ms(0), mo("→"), ms(0)], [mt("switch: "), ms(0), mo("→"), ms(1), mo("→"), ms(0)]),
      nums: (m) => [`stay: ${fp(P0[0][0])} × ${c("mg", fp(m.B[0][1]))} × ${fp(P0[0][0])} = ${res("mr", m.stay)}`, `switch: ${fp(P0[0][1])} × ${c("mg", fp(m.B[1][1]))} × ${fp(P0[1][0])} = ${res("mr", m.sw, "f4")}`] },
    { phase: 2, title: "Filter or Viterbi?", lattice: "path", showFilt: true,
      body: (m) => { const diff = m.path.map((s, t) => s !== m.filt[t] ? t + 1 : 0).filter(Boolean);
        return `The small marks are the filter's week-by-week answer. ${diff.length ? `They differ in week${diff.length > 1 ? "s" : ""} ${diff.join(", ")}.` : `Here they agree every week.`} Use filtering for a decision this week; use Viterbi to label a finished record.`; } },
    { phase: 2, title: "Decoding, in one line", lattice: "path", litAll: true,
      body: () => `Viterbi keeps the best way into every state each week, then traces back. Part 9 learns A and B from ratings alone.` },
  ],
  build(svg, tappable) {
    const V = this.V = { dot: [], ptr: [], rt: [], fm: [] };
    for (let t = 0; t < 6; t++) V.rt.push(el("text", { x: VX[t], y: 28, "text-anchor": "middle", class: "big" }));
    V.rt.forEach((e) => svg.append(e));
    for (let j = 0; j < 3; j++) svg.append(el("text", { x: 22, y: VY[j] + 6, "text-anchor": "middle", class: "big " + TCL[j] }, ST[j]));
    V.faint = el("g", {}); svg.append(V.faint);
    for (let t = 1; t < 6; t++) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) V.faint.append(el("line", { x1: VX[t - 1], y1: VY[i], x2: VX[t], y2: VY[j], stroke: "#4d4139", "stroke-width": 1 }));
    const defs = el("defs", {}), mk = el("marker", { id: "ahp", viewBox: "0 0 10 10", refX: 7, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto" });
    mk.append(el("path", { d: "M1 1 L9 5 L1 9 Z", fill: "#cdbba8" })); defs.append(mk); svg.prepend(defs);
    for (let t = 0; t < 6; t++) { V.ptr.push([]); for (let j = 0; j < 3; j++) { const l = el("line", { class: "edge", "stroke-width": 2.5, "marker-end": "url(#ahp)" }); svg.append(l); V.ptr[t].push(l); } }
    V.pathLine = el("path", { d: "", fill: "none", stroke: "#f0c36b", "stroke-width": 7, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: 0.55 }); svg.append(V.pathLine);
    for (let t = 0; t < 6; t++) { V.dot.push([]); for (let j = 0; j < 3; j++) {
      const g = el("g", {}), w = el("g", { class: "node-g" }), halo = el("circle", { class: "halo", cx: VX[t], cy: VY[j], r: 22 });
      const c = el("circle", { class: "node " + FCL[j], cx: VX[t], cy: VY[j], r: 6, style: `fill:var(--s${ST[j]})` });
      w.append(halo, c); g.append(el("circle", { class: "hitbox", cx: VX[t], cy: VY[j], r: 22 }), w); svg.append(g);
      tappable(g, `d${t}${j}`, `Week ${t + 1}, ${SNAME[j]}`); V.dot[t].push({ g: w, c });
    } }
    for (let t = 0; t < 6; t++) { const f = el("path", { d: "", fill: "#f3e9dc" }); svg.append(f); V.fm.push(f); }
  },
  latMode(cx) { const v = cx.st.lattice; return typeof v === "function" ? v(cx) : v; },
  draw(cx) {
    const { m, st } = cx, V = this.V, mode = this.latMode(cx);
    const upto = mode === "week1" ? 0 : mode === "week2D" ? 1 : mode.startsWith("upto") ? +mode.slice(4) : mode === "all" ? -1 : 5;
    V.rt.forEach((e, t) => { e.textContent = RAT[m.O[t]]; e.setAttribute("class", "big" + (st.fw != null && st.fw !== t && !st.litAll ? " dim" : "")); });
    V.faint.setAttribute("class", mode === "all" ? "" : "off");
    const onPath = (t, j) => (mode === "path") && m.path[t] === j, end = mode === "end" || mode === "path";
    for (let t = 0; t < 6; t++) for (let j = 0; j < 3; j++) {
      const D = V.dot[t][j], known = t <= upto && !(mode === "week2D" && t === 1 && j !== 0);
      const mx = Math.max(...m.d[t]), rr = known ? 5 + 13 * Math.sqrt(m.d[t][j] / mx) : 5;
      D.c.setAttribute("r", rr.toFixed(1));
      const isF = (st.fw === t && known) || onPath(t, j) || (mode === "end" && t === 5 && m.path[5] === j);
      D.g.setAttribute("class", "node-g " + (isF ? "focus" : known || mode === "all" ? "lit" : "dim"));
      const L = V.ptr[t][j], showP = t >= 1 && t <= upto && known && (mode !== "week2D" || cx.r >= 2);
      if (showP) { const i = m.bp[t][j], x1 = VX[t - 1], y1 = VY[i], x2 = VX[t], y2 = VY[j], dx = x2 - x1, dy = y2 - y1, Ln = Math.hypot(dx, dy);
        L.setAttribute("x1", x1 + dx / Ln * 16); L.setAttribute("y1", y1 + dy / Ln * 16); L.setAttribute("x2", x2 - dx / Ln * 21); L.setAttribute("y2", y2 - dy / Ln * 21); }
      L.setAttribute("class", "edge" + (showP ? "" : " off"));
    }
    const pathOn = mode === "path";
    V.pathLine.setAttribute("d", pathOn ? m.path.map((j, t) => `${t ? "L" : "M"}${VX[t]} ${VY[j]}`).join(" ") : "");
    V.fm.forEach((f, t) => { const on = !!st.showFilt, y = VY[m.filt[t]] - 26, x = VX[t];
      f.setAttribute("d", on ? `M${x - 6} ${y - 6} L${x + 6} ${y - 6} L${x} ${y + 3} Z` : ""); });
  },
  part(id, cx) {
    const m = cx.m, t = +id[1], j = +id[2], mode = this.latMode(cx), v = (s) => `<span class="v">${s}</span>`;
    const upto = mode === "week1" ? 0 : mode === "week2D" ? 1 : mode.startsWith("upto") ? +mode.slice(4) : mode === "all" ? -1 : 5;
    if (t > upto || (mode === "week2D" && t === 1 && j !== 0)) return [`Week ${t + 1}, ${SNAME[j]}`, `Not scored yet. Week ${t + 1}'s rating was "${RAT[m.O[t]]}".`];
    const share = m.d[t][j] / sum(m.d[t]);
    return [`Week ${t + 1}, ${SNAME[j]}`, `Its best path holds ${v(pct(share))} of this week's total score.` + (t ? ` Best way in: from ${v(SNAME[m.bp[t][j]])}.` : ``) + (mode === "path" && m.path[t] === j ? ` It is on the Viterbi path.` : ``)];
  },
};
