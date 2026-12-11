/*META {"slug":"p02","title":"2 · Forecasting mood weeks ahead","h1":"2 · Forecasting mood","aria":"The three mood states as circles. Each circle fills up to the chance of being in that state in the week shown, and its percentage is written beside it. Arrows carry chance from one week to the next.","search":"A step-by-step phone lab on forecasting with a Markov chain. The reader starts from a person's mood state today, reveals the sums that move chance along each arrow, and watches the three mood states fill up week after week. Warm dark notebook look."}*/
const VPOS = [[104, 238], [256, 92], [296, 238]];
const WEEKS = [5, 10, 20];
const LAB = {
  mode: "computed",
  phases: ["Today", "Next weeks", "Far ahead"],
  source: "Computed in this page. Toy numbers, not patient data.",
  next: null,
  init(S) { S.start = 1; },
  cases: {
    base: { set() {}, at: 0 },
    fromD: { label: "Start depressed", at: 1, set(S) { S.start = 0; } },
    fromM: { label: "Start elevated", at: 1, set(S) { S.start = 2; } },
  },
  compute(S) {
    const p0 = [0, 0, 0]; p0[S.start] = 1;
    const p = [p0]; for (let t = 1; t <= 20; t++) p.push(vecMat(p[t - 1], P0));
    const routes = [0, 1, 2].map((j) => [0, 1, 2].map((i) => p[1][i] * P0[i][j]));
    return { P: P0, p, routes, start: S.start };
  },
  checks(m) {
    let pw = [1, 0, 0].map((_, i) => [0, 1, 2].map((j) => +(i === j)));
    for (let t = 0; t < 20; t++) pw = pw.map((r) => vecMat(r, P0));
    const viaPower = vecMat(m.p[0], pw);
    return [
      { name: "every weekly distribution sums to 1", pass: m.p.every((v) => Math.abs(sum(v) - 1) < 1e-9) },
      { name: "week 2 = sum of the routes", pass: [0, 1, 2].every((j) => Math.abs(sum(m.routes[j]) - m.p[2][j]) < 1e-12) },
      { name: "week 20 by steps = p0 · P^20", pass: viaPower.every((x, j) => Math.abs(x - m.p[20][j]) < 1e-12) },
      { name: "all values finite", pass: m.p.flat().every(Number.isFinite) },
    ];
  },
  gloss: {
    forecast: ["Forecast", "A statement of chances for a future week, such as \"30% chance of being depressed in week 5\". It is not a prediction of one state."],
    dist: ["Distribution, pₜ", "A list of three chances, one per state, for week t. They add up to 1 because the person is in exactly one state."],
    p: ["pₜ", "The list of chances for week t: (chance of D, chance of E, chance of M)."],
    pj: ["pₜ(D)", "One entry of the list: the chance of being depressed in week t."],
    P: ["P", "The transition matrix from part 1: the chance of each move in one week."],
    Pij: ["Pᵢⱼ", "The chance of moving from state i this week to state j next week."],
    route: ["Route", "One way of reaching a state: be in some state this week, then take the arrow to the target. Its chance is the two chances multiplied."],
    times: ["Multiply, then add", "Each route's chance is (chance of being at its start) × (chance of its arrow). The routes cannot happen together, so their chances add."],
    power: ["Pᵗ", "P multiplied by itself t times. Multiplying by P once moves the forecast one week; Pᵗ moves it t weeks."],
    zero: ["p₀", "The list of chances for week 0, today. A person whose state we know for sure has a 1 for that state and 0 for the others."],
    t: ["t", "The week number. Week 0 is today."],
    sum: ["∑ (sum over i)", "Add up the expression once for each starting state i: D, E and M."],
    i: ["i", "The state the person is in the week before: D, E or M."],
  },
  steps: [
    { phase: 0, title: "Chances, not one answer", focus: ["n0", "n1", "n2"], week: () => 0,
      body: (m) => `A ${T("forecast", "forecast")} gives a chance for each state, written as a list p<sub>t</sub> for week t. Today, week 0, this person is ${SNAME[m.start]} for sure, so that state has chance 1 and the others 0.`,
      math: (m) => M(msub(mi("p", "mn", "p"), mn("0"), "zero"), mo("="), mo("("), ...m.p[0].flatMap((v, k) => [k ? mo(",") : "", mn(String(v), "mn", "pj")]), mo(")")),
      hint: "A circle fills up to its chance. Tap a circle or a symbol to ask about it." },
    { phase: 1, title: "One week later", focusFn: (m) => [`n${m.start}`, ...[0, 1, 2].map((b) => `a${m.start}${b}`)], week: (cx) => cx.r >= 1 ? 1 : 0,
      flowFn: (m) => [0, 1, 2].map((b) => `${m.start}${b}`),
      body: (m) => `The person starts in ${sx(m.start)} for sure, so next week's chances are just the arrows that leave ${sx(m.start)}: row ${sx(m.start)} of the matrix P.`,
      math: () => M(msub(mi("p", "mn", "p"), mn("1"), "p"), mo("="), msub(mi("p", "mn", "p"), mn("0"), "zero"), mi("P", "", "P")),
      nums: (m) => [`p₁ = row ${sx(m.start)} = (${m.p[1].map((v) => res("mn", v, "fp")).join(", ")})`] },
    { phase: 1, title: "Every route into D", focus: ["n0", "a00", "a10", "a20"], week: (cx) => cx.r >= 4 ? "1 → 2" : 1, routeTo: 0,
      body: () => `Week 2 in ${sx(0)} can be reached from ${sx(0)}, ${sx(1)} or ${sx(2)}. Each ${T("route", "route")} is its start's week-1 chance times its arrow; then ${T("times", "add the routes")}.`,
      math: () => M(msub(mi("p", "mn", "p"), mn("2"), "p"), mo("("), ms(0), mo(")"), mo("="), munder(mo("∑"), mi("i", "", "i"), "sum"), msub(mi("p", "mn", "p"), mn("1"), "p"), mo("("), mi("i", "", "i"), mo(")"), msub(mi("P", "", "P"), row(mi("i", "", "i"), ms(0)), "Pij")),
      nums: (m) => [0, 1, 2].map((i) => `from ${sx(i)}: ${c("mn", fp(m.p[1][i]))} × ${fp(m.P[i][0])} = ${res("", m.routes[0][i])}`)
        .concat([`p₂(${sx(0)}) = ${m.routes[0].map(f3).join(" + ")} = ${res("mn", m.p[2][0])}`]),
      onReveal: (r, cx) => { if (r <= 3) travelPath(LAB.V.arrow[`${r - 1}0`].edge); } },
    { phase: 1, title: "All of week 2", focus: ["n1", "n2"], week: (cx) => cx.r >= 2 ? 2 : "1 → 2",
      body: () => `The same sum for ${sx(1)} and for ${sx(2)} completes week 2. Written for all three states at once, the rule is short: multiply the list by the matrix P.`,
      math: () => M(msub(mi("p", "mn", "p"), row(mi("t", "", "t"), mo("+"), mn("1")), "p"), mo("="), msub(mi("p", "mn", "p"), mi("t", "", "t"), "p"), mi("P", "", "P")),
      nums: (m) => [1, 2].map((j) => `p₂(${sx(j)}) = ${m.routes[j].map(f3).join(" + ")} = ${res("mn", m.p[2][j])}`) },
    { phase: 2, title: "Week after week", focus: ["n0", "n1", "n2"], week: (cx) => cx.r ? WEEKS[cx.r - 1] : 2,
      body: () => `Repeat the rule once per week. ${T("power", "Pᵗ")} means P multiplied by itself t times, so one line jumps t weeks ahead. Watch the circles: the changes get smaller each time.`,
      math: () => M(msub(mi("p", "mn", "p"), mi("t", "", "t"), "p"), mo("="), msub(mi("p", "mn", "p"), mn("0"), "zero"), msup(mi("P", "", "power"), mi("t", "", "t"), "power")),
      nums: (m) => WEEKS.map((w) => `week ${w}: (${m.p[w].map((v) => res("mn", v, "f2")).join(", ")})`) },
    { phase: 2, title: "Reading the forecast", focus: ["n0"], lit: ["n1", "n2"], week: () => 20,
      body: (m) => `Twenty weeks ahead, the model gives this person a ${pct(m.p[20][0])} chance of being depressed in that week. That is a statement about chances: it does not say which weeks.` },
    { phase: 2, title: "Forecasting, in one rule", focus: [], litAll: true, week: () => 20,
      body: () => `A forecast is today's list, multiplied by P once per week. Part 3 shows why far-ahead forecasts end up the same.` },
  ],
  build(svg, tappable) {
    this.V = stateDiagram(svg, tappable);
    this.vals = VPOS.map(([x, y]) => label(svg, x, y, "big"));
    this.wk = el("text", { x: 22, y: 30, class: "mut" }); svg.append(this.wk);
    this.wk.addEventListener("click", (e) => { e.stopPropagation(); openPop(GLOSS.t, this.wk.getBoundingClientRect()); });
  },
  shownDist(cx) {        // which week's chances the circles show now, and whether each is known
    const { m, st, r } = cx, w = st.week(cx);
    if (st.routeTo === 0) return m.p[1].map((v, j) => j === 0 && r >= 4 ? m.p[2][0] : v);
    if (w === "1 → 2") return [m.p[2][0], m.p[1][1], m.p[1][2]];
    return m.p[w];
  },
  draw(cx) {
    const { m, st, r, popLine } = cx;
    const focus = new Set(st.focusFn ? st.focusFn(m) : st.focus), lit = new Set(st.lit || []);
    const d = this.shownDist(cx), labels = {};
    if (st.routeTo === 0) for (let i = 0; i < 3; i++) labels[`${i}0`] = [fp(m.P[i][0]), ""];
    if (st.focusFn) for (let b = 0; b < 3; b++) labels[`${m.start}${b}`] = [fp(m.P[m.start][b]), ""];
    this.V.style({
      state: (id) => focus.has(id) ? "focus" : (lit.has(id) || st.litAll || id[0] === "n") ? "lit" : "dim",
      width: (a, b) => 2 + 10 * m.P[a][b], fill: (k) => d[k], labels, flow: st.flowFn && r === 0 ? st.flowFn(m) : [],
    });
    d.forEach((v, k) => { const was = this.vals[k].t.textContent; this.vals[k].set(`${ST[k]} ${pct(v)}`, true, "big " + TCL[k]);
      if (popLine && was && was !== this.vals[k].t.textContent) { bump(this.V.node[k].g); } });
    const w = st.week(cx); this.wk.textContent = `week ${w}`;
  },
  part(id, cx) {
    const m = cx.m, v = (s) => `<span class="v">${s}</span>`, d = this.shownDist(cx), w = cx.st.week(cx);
    if (id[0] === "n") { const k = +id[1];
      return [`${ST[k]}, ${SNAME[k]}: ${pct(d[k])}`, `The chance of being ${SNAME[k]} in the week shown (week ${v(w)}). The circle fills up to this chance.`]; }
    const a = +id[1], b = +id[2];
    return [`${ST[a]} → ${ST[b]} = ${fp(m.P[a][b])}`, `Each week, this share of the chance sitting on ${SNAME[a]} moves to ${SNAME[b]}.`];
  },
};
