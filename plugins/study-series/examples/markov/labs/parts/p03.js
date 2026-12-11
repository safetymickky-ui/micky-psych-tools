/*META {"slug":"p03","title":"3 · The long run: the stationary distribution","h1":"3 · The long run","aria":"A chart of the chance of being depressed, week by week for 30 weeks, for two people who start in different states. The two lines meet at the long-run value, marked by a dashed line. A bar at the right shows the long-run share of weeks in each mood state.","search":"A step-by-step phone lab on the stationary distribution of a Markov chain. Two forecasts that start in different mood states are drawn week by week until they meet, and the reader reveals the check that the long-run mix does not change. Warm dark notebook look."}*/
const X0 = 54, X1 = 316, Y0 = 200, Y1 = 34, WMAX = 30;
const gx = (w) => X0 + (X1 - X0) * w / WMAX, gy = (v) => Y0 - (Y0 - Y1) * v;
const LAB = {
  mode: "computed",
  phases: ["Two starts", "The meeting point", "Why"],
  source: "Computed in this page. Toy numbers, not patient data.",
  next: null,
  init(S) { S.P = P0.map((r) => r.slice()); S.kind = "base"; },
  cases: {
    base: { set() {}, at: 0 },
    cycle: { label: "A fixed cycle", at: 2, set(S) { S.P = [[0, 1, 0], [0, 0, 1], [1, 0, 0]]; S.kind = "cycle"; } },
    trap: { label: "No way out of E", at: 2, set(S) { S.P[1] = [0, 1, 0]; S.kind = "trap"; } },
  },
  compute(S) {
    const run = (s) => { let p = [0, 0, 0]; p[s] = 1; const out = [p]; for (let t = 0; t < WMAX; t++) { p = vecMat(p, S.P); out.push(p); } return out; };
    const fromD = run(0), fromE = run(1), star = stationary(S.P);
    const check = vecMat(star, S.P), terms = [0, 1, 2].map((i) => star[i] * S.P[i][0]);
    const meet = Math.abs(fromD[WMAX][0] - fromE[WMAX][0]) < 0.01;
    return { P: S.P, fromD, fromE, star, check, terms, meet, kind: S.kind };
  },
  checks(m) {
    return [
      { name: "p* sums to 1", pass: Math.abs(sum(m.star) - 1) < 1e-9 },
      { name: "p* P = p*", pass: m.check.every((x, j) => Math.abs(x - m.star[j]) < 1e-9) },
      { name: "base case: both starts reach p* by week 30", pass: m.kind !== "base" || (Math.abs(m.fromD[WMAX][0] - m.star[0]) < 1e-3 && Math.abs(m.fromE[WMAX][0] - m.star[0]) < 1e-3) },
      { name: "all values finite", pass: [...m.fromD.flat(), ...m.fromE.flat(), ...m.star].every(Number.isFinite) },
    ];
  },
  gloss: {
    pD: ["pₜ(D)", "The chance of being depressed in week t, from part 2's forecast."],
    star: ["p*, the stationary distribution", "The list of chances that one more week of the chain leaves unchanged. Over a long stretch it is the share of weeks spent in each state."],
    P: ["P", "The transition matrix: the chance of each move in one week."],
    fixed: ["Unchanged by P", "Multiplying p* by P gives p* back: the chance that flows out of each state equals the chance that flows in."],
    irreducible: ["Every state reachable", "From any state, the chain can reach every other state in some number of weeks. The term is irreducible."],
    aperiodic: ["No fixed rhythm", "The chain does not have to move round the states on a fixed beat (such as D, E, M, D, E, M…). The term is aperiodic."],
    longrun: ["Long run", "Many weeks ahead, when the forecast no longer depends on where the person started."],
    sum1: ["Sums to 1", "p* is a list of chances over the three states, so its entries add up to 1."],
    t: ["t", "The week number."],
    i: ["i", "A starting state for one week: D, E or M."],
    sum: ["∑ (sum over i)", "Add up the expression once for each state i."],
  },
  steps: [
    { phase: 0, title: "Two people, two starts", upto: 0,
      body: () => `Two people share the same chain from part 1. One is depressed today and one is euthymic. The chart tracks one number for each: ${T("pD", "the chance of being depressed")} in week t.`,
      hint: "Tap a line, a label or the bar to ask what it shows." },
    { phase: 0, title: "The first five weeks", upto: (cx) => cx.r ? 5 : 0, focus: ["lD", "lE"],
      body: () => `Each week both forecasts are multiplied by the same matrix P. The person who started depressed slowly loses that chance; the other slowly gains it.`,
      math: () => M(msub(mi("p", "mn", "pD"), mi("t", "", "t"), "pD"), mo("="), msub(mi("p", "mn", "pD"), mn("0"), "pD"), msup(mi("P", "", "P"), mi("t", "", "t"))),
      nums: (m) => [`week 5: from ${sx(0)} ${res("mn", m.fromD[5][0], "f2")}, from ${sx(1)} ${res("mn", m.fromE[5][0], "f2")}`] },
    { phase: 1, title: "The lines meet", upto: (cx) => cx.r ? WMAX : 5, focus: ["lD", "lE"],
      body: (m) => m.kind === "cycle" ? `Here the lines never meet. This chain moves ${sx(0)} → ${sx(1)} → ${sx(2)} → ${sx(0)} on a fixed beat, so each forecast keeps jumping between 0 and 1.`
        : m.kind === "trap" ? `Both lines fall to 0. Once ${sx(1)} is reached it is never left, so in the long run nobody is depressed.`
        : `By week 30 both forecasts give the same chance. Where the person started no longer matters.`,
      math: () => M(msub(mi("p", "mn", "pD"), mn("30"), "pD"), mo("("), ms(0), mo(")")),
      nums: (m) => [`from ${sx(0)}: ${res("mn", m.fromD[WMAX][0])}`, `from ${sx(1)}: ${res("mn", m.fromE[WMAX][0])}`] },
    { phase: 1, title: "A forecast that stops moving", focus: ["star"], upto: () => WMAX, showStar: true,
      body: () => `The meeting point is the ${T("star", "stationary distribution")}, p*. One more week of the chain ${T("fixed", "leaves it unchanged")}. Tap to check the depressed entry.`,
      math: () => M(msup(mi("p", "mn", "star"), mo("*"), "star"), mo("="), msup(mi("p", "mn", "star"), mo("*"), "star"), mi("P", "", "P")),
      nums: (m) => [`${m.terms.map((x, i) => `${fp(m.star[i])}×${fp(m.P[i][0])}`).join(" + ")}`, `= ${m.terms.map(f3).join(" + ")} = ${res("mn", sum(m.terms))}`] },
    { phase: 1, title: "The long-run mix", focus: ["bar"], upto: () => WMAX, showStar: true, showBar: true,
      body: (m) => m.kind === "cycle" ? `p* is one third each, but this chain never settles there: it only matches p* when averaged over the cycle.`
        : `Over a long stretch, p* is the share of weeks spent in each state. Here that is about ${pct(m.star[0])} depressed, ${pct(m.star[1])} euthymic and ${pct(m.star[2])} elevated.`,
      math: () => M(msup(mi("p", "mn", "star"), mo("*"), "star"), mo("="), mo("("), ...[0, 1, 2].flatMap((k) => [k ? mo(",") : "", msup(mi("p", "mn", "star"), mo("*"), "star"), mo("("), ms(k), mo(")")]), mo(")")),
      nums: (m) => [`p* = (${m.star.map((v) => res("mn", v)).join(", ")})`, `sum = ${res("", sum(m.star), "f2")}`] },
    { phase: 2, title: "When every start meets", focus: ["lD", "lE"], upto: () => WMAX, showStar: true, showBar: true,
      body: (m) => `Every start ends at p* when two things hold: ${T("irreducible", "every state can be reached")} from every other, and ${T("aperiodic", "there is no fixed rhythm")}. ` +
        (m.kind === "base" ? `Every arrow in this chain is above 0, so both hold.` : m.kind === "cycle" ? `This chain has a fixed rhythm, so the second fails.` : `Here ${sx(0)} cannot be reached from ${sx(1)}, so the first fails.`) },
    { phase: 2, title: "The long run, in one line", focus: [], upto: () => WMAX, showStar: true, showBar: true, litAll: true,
      body: () => `The stationary distribution p* is the mix that P leaves unchanged. Part 4 asks how long one stay in a state lasts.` },
  ],
  build(svg, tappable) {
    const V = this.V = {};
    svg.append(el("line", { x1: X0, y1: Y0, x2: X1, y2: Y0, stroke: "#4d4139", "stroke-width": 1.5 }), el("line", { x1: X0, y1: Y1, x2: X0, y2: Y0, stroke: "#4d4139", "stroke-width": 1.5 }));
    const tick = (x, y, t, anchor = "middle") => { const e = el("text", { x, y, "text-anchor": anchor, class: "cap" }, t); svg.append(e); return e; };
    tick(X0 - 6, Y1 + 5, "100%", "end"); tick(X0 - 6, Y0 + 5, "0%", "end"); tick(X0, Y0 + 22, "0", "middle"); tick(X1, Y0 + 22, "30 weeks", "end");
    V.starLine = el("line", { x1: X0, x2: X1, y1: 0, y2: 0, stroke: "#f0c36b", "stroke-width": 2, "stroke-dasharray": "5 5", class: "off" });
    svg.append(V.starLine);
    const mkLine = (id, cls, aria) => {
      const g = el("g", {}), wrap = el("g", {});
      const glow = el("path", { class: "glow", d: "" }), path = el("path", { class: "edge", d: "", "stroke-width": 3.5, style: `stroke:${cls}` });
      wrap.append(glow, path); g.append(el("path", { class: "hit", d: "" }), wrap); svg.append(g); tappable(g, id, aria);
      return { g: wrap, path, glow, hit: g.firstChild };
    };
    V.lD = mkLine("lD", "#8fb4dc", "The forecast for the person who starts depressed");
    V.lE = mkLine("lE", "#9cc3b1", "The forecast for the person who starts euthymic");
    V.tD = label(svg, 0, 0, "tD"); V.tE = label(svg, 0, 0, "tE");
    V.starLab = label(svg, 0, 0, "tF");
    const bg = el("g", {}), bw = el("g", {}); bg.append(bw); svg.append(bg); tappable(bg, "bar", "The long-run share of weeks in each state");
    V.bar = [0, 1, 2].map((k) => { const r = el("rect", { class: "box bar-r " + FCL[k], x: 344, width: 34, y: Y1, height: 0, rx: 4, style: "stroke:none" }); bw.append(r); return r; });
    V.barText = [0, 1, 2].map((k) => { const t = el("text", { x: 361, y: 0, "text-anchor": "middle", class: "st" }, ST[k]); bw.append(t); return t; });
    V.barG = bw;
  },
  draw(cx) {
    const { m, st } = cx, V = this.V, w = typeof st.upto === "function" ? st.upto(cx) : st.upto, focus = new Set(st.focus || []);
    const pts = (arr) => arr.slice(0, w + 1).map((p, t) => `${t ? "L" : "M"}${gx(t).toFixed(1)} ${gy(p[0]).toFixed(1)}`).join(" ");
    for (const [key, arr, lab] of [["lD", m.fromD, V.tD], ["lE", m.fromE, V.tE]]) {
      const d = pts(arr) || `M${gx(0)} ${gy(arr[0][0])}`, L = V[key];
      L.path.setAttribute("d", d + (w === 0 ? " l0.01 0" : "")); L.glow.setAttribute("d", d); L.hit.setAttribute("d", d);
      L.g.setAttribute("class", focus.has(key) ? "focus" : st.litAll || !st.focus || !st.focus.length ? "lit" : "lit");
      const y0 = gy(arr[0][0]);
      lab.set(key === "lD" ? `from ${ST[0]}` : `from ${ST[1]}`, true, key === "lD" ? "tD" : "tE");
      lab.t.setAttribute("x", key === "lD" ? 98 : 118); lab.t.setAttribute("y", key === "lD" ? y0 - 2 : Y0 + 22);
      lab.set(lab.t.textContent, true, key === "lD" ? "tD" : "tE");
      L.path.setAttribute("stroke-width", focus.has(key) ? 4.5 : 3.5);
    }
    // the end points get a dot so a single week is visible
    const showStar = !!st.showStar && (st.math ? (cx.k > 3 || cx.r >= 1 || cx.k === 3 && false) : true) || (cx.k === 3 && cx.r >= 2) || cx.k > 3;
    const ys = gy(m.star[0]);
    V.starLine.setAttribute("y1", ys); V.starLine.setAttribute("y2", ys); V.starLine.setAttribute("class", showStar ? "" : "off");
    V.starLab.t.setAttribute("x", 190); V.starLab.t.setAttribute("y", Math.max(Y1 + 14, ys - 10));
    V.starLab.set(`p*(D) = ${pct(m.star[0])}`, showStar && cx.k >= 3, "tF");
    const showBar = !!st.showBar;
    let y = Y1;
    for (let k = 0; k < 3; k++) {
      const h = (Y0 - Y1) * (showBar ? m.star[k] : 0);
      V.bar[k].setAttribute("y", y); V.bar[k].setAttribute("height", h);
      V.barText[k].setAttribute("y", y + h / 2 + 6); V.barText[k].setAttribute("class", "st" + (showBar && h > 22 ? "" : " off"));
      y += h;
    }
    V.barG.setAttribute("class", showBar ? (focus.has("bar") ? "" : "") : "off");
  },
  part(id, cx) {
    const m = cx.m, v = (s) => `<span class="v">${s}</span>`;
    if (id === "bar") return cx.st.showBar ? [`Long run: ${m.star.map((x, k) => `${ST[k]} ${pct(x)}`).join(", ")}`, `The share of weeks in each state over a long stretch, from p*.`] : ["Long-run bar", "It appears at step 5."];
    const arr = id === "lD" ? m.fromD : m.fromE, w = typeof cx.st.upto === "function" ? cx.st.upto(cx) : cx.st.upto;
    return [`Starts ${id === "lD" ? "depressed" : "euthymic"}`, `The chance of being depressed in week ${v(w)} is ${v(pct(arr[w][0]))} for this person.`];
  },
};
