/*META {"slug":"p04","title":"4 · How long an episode lasts","h1":"4 · How long a stay lasts","aria":"A bar chart of how likely a stay in one mood state is to last 1, 2, 3 and up to 15 weeks. The first bar is the tallest and each later bar is shorter by the same factor. A dashed line marks the average length of a stay.","search":"A step-by-step phone lab on how long a stay in one state of a Markov chain lasts. The reader builds the geometric distribution bar by bar, reveals the average length, and sees that the chance of leaving does not change with time already spent. Warm dark notebook look."}*/
const X0 = 46, X1 = 382, Y0 = 194, Y1 = 40, KMAX = 15, BW = (X1 - X0) / KMAX;
const LAB = {
  mode: "computed",
  phases: ["One stay", "Its length", "No memory"],
  source: "Computed in this page. Toy numbers, not patient data.",
  next: null,
  init(S) { S.s = 0; S.stay = P0[0][0]; },
  cases: {
    base: { set() {}, at: 0 },
    sticky: { label: "Stickier depression", at: 3, set(S) { S.stay = 0.95; } },
    elev: { label: "A stay in M", at: 1, set(S) { S.s = 2; S.stay = P0[2][2]; } },
  },
  compute(S) {
    const q = S.stay, k = Array.from({ length: KMAX }, (_, i) => i + 1);
    const pk = k.map((n) => Math.pow(q, n - 1) * (1 - q));
    const surv = k.map((n) => Math.pow(q, n));            // still in the state after n weeks
    return { q, s: S.s, pk, surv, mean: 1 / (1 - q), ymax: (1 - q) * 1.12 };
  },
  checks(m) {
    let tot = 0, mean = 0; for (let n = 1; n <= 5000; n++) { const p = Math.pow(m.q, n - 1) * (1 - m.q); tot += p; mean += n * p; }
    return [
      { name: "the lengths' chances sum to 1", pass: Math.abs(tot - 1) < 1e-9 },
      { name: "mean = 1 / (1 − stay chance)", pass: Math.abs(mean - m.mean) < 1e-6 },
      { name: "chance of leaving is the same every week", pass: m.pk.slice(1).every((p, i) => Math.abs(p / m.surv[i] - (1 - m.q)) < 1e-12) },
      { name: "all values finite", pass: m.pk.every(Number.isFinite) },
    ];
  },
  gloss: {
    stay: ["A stay", "An unbroken run of weeks in one state, from the week it starts to the last week before the person leaves."],
    geometric: ["Geometric distribution", "The pattern of waiting times when the same chance decides every week: each bar is the one before times the chance of staying."],
    mean: ["Average (mean) length", "The length of a stay averaged over very many stays. Written 𝔼[stay], the expected value."],
    memoryless: ["No memory", "The chance of leaving next week does not depend on how long the stay has lasted. It follows from the Markov property."],
    Pss: ["Pₛₛ", "The chance of staying in the same state one more week, the loop on that state in part 1."],
    leave: ["1 − Pₛₛ", "The chance of leaving the state in a given week."],
    k: ["k", "The length of the stay in weeks: 1, 2, 3, …"],
    E: ["𝔼[ ]", "The expected value: the average over very many repeats."],
    Pr: ["Pr( … )", "The probability of what is inside the brackets."],
    given: ["The bar |", "Read it as \"given that\"."],
  },
  steps: [
    { phase: 0, title: "One stay in a state", show: 0,
      body: (m) => `Follow one ${T("stay", "stay")} in ${sx(m.s)}. It starts the week the person becomes ${SNAME[m.s]} and ends the week they leave. Every week the chain decides again: stay or leave.`,
      hint: "Each bar will be the chance that a stay lasts exactly that many weeks. Tap a bar to ask about it." },
    { phase: 0, title: "Leaving after one week", show: 1, focus: [1],
      body: (m) => `A stay of exactly 1 week means leaving straight away. The chance of leaving in any week is one minus the loop's chance, ${fp(m.q)}.`,
      math: (m) => M(mi("Pr", "", "Pr"), mo("("), mn("1"), mt(" week"), mo(")"), mo("="), mn("1"), mo("−"), msub(mi("P", "", "Pss"), row(ms(m.s), ms(m.s)), "Pss")),
      nums: (m) => [`1 − ${fp(m.q)} = ${res("mr", m.pk[0])}`] },
    { phase: 0, title: "Exactly two weeks", show: 2, focus: [2],
      body: (m) => `Two weeks means staying once, then leaving. Two separate weekly decisions, so their chances multiply.`,
      math: (m) => M(mi("Pr", "", "Pr"), mo("("), mn("2"), mt(" weeks"), mo(")"), mo("="), msub(mi("P", "", "Pss"), row(ms(m.s), ms(m.s)), "Pss"), mo("×"), mo("("), mn("1"), mo("−"), msub(mi("P", "", "Pss"), row(ms(m.s), ms(m.s)), "Pss"), mo(")")),
      nums: (m) => [`${fp(m.q)} × ${fp(1 - m.q)} = ${res("mr", m.pk[1])}`] },
    { phase: 1, title: "Any length k", show: KMAX, focus: [3, 10],
      body: (m) => `A stay of k weeks is k − 1 stays, then one leave. Each bar is the one before times ${fp(m.q)}, a ${T("geometric", "geometric distribution")}.` + (m.q > 0.9 ? ` With a sticky loop the bars stay low and spread far.` : ``),
      math: (m) => M(mi("Pr", "", "Pr"), mo("("), mi("k", "", "k"), mt(" weeks"), mo(")"), mo("="), msubsup(mi("P", "", "Pss"), row(ms(m.s), ms(m.s)), row(mi("k", "", "k"), mo("−"), mn("1")), "Pss"), mo("("), mn("1"), mo("−"), msub(mi("P", "", "Pss"), row(ms(m.s), ms(m.s)), "Pss"), mo(")")),
      nums: (m) => [`k = 3: ${fp(m.q)}² × ${fp(1 - m.q)} = ${res("mr", m.pk[2])}`, `k = 10: ${fp(m.q)}⁹ × ${fp(1 - m.q)} = ${res("mr", m.pk[9])}`] },
    { phase: 1, title: "The average stay", show: KMAX, meanAt: 1,
      body: (m) => `Averaged over many stays, the length is one divided by the weekly chance of leaving. That ${T("mean", "average")} is ${f1(m.mean)} weeks here.`,
      math: (m) => M(mi("𝔼", "", "E"), mo("["), mt("stay"), mo("]"), mo("="), frac(mn("1"), row(mn("1"), mo("−"), msub(mi("P", "", "Pss"), row(ms(m.s), ms(m.s)), "Pss")))),
      nums: (m) => [`1 / ${fp(1 - m.q)} = ${res("mr", m.mean, "f1")} weeks`] },
    { phase: 2, title: "No memory of time spent", show: KMAX, focus: [2, 11], mean: true,
      body: (m) => `Among stays still going after k weeks, the share that ends next week is always ${fp(1 - m.q)}. The chain ${T("memoryless", "does not remember")} how long the stay has lasted.`,
      math: (m) => M(mi("Pr", "", "Pr"), mo("("), mt("leave next week"), mo("|"), mt("in for "), mi("k", "", "k"), mo(")")).replace('<mo stretchy="false">|</mo>', '<mo stretchy="false" data-term="given">|</mo>'),
      nums: (m) => [`k = 1: ${f3(m.pk[1])} / ${f3(m.surv[0])} = ${res("mr", m.pk[1] / m.surv[0], "f2")}`, `k = 10: ${f4(m.pk[10])} / ${f4(m.surv[9])} = ${res("mr", m.pk[10] / m.surv[9], "f2")}`] },
    { phase: 2, title: "Stay length, in one line", show: KMAX, mean: true, litAll: true,
      body: () => `Stay lengths are geometric, and the first week is always the most likely. Part 5 estimates the chances from data.` },
  ],
  build(svg, tappable) {
    const V = this.V = { bars: [] };
    svg.append(el("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: "#4d4139", "stroke-width": 1.5 }));
    for (let i = 0; i < KMAX; i++) {
      const g = el("g", {}), w = el("g", {}), x = X0 + i * BW + 2.5;
      const glow = el("rect", { x: x - 3, width: BW - 5 + 6, y: Y0, height: 0, rx: 5, fill: "#f0c36b", opacity: 0 });
      const r = el("rect", { class: "box bar-r", x, width: BW - 5, y: Y0, height: 0, rx: 3 });
      w.append(glow, r); g.append(el("rect", { class: "hitbox", x: x - 1, width: BW - 3, y: Y1 - 10, height: Y0 - Y1 + 10 }), w); svg.append(g);
      tappable(g, "b" + (i + 1), `The chance that a stay lasts ${i + 1} weeks`);
      V.bars.push({ g: w, r, glow });
    }
    for (const k of [1, 5, 10, 15]) svg.append(el("text", { x: X0 + (k - 0.5) * BW, y: Y0 + 20, "text-anchor": "middle", class: "cap" }, String(k)));
    svg.append(el("text", { x: X0 + 7.5 * BW, y: Y0 + 40, "text-anchor": "middle", class: "cap" }, "length of the stay, in weeks"));
    V.meanLine = el("line", { y1: Y1 - 14, y2: Y0, stroke: "#f0c36b", "stroke-width": 2, "stroke-dasharray": "5 5" }); svg.append(V.meanLine);
    V.meanLab = label(svg, 0, Y1 - 18, "tF");
    V.val = [label(svg, 0, 0, "big"), label(svg, 0, 0, "big")];
  },
  draw(cx) {
    const { m, st, r } = cx, V = this.V, focus = new Set(st.focus || []);
    const H = (p) => (Y0 - Y1) * p / m.ymax;
    const showN = st.show;
    V.bars.forEach((b, i) => {
      const k = i + 1, on = k <= showN, h = on ? H(m.pk[i]) : 0;
      b.r.setAttribute("y", Y0 - h); b.r.setAttribute("height", h);
      b.r.setAttribute("class", "box bar-r " + FCL[m.s]); b.r.style.stroke = "none";
      b.glow.setAttribute("y", Y0 - h - 3); b.glow.setAttribute("height", h + 3); b.glow.setAttribute("opacity", focus.has(k) && on ? 0.35 : 0);
      b.g.setAttribute("class", !on ? "off" : focus.size && !focus.has(k) && !st.litAll ? "dim" : "");
    });
    const fk = [...focus].filter((k) => k <= showN);
    V.val.forEach((L, j) => {
      const k = fk[j];
      const visible = k != null && (!st.nums || cx.r >= Math.min(j + 1, st.nums(m).length) || st.focus.length === 1 && cx.r >= 1);
      if (k != null) { L.t.setAttribute("x", X0 + (k - 0.5) * BW); L.t.setAttribute("y", Y0 - H(m.pk[k - 1]) - 10); }
      L.set(k != null ? f3(m.pk[k - 1]) : "", !!visible, "big tF");
    });
    const showMean = st.mean || (st.meanAt && r >= st.meanAt), xm = X0 + Math.min(m.mean - 0.5, KMAX - 0.5) * BW;
    V.meanLine.setAttribute("x1", xm); V.meanLine.setAttribute("x2", xm); V.meanLine.setAttribute("class", showMean ? "" : "off");
    const right = xm > 250; V.meanLab.t.setAttribute("x", right ? xm - 8 : xm + 8); V.meanLab.t.setAttribute("text-anchor", right ? "end" : "start");
    V.meanLab.set(`average ${m.mean > KMAX ? "over 15" : f1(m.mean)} weeks`, !!showMean, "tF");
  },
  part(id, cx) {
    const m = cx.m, k = +id.slice(1), v = (s) => `<span class="v">${s}</span>`;
    if (k > cx.st.show) return [`${k} weeks`, `This bar appears at step ${k <= 2 ? k + 1 : 4}.`];
    return [`A ${k}-week stay: ${f3(m.pk[k - 1])}`, `Out of 1,000 stays in ${SNAME[m.s]}, about ${v(Math.round(1000 * m.pk[k - 1]))} last exactly ${k} week${k > 1 ? "s" : ""}.`];
  },
};
