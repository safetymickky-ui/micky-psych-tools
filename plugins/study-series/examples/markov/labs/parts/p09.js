/*META {"slug":"p09","title":"9 · Learning the model from ratings (Baum–Welch)","h1":"9 · Learning A and B","aria":"Left: a three by three grid of the fitted emission chances, one row per hidden state and one column per rating; a darker cell is a higher chance. Below it, soft guesses of the hidden state for one person's first weeks. Right: the log-likelihood of the ratings, climbing with each round of fitting.","search":"A step-by-step phone lab on the Baum–Welch algorithm, the expectation–maximisation method that fits a hidden Markov model from ratings alone. The reader starts from a random guess, reveals soft guesses of the hidden states and the fractional counts, watches the log-likelihood climb, names the fitted states and compares several starts. Warm dark notebook look."}*/
const GX0 = 70, GCW = 46, GCH = 30, GY0 = 50, CH0 = 250, CH1 = 388, CY0 = 150, CY1 = 40, NW = 13;
const PSTAR = [0.258, 0.663, 0.079];
function simulate(nPeople, nWeeks, seed) {
  const rng = mulberry32(seed), seqs = [];
  for (let p = 0; p < nPeople; p++) { const o = []; let s = draw(PSTAR, rng()); for (let t = 0; t < nWeeks; t++) { o.push(draw(B0[s], rng())); s = draw(P0[s], rng()); } seqs.push(o); }
  return seqs;
}
function randRows(rng) { return [0, 1, 2].map(() => norm([0, 1, 2].map(() => 0.2 + rng()))); }
// one person's soft guesses under a given model (forward-backward), for the picture
function softGuess(o, pi, A, B) {
  const T = o.length, al = [], cs = [];
  let a = pi.map((x, j) => x * B[j][o[0]]), c = sum(a); a = a.map((x) => x / c); al.push(a); cs.push(c);
  for (let t = 1; t < T; t++) { a = vecMat(a, A).map((x, j) => x * B[j][o[t]]); c = sum(a); a = a.map((x) => x / c); al.push(a); cs.push(c); }
  const be = Array(T); be[T - 1] = [1, 1, 1];
  for (let t = T - 2; t >= 0; t--) be[t] = [0, 1, 2].map((i) => [0, 1, 2].reduce((s, j) => s + A[i][j] * B[j][o[t + 1]] * be[t + 1][j], 0) / cs[t + 1]);
  return al.map((x, t) => norm(x.map((v, j) => v * be[t][j])));
}
// EM (Baum-Welch) on flat arrays, fast enough to run in the page
function fit(seqs, start, rounds, keep) {
  const rng = mulberry32(start === "lean" ? 101 : start);
  let Ar, Br;
  if (start === "lean") { Ar = [[0.8, 0.1, 0.1], [0.1, 0.8, 0.1], [0.1, 0.1, 0.8]].map((r) => norm(r.map((x) => x + 0.05 * rng()))); Br = [[0.5, 0.3, 0.2], [0.2, 0.6, 0.2], [0.2, 0.3, 0.5]].map((r) => norm(r.map((x) => x + 0.05 * rng()))); }
  else { Ar = randRows(rng); Br = randRows(rng); }
  let pi = [1 / 3, 1 / 3, 1 / 3];
  const A = new Float64Array(9), B = new Float64Array(9); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { A[3 * i + j] = Ar[i][j]; B[3 * i + j] = Br[i][j]; }
  const T = seqs[0].length, al = new Float64Array(3 * T), be = new Float64Array(3 * T), cs = new Float64Array(T);
  const LLs = [], snap = {}, mat = (F) => [0, 1, 2].map((i) => [F[3 * i], F[3 * i + 1], F[3 * i + 2]]);
  for (let it = 0; it <= rounds; it++) {
    let LL = 0; const aPi = [0, 0, 0], xi = new Float64Array(9), gA = [0, 0, 0], gB = new Float64Array(9), g = [0, 0, 0];
    for (const o of seqs) {
      let c = 0; for (let j = 0; j < 3; j++) { al[j] = pi[j] * B[3 * j + o[0]]; c += al[j]; } cs[0] = c; for (let j = 0; j < 3; j++) al[j] /= c; LL += Math.log(c);
      for (let t = 1; t < T; t++) { const b = 3 * (t - 1), k = o[t]; c = 0; for (let j = 0; j < 3; j++) { const v = (al[b] * A[j] + al[b + 1] * A[3 + j] + al[b + 2] * A[6 + j]) * B[3 * j + k]; al[3 * t + j] = v; c += v; } cs[t] = c; for (let j = 0; j < 3; j++) al[3 * t + j] /= c; LL += Math.log(c); }
      be[3 * T - 3] = be[3 * T - 2] = be[3 * T - 1] = 1;
      for (let t = T - 2; t >= 0; t--) { const n = 3 * (t + 1), k = o[t + 1], w0 = B[k] * be[n], w1 = B[3 + k] * be[n + 1], w2 = B[6 + k] * be[n + 2], ci = cs[t + 1];
        for (let i = 0; i < 3; i++) be[3 * t + i] = (A[3 * i] * w0 + A[3 * i + 1] * w1 + A[3 * i + 2] * w2) / ci;
        for (let i = 0; i < 3; i++) { const a = al[3 * t + i] / ci; xi[3 * i] += a * A[3 * i] * w0; xi[3 * i + 1] += a * A[3 * i + 1] * w1; xi[3 * i + 2] += a * A[3 * i + 2] * w2; } }
      for (let t = 0; t < T; t++) { const q0 = al[3 * t] * be[3 * t], q1 = al[3 * t + 1] * be[3 * t + 1], q2 = al[3 * t + 2] * be[3 * t + 2], z = q0 + q1 + q2, k = o[t], q = [q0 / z, q1 / z, q2 / z];
        for (let j = 0; j < 3; j++) { gB[3 * j + k] += q[j]; g[j] += q[j]; if (t < T - 1) gA[j] += q[j]; if (t === 0) aPi[j] += q[j]; } }
    }
    LLs.push(LL);
    if (keep.includes(it)) snap[it] = { LL, pi: pi.slice(), A: mat(A), B: mat(B), cntLow: gB[0], cnt: g[0] };
    const sp = aPi[0] + aPi[1] + aPi[2]; pi = aPi.map((x) => x / sp);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { A[3 * i + j] = xi[3 * i + j] / gA[i]; B[3 * i + j] = gB[3 * i + j] / g[i]; }
  }
  return { LLs, snap, rounds };
}
const ROUNDS = 150, SHOW = [0, 1, 5, 20, ROUNDS];
const LAB = {
  mode: "computed",
  phases: ["Setup", "One round", "Repeat", "Use it"],
  source: "Computed in this page: EM on simulated toy ratings. Not patient data.",
  next: null,
  init(S) { S.people = 100; S.start = "lean"; },
  cases: {
    base: { set() {}, at: 0 },
    few: { label: "Only 8 people", at: 6, set(S) { S.people = 8; } },
    rand: { label: "A random start", at: 4, set(S) { S.start = 3; } },
  },
  compute(S) {
    const seqs = simulate(S.people, 52, 21), f = fit(seqs, S.start, ROUNDS, SHOW), fin = f.snap[ROUNDS];
    const order = [0, 1, 2].sort((a, b) => fin.B[b][0] - fin.B[a][0]);   // name states by how often they say "low"
    const err = Math.max(...order.flatMap((j, n) => fin.B[j].map((x, k) => Math.abs(x - B0[n][k]))));
    const s0 = f.snap[0], G = softGuess(seqs[0], s0.pi, s0.A, s0.B);
    const ex = { t: 2, k: seqs[0][2] };
    const m = { seqs, f, order, err, G, ex, people: S.people, N: S.people * 52, start: S.start, _multi: null };
    m.multi = () => m._multi || (m._multi = [S.start, 3, 4, 5, 7].map((sd, i) => i === 0 ? f.LLs : fit(seqs, sd, 100, []).LLs));
    return m;
  },
  checks(m) {
    const mono = m.f.LLs.every((x, i) => !i || x >= m.f.LLs[i - 1] - 1e-7);
    return [
      { name: "EM never lowers the log-likelihood", pass: mono },
      { name: "fitted rows of A and B sum to 1", pass: SHOW.every((i) => rowsSumTo1(m.f.snap[i].A) && rowsSumTo1(m.f.snap[i].B)) },
      { name: "soft guesses sum to 1 every week", pass: m.G.every((v) => Math.abs(sum(v) - 1) < 1e-9) },
      { name: "all values finite", pass: m.f.LLs.every(Number.isFinite) },
    ];
  },
  gloss: {
    Pr: ["Pr( … | … )", "The probability of the first part, given the second."],
    s: ["sₜ", "The hidden state in week t."],
    max: ["max over j, k", "The largest value over every row j and column k."],
    Bhat: ["B̂ⱼₖ", "The fitted emission chance."],
    Btrue: ["Bⱼₖ", "The true emission chance of the toy model, known only because we simulated the data."],
    em: ["EM (expectation–maximisation)", "A loop for models with hidden parts: guess the hidden parts from the current model (E-step), refit the model to those guesses (M-step), and repeat."],
    bw: ["Baum–Welch", "The name of the EM loop for hidden Markov models."],
    soft: ["Soft guess, γₜ(j)", "For one week: the chance of each hidden state given all of that person's ratings, before and after. Three numbers that add up to 1."],
    fb: ["Forward–backward", "Filtering (part 7) run forward, plus the same idea run backward from the last week, so each week's guess uses all the ratings."],
    frac: ["Fractional counts", "Like part 5's counts, but each week adds its soft guess (say 0.7 to one state and 0.3 to another) instead of a whole 1."],
    ll: ["Log-likelihood", "The log of the chance of all the ratings under the current A and B. Higher means the model explains the ratings better."],
    local: ["Local maximum", "A model that no small change improves, but that is not the best one. EM can stop at one, so it is run from several starts."],
    label: ["Label switching", "EM numbers the hidden states 1, 2, 3 in no meaningful order. We name them afterwards from what they emit."],
    bic: ["BIC", "A score that rewards a high log-likelihood and penalises extra parameters. It helps compare fits with different numbers of states."],
    B: ["B", "The emission matrix: each hidden state's chance of giving each rating."],
    gamma: ["γₜ(j)", "The soft guess that the hidden state in week t is j."],
    k: ["k", "A rating: low, ok or high."],
    j: ["j", "A hidden state of the fit."],
    t: ["t", "A week of one person's record."],
    sum: ["∑ₜ", "Add over every week of every person."],
    gap: ["Largest gap", "The biggest difference between a fitted entry of B and the true toy value. We can check it only because we made the data."],
  },
  steps: [
    { phase: 0, title: "Only ratings", it: null,
      body: (m) => `Here are ${m.N.toLocaleString("en")} weekly ratings: ${m.people} people, 52 weeks each (simulated from the toy model). No mood state was recorded, so A and B cannot be counted as in part 5.`,
      hint: "The grid will hold B: rows are hidden states, columns are ratings. Tap a cell or the chart." },
    { phase: 0, title: "Start from a guess", it: 0, row: 0,
      body: (m) => `${T("bw", "Baum–Welch")} starts from a guess of A and B. ` + (m.start === "lean" ? `Here each state leans a little toward a different rating.` : `Here the guess is random.`) + ` A darker cell is a higher chance.`,
      math: () => M(msub(mi("B", "mg", "B"), row(mi("j", "", "j"), mi("k", "", "k")), "B"), mt(" at round 0"), mo("="), mt("a guess")) },
    { phase: 1, title: "Guess the hidden weeks", it: 0, strip: true,
      body: () => `With the current guess, work out for every week how likely each hidden state was, using all the ratings before and after it (${T("fb", "forward–backward")}). These are ${T("soft", "soft guesses")}.`,
      math: () => M(msub(mi("γ", "mn", "gamma"), mi("t", "", "t"), "gamma"), mo("("), mi("j", "", "j"), mo(")"), mo("="), mi("Pr", "", "Pr"), mo("("), msub(mi("s", "", "s"), mi("t", "", "t"), "s"), mo("="), mi("j", "", "j"), mo("|"), mt("all ratings"), mo(")")),
      nums: (m) => { const g = m.G[m.ex.t]; return [`person 1, week ${m.ex.t + 1} ("${RAT[m.ex.k]}"): ${g.map((x, j) => `state ${j + 1} ${res("", x, "pct")}`).join(", ")}`]; } },
    { phase: 1, title: "Count with fractions", it: (cx) => cx.r >= 2 ? 1 : 0, row: 0,
      body: () => `Refit B as in part 5, but every week adds its soft guess instead of a whole 1: ${T("frac", "fractional counts")}. One E-step plus one M-step is one round of ${T("em", "EM")}.`,
      math: () => M(msub(mi("B", "mg", "B"), row(mi("j", "", "j"), mi("k", "", "k")), "B"), mo("="), frac(row(munder(mo("∑"), row(mi("t"), mo(":"), msub(mi("o"), mi("t")), mo("="), mi("k", "", "k")), "sum"), msub(mi("γ", "mn", "gamma"), mi("t"), "gamma"), mo("("), mi("j", "", "j"), mo(")")), row(munder(mo("∑"), mi("t"), "sum"), msub(mi("γ", "mn", "gamma"), mi("t"), "gamma"), mo("("), mi("j", "", "j"), mo(")")))),
      nums: (m) => { const s0 = m.f.snap[0]; return [`state 1, "low": ${f1(s0.cntLow)} / ${f1(s0.cnt)} = ${res("mg", s0.cntLow / s0.cnt, "f2")}`, `row 1 now: ${m.f.snap[1].B[0].map((x) => res("mg", x, "f2")).join(", ")}`]; } },
    { phase: 2, title: "Repeat until it settles", it: (cx) => SHOW[cx.r], row: 0, chart: true,
      body: () => `Each round can only raise the ${T("ll", "log-likelihood")} or keep it, so the curve climbs and then flattens. The grid settles at the same time.`,
      math: () => M(mt("E-step"), mo("→"), mt("M-step"), mo("→"), mt("repeat")),
      nums: (m) => SHOW.slice(1).map((n) => `after ${n} round${n > 1 ? "s" : ""}: ${res("mr", m.f.LLs[n], "f1")}`) },
    { phase: 2, title: "Several starts", it: ROUNDS, chart: true, allRuns: (cx) => cx.r >= 1,
      body: (m) => `EM can stop on a ${T("local", "local maximum")}. So fit again from other random starts and keep the highest. Each faint curve is another start.`,
      math: () => M(mt("keep the best start")),
      nums: (m) => { const fin = m.multi().map((L) => L[L.length - 1]), b = argmax(fin); return [`5 starts end at: ${fin.map((x, i) => i === b ? res("mr", x, "f1") : f1(x)).join(", ")}`]; } },
    { phase: 3, title: "Name the states", it: ROUNDS, named: (cx) => cx.r >= 1, row: (cx) => cx.r >= 1 ? 0 : null,
      body: (m) => `The fit numbers its states in no order (${T("label", "label switching")}). Name each by what it emits: the state that most often gives "low" is ${sx(0)}. ` + (m.err < 0.12 ? `The fitted B is close to the truth.` : m.people < 20 ? `With so few ratings the fit is rough.` : `This start stopped at a local maximum, so the fit is far off.`),
      math: () => M(mt("largest gap", "", "gap"), mo("="), munder(mi("max", "", "max"), row(mi("j", "", "j"), mo(","), mi("k", "", "k")), "max"), mo("|"), msub(hat(mi("B", "mg", "Bhat"), "Bhat"), row(mi("j", "", "j"), mi("k", "", "k")), "Bhat"), mo("−"), msub(mi("B", "mg", "Btrue"), row(mi("j", "", "j"), mi("k", "", "k")), "Btrue"), mo("|")),
      nums: (m) => [`fitted ${sx(0)} row: ${m.f.snap[ROUNDS].B[m.order[0]].map((x) => res("mg", x, "f2")).join(", ")} (true 0.70, 0.25, 0.05)`, `largest gap: ${res("mr", m.err, "f2")}`] },
    { phase: 3, title: "How many states?", it: ROUNDS, named: () => true,
      body: () => `EM fits the number of states you choose; it does not find it. Fits with 2, 3 or 4 states are compared with a score such as ${T("bic", "BIC")}, and the states must still make clinical sense.` },
    { phase: 3, title: "Learning, in one line", it: ROUNDS, named: () => true, litAll: true, chart: true,
      body: () => `Baum–Welch guesses the hidden weeks, refits by fractional counting, and repeats. Part 10 adds choices and rewards.` },
  ],
  build(svg, tappable) {
    const V = this.V = { cell: [] };
    V.hd = RAT.map((r, k) => { const t = el("text", { x: GX0 + 30 + k * GCW, y: GY0 - 10, "text-anchor": "middle", class: "cap" }, r); svg.append(t); return t; });
    V.rl = [0, 1, 2].map((j) => { const t = el("text", { x: GX0 - 16, y: GY0 + j * (GCH + 6) + GCH / 2 + 5, "text-anchor": "middle", class: "big" }); svg.append(t); return t; });
    for (let j = 0; j < 3; j++) { V.cell.push([]); for (let k = 0; k < 3; k++) {
      const g = el("g", {}), w = el("g", {}), x = GX0 + 7 + k * GCW, y = GY0 + j * (GCH + 6);
      const r = el("rect", { class: "box", x, y, width: GCW - 6, height: GCH, rx: 7 }), t = el("text", { x: x + (GCW - 6) / 2, y: y + GCH / 2 + 5, "text-anchor": "middle", class: "big" });
      w.append(r, t); g.append(w); svg.append(g); tappable(g, `c${j}${k}`, `Hidden state ${j + 1}, rating ${RAT[k]}`); V.cell[j].push({ g: w, r, t });
    } }
    V.strip = el("g", {}); svg.append(V.strip); V.sb = [];
    for (let t = 0; t < NW; t++) { const col = []; for (let j = 0; j < 3; j++) { const r = el("rect", { x: 30 + t * 15, width: 12, y: 200, height: 0, class: "bar-r" }); V.strip.append(r); col.push(r); } V.sb.push(col); }
    V.stripCap = el("text", { x: 30, y: 246, class: "cap" }, "person 1, weeks 1–13"); svg.append(V.stripCap);
    const cg = el("g", {}), cw = el("g", {}); cg.append(el("rect", { class: "hitbox", x: CH0 - 6, y: CY1 - 6, width: CH1 - CH0 + 12, height: CY0 - CY1 + 12 }), cw); svg.append(cg);
    tappable(cg, "chart", "The log-likelihood after each round");
    cw.append(el("line", { x1: CH0, y1: CY0, x2: CH1, y2: CY0, stroke: "#4d4139", "stroke-width": 1.5 }), el("line", { x1: CH0, y1: CY1, x2: CH0, y2: CY0, stroke: "#4d4139", "stroke-width": 1.5 }));
    V.others = [1, 2, 3, 4].map(() => { const p = el("path", { d: "", fill: "none", stroke: "#a08e7e", "stroke-width": 1.5, opacity: 0.7 }); cw.append(p); return p; });
    V.curve = el("path", { d: "", fill: "none", stroke: "#f0c36b", "stroke-width": 3, "stroke-linecap": "round" }); cw.append(V.curve);
    V.dot = el("circle", { r: 5.5, fill: "#f0c36b", stroke: "#2a2320", "stroke-width": 2 }); cw.append(V.dot);
    V.chartCap = el("text", { x: CH0, y: CY0 + 20, class: "cap" }, "log-likelihood by round"); cw.append(V.chartCap);
    V.chartG = cw;
  },
  v(cx, key) { const x = cx.st[key]; return typeof x === "function" ? x(cx) : x; },
  draw(cx) {
    const { m, st } = cx, V = this.V, it = this.v(cx, "it"), named = !!this.v(cx, "named"), rowF = this.v(cx, "row");
    const H = it == null ? null : m.f.snap[it];
    const order = named ? m.order : [0, 1, 2];
    for (let n = 0; n < 3; n++) {
      const j = order[n];
      V.rl[n].textContent = named ? ST[n] : String(n + 1); V.rl[n].setAttribute("class", "big" + (named ? " " + TCL[n] : ""));
      for (let k = 0; k < 3; k++) {
        const C = V.cell[n][k], val = H ? H.B[j][k] : 0;
        C.r.style.fill = H ? (named ? `var(--s${ST[n]})` : "var(--give)") : ""; C.r.style.fillOpacity = H ? (0.1 + 0.8 * val).toFixed(2) : "";
        const showT = !!H && rowF === n && !st.litAll;
        C.t.textContent = H ? f2(val) : ""; C.t.setAttribute("class", "big" + (showT ? "" : " off"));
        C.g.setAttribute("class", rowF === n && !st.litAll ? "focus" : "");
      }
    }
    const showStrip = !!st.strip;
    V.strip.setAttribute("class", showStrip ? "" : "off"); V.stripCap.setAttribute("class", "cap" + (showStrip ? "" : " off"));
    if (showStrip) V.sb.forEach((col, t) => { let y = 236; col.forEach((r, j) => { const h = 34 * m.G[t][j]; y -= h; r.setAttribute("y", y); r.setAttribute("height", h); r.style.fill = ["#6d5f55", "#a08e7e", "#e8dccd"][j]; r.setAttribute("stroke", t === m.ex.t ? "#f0c36b" : "none"); r.setAttribute("stroke-width", 2); }); });
    const showChart = !!st.chart;
    V.chartG.setAttribute("class", showChart ? "" : "off");
    if (showChart) {
      const showAll = !!this.v(cx, "allRuns") || cx.k > 5, curves = showAll ? m.multi() : [m.f.LLs];
      const all = curves.flatMap((L) => L.slice(1)), lo = Math.min(...all), hi = Math.max(...all);
      const X = (i) => CH0 + (CH1 - CH0) * i / ROUNDS, Y = (v) => CY0 - (CY0 - CY1) * Math.max(0, (v - lo)) / (hi - lo || 1);
      const upto = it == null ? 0 : it;
      const pathOf = (L, n) => L.slice(1, n + 1).map((x, i) => `${i ? "L" : "M"}${X(i + 1).toFixed(1)} ${Y(x).toFixed(1)}`).join(" ");
      V.curve.setAttribute("d", upto >= 1 ? pathOf(m.f.LLs, upto) : "");
      V.dot.setAttribute("cx", X(Math.max(1, upto))); V.dot.setAttribute("cy", Y(m.f.LLs[Math.max(1, upto)]));
      V.others.forEach((p, i) => p.setAttribute("d", showAll ? pathOf(curves[i + 1], curves[i + 1].length - 1) : ""));
    }
  },
  part(id, cx) {
    const m = cx.m, it = this.v(cx, "it"), v = (s) => `<span class="v">${s}</span>`;
    if (id === "chart") return ["Log-likelihood", it == null || !cx.st.chart ? "It appears at step 5." : `After round ${v(it)}: ${v(f1(m.f.LLs[it]))}. Higher means the model explains the ratings better.`];
    const n = +id[1], k = +id[2], named = !!this.v(cx, "named"), j = named ? m.order[n] : n;
    if (it == null) return [`State ${n + 1}, rating ${RAT[k]}`, "Empty until the first guess at step 2."];
    return [`${named ? SNAME[n] : "State " + (n + 1)}, "${RAT[k]}"`, `After round ${it}, the chance this state gives "${RAT[k]}" is ${v(f2(m.f.snap[it].B[j][k]))}.`];
  },
};
