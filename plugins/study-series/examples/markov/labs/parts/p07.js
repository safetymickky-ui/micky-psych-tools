/*META {"slug":"p07","title":"7 · Filtering: the forward algorithm","h1":"7 · Filtering, week by week","aria":"Six weeks of ratings across the top. Under each rating, a bar split into three colours shows the belief about the hidden mood state that week: how much chance is on depressed, euthymic and elevated. An outlined bar shows a prediction before the week's rating is used.","search":"A step-by-step phone lab on the forward algorithm for a hidden Markov model. The reader predicts each week's hidden mood state from last week, weighs it by the new rating, and rescales, watching a belief bar update week by week like Bayes' rule. Warm dark notebook look."}*/
const OB = [1, 0, 0, 1, 0, 0], CX = [52, 112, 172, 232, 292, 352], TOP = 44, BOT = 186, BWID = 30;
const PSTAR = [0.258, 0.663, 0.079];
const LAB = {
  mode: "computed",
  phases: ["Start", "One week", "Every week"],
  source: "Computed in this page. Toy numbers, not patient data.",
  next: null,
  init(S) { S.A = P0.map((r) => r.slice()); S.B = B0.map((r) => r.slice()); S.kind = "base"; },
  cases: {
    base: { set() {}, at: 0 },
    clear: { label: "Clearer ratings", at: 4, set(S) { S.B = [[0.9, 0.08, 0.02], [0.05, 0.9, 0.05], [0.02, 0.08, 0.9]]; S.kind = "clear"; } },
    sticky: { label: "Stickier moods", at: 5, set(S) { S.A = [[0.97, 0.025, 0.005], [0.01, 0.98, 0.01], [0.03, 0.05, 0.92]]; S.kind = "sticky"; } },
  },
  compute(S) {
    const prior = [], raw = [], post = [], Z = [];
    let a = null;
    for (let t = 0; t < 6; t++) {
      const pr = t ? vecMat(a, S.A) : PSTAR.slice(), w = pr.map((x, j) => x * S.B[j][OB[t]]), z = sum(w);
      prior.push(pr); raw.push(w); Z.push(z); a = w.map((x) => x / z); post.push(a);
    }
    return { A: S.A, B: S.B, prior, raw, post, Z, kind: S.kind };
  },
  checks(m) {
    let ok = true;
    for (let T = 1; T <= 6; T++) {          // the filter against adding up every hidden path of length T
      const marg = [0, 0, 0];
      for (let c = 0; c < 3 ** T; c++) { const s = Array.from({ length: T }, (_, t) => Math.floor(c / 3 ** t) % 3);
        let q = PSTAR[s[0]] * m.B[s[0]][OB[0]]; for (let t = 1; t < T; t++) q *= m.A[s[t - 1]][s[t]] * m.B[s[t]][OB[t]]; marg[s[T - 1]] += q; }
      const n = norm(marg); if (!n.every((x, j) => Math.abs(x - m.post[T - 1][j]) < 1e-12)) ok = false;
    }
    return [
      { name: "every belief sums to 1", pass: m.post.every((a) => Math.abs(sum(a) - 1) < 1e-12) },
      { name: "filter = brute force over all hidden paths", pass: ok },
      { name: "all values finite", pass: m.post.flat().every(Number.isFinite) },
    ];
  },
  gloss: {
    belief: ["Belief, αₜ", "Three chances that add up to 1: how likely each hidden state is this week, given every rating so far."],
    prior: ["Prior", "The belief before this week's rating is used. Week 1 uses the long-run mix; later weeks push last week's belief forward with A."],
    likelihood: ["Likelihood", "How well each state explains this week's rating: the column of B for that rating."],
    rescale: ["Rescale", "Divide the three products by their sum, so the belief adds up to 1 again. The sum is the chance of the rating itself."],
    bayes: ["Bayes' rule", "Posterior = prior × likelihood ÷ evidence. Filtering applies it once per week."],
    alpha: ["αₜ(j)", "The belief that the hidden state in week t is j, given ratings 1 to t."],
    A: ["A", "The transition matrix of the hidden states (the chain from parts 1–5)."],
    B: ["B", "The emission matrix: the chance of each rating from each hidden state."],
    Bo: ["B with oₜ", "The chance that state j gives this week's rating oₜ."],
    i: ["i", "Last week's hidden state."],
    j: ["j", "This week's hidden state."],
    sum: ["∑ᵢ", "Add over last week's three possible states."],
    p0: ["p₀", "The long-run mix from part 3, used as the belief before any rating."],
    t: ["t", "The week number."],
  },
  steps: [
    { phase: 0, title: "Ratings arrive one by one", show: [],
      body: () => `Six weekly ratings arrive, one per week. Filtering keeps a ${T("belief", "belief")} about the hidden state: three chances that add up to 1, updated after every rating.`,
      hint: "Each bar will split 100% among the three states. Tap a bar or a rating to ask about it." },
    { phase: 0, title: "Before any rating", show: [], ghost: 0, fw: 0,
      body: () => `Before week 1's rating, the best guess is the long-run mix from part 3. This guess is the ${T("prior", "prior")}: what we believe before the new evidence.`,
      math: () => M(mt("prior for week 1"), mo("="), msub(mi("p", "mn", "p0"), mn("0"), "p0")) },
    { phase: 1, title: "Week 1: weigh by the rating", show: (cx) => cx.r >= 2 ? [0] : [], ghost: (cx) => cx.r >= 2 ? null : 0, fw: 0,
      body: () => `Week 1 was "ok". Multiply each state's prior by its chance of giving "ok" (the ${T("likelihood", "likelihood")}), then ${T("rescale", "rescale")} so the three add up to 1.`,
      math: () => M(msub(mi("α", "mn", "alpha"), mn("1"), "alpha"), mo("∝"), mt("prior"), mo("×"), msub(mi("B", "mg", "Bo"), row(mi("j", "", "j"), mo(","), mt("ok")), "Bo")),
      nums: (m) => [`× ${c("mg", "B(ok)")}: ${m.raw[0].map((x, k) => c(SCL[k], f3(x))).join(", ")}`, `÷ ${f3(m.Z[0])} = ${m.post[0].map((x, k) => res(SCL[k], x, "f2")).join(", ")}`] },
    { phase: 1, title: "Week 2: predict", show: [0], ghost: (cx) => cx.r >= 1 ? 1 : null, fw: 1,
      body: () => `Before week 2's rating, move last week's belief one week forward with the chain A, exactly as forecasting did in part 2. This prediction is week 2's prior.`,
      math: () => M(mt("prior for week 2"), mo("="), msub(mi("α", "mn", "alpha"), mn("1"), "alpha"), mi("A", "", "A")),
      nums: (m) => [`α₁A = ${m.prior[1].map((x, k) => res(SCL[k], x)).join(", ")}`] },
    { phase: 1, title: "Week 2: weigh by the rating", show: (cx) => cx.r >= 2 ? [0, 1] : [0], ghost: (cx) => cx.r >= 2 ? null : 1, fw: 1,
      body: (m) => `Week 2 was "low". Weigh the prediction by each state's chance of "low", then rescale. ${m.post[1][0] > m.post[1][1] ? `Now ${sx(0)} leads.` : `${sx(0)} jumps, but ${sx(1)} still leads, because it was so likely beforehand.`}`,
      math: () => M(msub(mi("α", "mn", "alpha"), mn("2"), "alpha"), mo("∝"), row(msub(mi("α", "mn", "alpha"), mn("1"), "alpha"), mi("A", "", "A")), mo("×"), msub(mi("B", "mg", "Bo"), row(mi("j", "", "j"), mo(","), mt("low")), "Bo")),
      nums: (m) => [`× ${c("mg", "B(low)")}: ${m.raw[1].map((x, k) => c(SCL[k], f3(x))).join(", ")}`, `÷ ${f3(m.Z[1])} = ${m.post[1].map((x, k) => res(SCL[k], x, "f2")).join(", ")}`] },
    { phase: 2, title: "Weeks 3 to 6", show: (cx) => [0, 1, ...[2, 3, 4, 5].slice(0, cx.r)], fw: (cx) => cx.r ? cx.r + 1 : null,
      body: (m) => m.kind === "sticky" ? `With sticky moods, one "ok" in week 4 hardly moves the belief: switching states is rare, so a single rating is treated as noise.`
        : `The same two moves repeat: predict with A, weigh by B, rescale. The "ok" in week 4 moves the belief toward ${sx(1)}; the "low" weeks after move it back.`,
      math: () => M(mt("predict"), mo("→"), mt("weigh"), mo("→"), mt("rescale", "", "rescale")),
      nums: (m) => [2, 3, 4, 5].map((t) => { const b = argmax(m.post[t]); return `week ${t + 1} (${RAT[OB[t]]}): ${sx(b)} ${res(SCL[b], m.post[t][b], "pct")}`; }) },
    { phase: 2, title: "Bayes' rule, once a week", show: [0, 1, 2, 3, 4, 5], litAll: true,
      body: () => `Each update is ${T("bayes", "Bayes' rule")}: the prediction is the prior, the rating's column of B is the likelihood, and rescaling divides by the evidence. This loop is the forward algorithm.`,
      math: () => M(msub(mi("α", "mn", "alpha"), mi("t", "", "t"), "alpha"), mo("("), mi("j", "", "j"), mo(")"), mo("∝"), msub(mi("B", "mg", "Bo"), row(mi("j", "", "j"), msub(mi("o"), mi("t"))), "Bo"), munder(mo("∑"), mi("i", "", "i"), "sum"), msub(mi("α", "mn", "alpha"), row(mi("t"), mo("−"), mn("1")), "alpha"), mo("("), mi("i", "", "i"), mo(")"), msub(mi("A", "", "A"), row(mi("i", "", "i"), mi("j", "", "j")), "A")) },
    { phase: 2, title: "Filtering, in one line", show: [0, 1, 2, 3, 4, 5], litAll: true,
      body: () => `Filtering is predict, weigh, rescale, once per week. Part 8 instead finds the single best path using all six weeks.` },
  ],
  build(svg, tappable) {
    const V = this.V = { col: [] };
    for (let t = 0; t < 6; t++) {
      const x = CX[t], g = el("g", {}), w = el("g", {});
      const rt = el("text", { x, y: 26, "text-anchor": "middle", class: "big" }, RAT[OB[t]]);
      const frame = el("rect", { class: "box", x: x - BWID / 2, y: TOP, width: BWID, height: BOT - TOP, rx: 5, style: "fill:none" });
      const segs = [0, 1, 2].map((k) => el("rect", { class: "bar-r " + FCL[k], x: x - BWID / 2 + 2, width: BWID - 4, y: BOT, height: 0 }));
      const ghost = [0, 1, 2].map((k) => el("rect", { class: "bar-r", x: x - BWID / 2 + 2, width: BWID - 4, y: BOT, height: 0, fill: "none", stroke: `var(--s${ST[k]})`, "stroke-width": 2, "stroke-dasharray": "4 3" }));
      w.append(rt, frame, ...segs, ...ghost); g.append(el("rect", { class: "hitbox", x: x - 28, y: 8, width: 56, height: BOT - 4 }), w); svg.append(g);
      tappable(g, "w" + t, `Week ${t + 1}`);
      V.col.push({ g: w, rt, frame, segs, ghost });
    }
    V.pl = [0, 1, 2].map(() => label(svg, 0, 0, "big"));
  },
  val(cx, key) { const v = cx.st[key]; return typeof v === "function" ? v(cx) : v; },
  draw(cx) {
    const { m, st } = cx, V = this.V, show = this.val(cx, "show") || [], ghost = this.val(cx, "ghost"), fw = this.val(cx, "fw");
    const H = BOT - TOP - 4;
    V.col.forEach((c, t) => {
      const on = show.includes(t), gh = ghost === t, d = on ? m.post[t] : null, g = gh ? m.prior[t] : null;
      let y = BOT - 2;
      c.segs.forEach((r, k) => { const h = on ? H * d[k] : 0; y -= h; r.setAttribute("y", y); r.setAttribute("height", Math.max(0, h)); });
      y = BOT - 2;
      c.ghost.forEach((r, k) => { const h = gh ? H * g[k] : 0; y -= h; r.setAttribute("y", y); r.setAttribute("height", Math.max(0, h)); r.setAttribute("class", "bar-r" + (gh ? "" : " off")); });
      const focus = fw === t || (cx.k === 0);
      c.g.setAttribute("class", st.litAll ? "" : focus ? "focus" : fw != null ? "dim" : "");
      c.frame.style.stroke = fw === t && !st.litAll ? "var(--focus)" : "";
    });
    const src = fw != null && !st.litAll ? (ghost === fw ? m.prior[fw] : show.includes(fw) ? m.post[fw] : null) : null;
    V.pl.forEach((L, k) => {
      if (!src) return L.set("", false);
      const x = CX[fw], left = x > 300;
      let yTop = BOT - 2; for (let q = 0; q < k; q++) yTop -= (BOT - TOP - 4) * src[q];
      const mid = yTop - (BOT - TOP - 4) * src[k] / 2, yy = Math.min(BOT - 4, Math.max(TOP + 12, mid + 5));
      L.t.setAttribute("x", left ? x - BWID / 2 - 6 : x + BWID / 2 + 6); L.t.setAttribute("text-anchor", left ? "end" : "start");
      L.t.setAttribute("y", [yy, yy, yy][k]);
      L.set(`${ST[k]} ${pct(src[k])}`, src[k] >= 0.05, "big " + TCL[k]);
    });
    // keep the three % labels apart when two are close
    const ys = V.pl.map((L) => +L.t.getAttribute("y"));
    for (let k = 1; k < 3; k++) if (Math.abs(ys[k] - ys[k - 1]) < 18 && V.pl[k].t.textContent) { ys[k] = ys[k - 1] - 18; V.pl[k].t.setAttribute("y", ys[k]); V.pl[k].set(V.pl[k].t.textContent, !V.pl[k].t.classList.contains("off"), V.pl[k].t.getAttribute("class").replace(" off", "")); }
  },
  part(id, cx) {
    const m = cx.m, t = +id[1], show = this.val(cx, "show") || [], ghost = this.val(cx, "ghost");
    if (show.includes(t)) return [`Week ${t + 1} ("${RAT[OB[t]]}")`, `Belief after this rating: ${m.post[t].map((x, k) => `${ST[k]} <span class="v">${pct(x)}</span>`).join(", ")}.`];
    if (ghost === t) return [`Week ${t + 1}: prediction`, `Before the rating is used: ${m.prior[t].map((x, k) => `${ST[k]} <span class="v">${pct(x)}</span>`).join(", ")}.`];
    return [`Week ${t + 1}: rating "${RAT[OB[t]]}"`, `Not used yet. Its belief bar appears when the filter reaches week ${t + 1}.`];
  },
};
