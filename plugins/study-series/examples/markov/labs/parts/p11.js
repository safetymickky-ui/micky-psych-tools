/*META {"slug":"p11","title":"11 · The Bellman equation and value iteration","h1":"11 · The Bellman equation","aria":"Three mood states in a row, each with a bar for its value: the expected discounted total of future rewards when acting well from that state. The bars grow round by round as value iteration runs, and the best action is shown under each state.","search":"A step-by-step phone lab on the Bellman equation and value iteration for a toy mood decision problem. The reader starts every value at zero, reveals one backup at a time, watches the values settle, and works out the best action in each state. Warm dark notebook look."}*/
const VXs = [80, 200, 320], ZY = 168, TOPY = 40, VMAX = 8;
const LAB = {
  mode: "computed",
  phases: ["Values", "Value iteration", "Best actions"],
  source: "Computed in this page. Toy numbers, not patient data.",
  next: null,
  init(S) { S.g = 0.9; },
  cases: {
    base: { set() {}, at: 0 },
    half: { label: "Short-sighted, γ = 0.5", at: 5, set(S) { S.g = 0.5; } },
    zero: { label: "Only this week, γ = 0", at: 2, set(S) { S.g = 0; } },
  },
  compute(S) {
    const vi = valueIter(R0, TR0, S.g), V = vi.V;
    const ev = [0, 1].map((a) => TR0[a][0].reduce((acc, p, s2) => acc + p * +f2(V[s2]), 0));   // with the rounded values the card shows
    const at = (n) => vi.hist[Math.min(n, vi.hist.length - 1)];
    return { g: S.g, vi, V, Q: vi.Q, pol: vi.pol, ev, at, rounds: vi.rounds };
  },
  checks(m) {
    const res_ = [0, 1, 2].map((s) => Math.max(...[0, 1].map((a) => R0[s][a] + m.g * TR0[a][s].reduce((acc, p, s2) => acc + p * m.V[s2], 0))) - m.V[s]);
    return [
      { name: "Bellman residual is 0 at the end", pass: res_.every((x) => Math.abs(x) < 1e-9) },
      { name: "the policy takes the larger Q in every state", pass: m.pol.every((a, s) => m.Q[s][a] >= m.Q[s][1 - a] - 1e-12) },
      { name: "all values finite", pass: m.V.every(Number.isFinite) },
    ];
  },
  gloss: {
    round: ["Vₙ₊₁", "The values after round n + 1, computed from the values after round n."],
    pistar: ["π*(s)", "The best policy: the action with the larger Q in state s."],
    V: ["V(s), the value", "The expected return from state s when acting as well as possible: this week's reward plus all later ones, discounted by γ."],
    Q: ["Q(s, a)", "The expected return from taking action a in state s this week, then acting as well as possible afterwards."],
    bellman: ["Bellman equation", "The value of a state is the best, over actions, of this week's reward plus γ times the expected value of next week's state."],
    backup: ["Bellman backup", "One use of the right-hand side: compute this week's reward plus γ times next week's expected value, for every state."],
    vi: ["Value iteration", "Start with every value at 0 and apply the Bellman backup again and again until the values stop changing."],
    gamma: ["γ", "The discount factor. Here γ = 0.9 unless a case changes it."],
    R: ["R(s, a)", "The reward for action a in state s, from part 10."],
    P: ["P(s′ | s, a)", "The chance of next week's state s′ after action a in state s."],
    max: ["max over a", "Take the better of the two actions."],
    sum: ["∑ over s′", "Add over the three possible next-week states, each weighted by its chance."],
    s: ["s", "This week's state."], s2: ["s′", "Next week's state."], a: ["a", "This week's action."],
    vbar: ["V̄, next week's expected value", "Each next-week state's value times its chance after this action, added up. It uses the settled values, rounded to two decimals."],
    star: ["V*", "The value when acting as well as possible: the fixed point of the Bellman backup."],
  },
  steps: [
    { phase: 0, title: "The value of a state", round: null,
      body: () => `How good is it to be in a state? Its ${T("V", "value")} V is the return the person can expect from there, acting as well as possible: this week's reward plus later ones, counted less by γ.`,
      hint: "Each state will get a bar for its value. Tap a state or a bar to ask about it." },
    { phase: 0, title: "Start from zero", round: 0,
      body: () => `${T("vi", "Value iteration")} finds the values by repeating one rule. It starts from a blank guess: every value is 0.`,
      math: (m) => M(msub(mi("V", "", "V"), mn("0")), mo("("), mi("s", "", "s"), mo(")"), mo("="), mn("0")) },
    { phase: 1, title: "One backup for D", round: (cx) => cx.r >= 3 ? 1 : 0, fs: [0],
      body: (m) => `For each action, add this week's reward to γ times next week's expected value. With every value still 0, only the reward counts. The better action gives ${sx(0)} its new value.`,
      math: () => M(mi("Q", "", "Q"), mo("("), mi("s", "", "s"), mo(","), mi("a", "", "a"), mo(")"), mo("="), mi("R", "mg", "R"), mo("+"), mi("γ", "", "gamma"), munder(mo("∑"), mi("s′", "", "s2"), "sum"), mi("P", "", "P"), mo("·"), mi("V", "", "V"), mo("("), mi("s′", "", "s2"), mo(")")),
      nums: (m) => [`Q(${sx(0)}, rest) = ${c("mg", f1(R0[0][0]))} + ${m.g} × 0 = ${res("", R0[0][0], "f2")}`, `Q(${sx(0)}, activate) = ${c("mg", f1(R0[0][1]))} + ${m.g} × 0 = ${res("", R0[0][1], "f2")}`, `V(${sx(0)}) = the larger = ${res("mn", Math.max(R0[0][0], R0[0][1]), "f2")}`] },
    { phase: 1, title: "Every state, round after round", round: (cx) => [1, 1, 2, 10, 300][cx.r], fs: [0, 1, 2],
      body: () => `Do the same ${T("backup", "backup")} for all three states, then repeat with the new values. Each round looks one week further ahead, so the values grow and then settle.`,
      math: () => M(msub(mi("V", "", "V"), row(mi("n", "", "round"), mo("+"), mn("1")), "round"), mo("("), mi("s", "", "s"), mo(")"), mo("="), munder(mi("max", "", "max"), mi("a", "", "a"), "max"), mi("Q", "", "Q"), mo("("), mi("s", "", "s"), mo(","), mi("a", "", "a"), mo(")")),
      nums: (m) => [1, 2, 10].map((n) => `round ${n}: ${m.at(n).map((x, k) => `${sx(k)} ${res("mn", x, "f2")}`).join(", ")}`).concat([`settled: ${m.V.map((x, k) => `${sx(k)} ${res("mn", x, "f2")}`).join(", ")}`]) },
    { phase: 1, title: "The Bellman equation", round: 300, fs: [0, 1, 2],
      body: (m) => `Once settled, one more round changes nothing. The values then satisfy the ${T("bellman", "Bellman equation")}: each state's value is the best of reward now plus γ times next week's expected value.`,
      math: () => ML([msup(mi("V", "", "star"), mo("*"), "star"), mo("("), mi("s", "", "s"), mo(")"), mo("="), munder(mi("max", "", "max"), mi("a", "", "a"), "max"), mo("[")],
        [mi("R", "mg", "R"), mo("+"), mi("γ", "", "gamma"), munder(mo("∑"), mi("s′", "", "s2"), "sum"), mi("P", "", "P"), msup(mi("V", "", "star"), mo("*"), "star"), mo("(") , mi("s′", "", "s2"), mo(")"), mo("]")]),
      nums: (m) => [`rounds needed: ${res("", m.rounds, "int")}`] },
    { phase: 2, title: "The best action in D", round: 300, fs: [0], showQ: (cx) => cx.r >= 2,
      body: (m) => m.pol[0] === 1 ? `Compare the two actions in ${sx(0)} with the settled values. Activating feels worse this week, but it moves more of next week into ${sx(1)}, the state with the highest value, so it wins.`
        : `Compare the two actions in ${sx(0)} with the settled values. With γ = ${m.g}, later weeks count too little: resting wins.`,
      math: () => M(mi("Q", "", "Q"), mo("("), ms(0), mo(","), mi("a", "", "a"), mo(")"), mo("="), mi("R", "mg", "R"), mo("+"), mi("γ", "", "gamma"), mo("×"), `<mover accent="true" data-term="vbar"><mi>V</mi><mo>‾</mo></mover>`),
      nums: (m) => [0, 1].map((a) => `${ACT[a]}: ${c("mg", f1(R0[0][a]))} + ${m.g} × ${f3(m.ev[a])} = ${res("mr", R0[0][a] + m.g * m.ev[a], "f2")}`) },
    { phase: 2, title: "The best policy", round: 300, fs: [0, 1, 2], showPol: (cx) => cx.r >= 1,
      body: () => `Doing the same comparison in every state gives the best ${T("Q", "action")} for each: the optimal policy. Part 12 shows how it depends on γ.`,
      math: () => M(msup(mi("π", "", "pistar"), mo("*"), "pistar"), mo("("), mi("s", "", "s"), mo(")"), mo("="), munder(mi("arg max", "", "max"), mi("a", "", "a"), "max"), mi("Q", "", "Q"), mo("("), mi("s", "", "s"), mo(","), mi("a", "", "a"), mo(")")),
      nums: (m) => [m.pol.map((a, s) => `${sx(s)}: <b class="mr">${ACT[a]}</b>`).join(" · ")] },
    { phase: 2, title: "Values, in one line", round: 300, fs: [], showPol: () => true, litAll: true,
      body: () => `Repeat the Bellman backup until the values stop changing; the best action has the larger Q. Part 12 varies γ.` },
  ],
  build(svg, tappable) {
    const V = this.V = { st: [] };
    svg.append(el("line", { x1: 24, y1: ZY, x2: 376, y2: ZY, stroke: "#4d4139", "stroke-width": 1.5 }));
    for (let s = 0; s < 3; s++) {
      const x = VXs[s], g = el("g", {}), w = el("g", {});
      const glow = el("rect", { x: x - 27, width: 54, y: ZY, height: 0, rx: 8, fill: "#f0c36b", opacity: 0 });
      const bar = el("rect", { class: "bar-r " + FCL[s], x: x - 22, width: 44, y: ZY, height: 0, rx: 6 });
      const val = el("text", { x, y: ZY - 8, "text-anchor": "middle", class: "big" });
      const nd = el("circle", { class: "node", cx: x, cy: 210, r: 17, style: `fill:var(--s${ST[s]})` });
      const nt = el("text", { class: "st", x, y: 216, "text-anchor": "middle" }, ST[s]);
      const pol = el("text", { x, y: 245, "text-anchor": "middle", class: "tF big" });
      w.append(glow, bar, val, nd, nt, pol); g.append(el("rect", { class: "hitbox", x: x - 50, y: 20, width: 100, height: 230 }), w); svg.append(g);
      tappable(g, "s" + s, `The ${SNAME[s]} state and its value`); V.st.push({ g: w, glow, bar, val, pol });
    }
    V.round = el("text", { x: 376, y: 30, "text-anchor": "end", class: "mut" }); svg.append(V.round);
    V.q = [label(svg, 0, 0, "tF"), label(svg, 0, 0, "tF")];
  },
  rnd(cx) { const v = cx.st.round; return typeof v === "function" ? v(cx) : v; },
  draw(cx) {
    const { m, st } = cx, V = this.V, n = this.rnd(cx), vals = n == null ? null : m.at(n);
    const H = (v) => (ZY - TOPY) * Math.max(-0.3, Math.min(1, v / VMAX));
    const fs = new Set(st.fs || []), showPol = st.showPol ? st.showPol(cx) : false;
    V.st.forEach((S_, s) => {
      const v = vals ? vals[s] : 0, h = H(v);
      S_.bar.setAttribute("y", h >= 0 ? ZY - h : ZY); S_.bar.setAttribute("height", Math.abs(h));
      S_.glow.setAttribute("y", (h >= 0 ? ZY - h : ZY) - 3); S_.glow.setAttribute("height", Math.abs(h) + 6); S_.glow.setAttribute("opacity", fs.has(s) && vals ? 0.3 : 0);
      S_.val.textContent = vals ? f2(v) : ""; S_.val.setAttribute("y", h >= 0 ? ZY - h - 8 : ZY - 8);
      S_.val.setAttribute("class", "big" + (vals ? "" : " off"));
      S_.g.setAttribute("class", st.litAll || !fs.size || fs.has(s) ? "" : "dim");
      S_.pol.textContent = ACT[m.pol[s]]; S_.pol.setAttribute("class", "tF big" + (showPol ? "" : " off"));
    });
    V.round.textContent = n == null ? "" : n >= 300 ? `settled, γ = ${m.g}` : `round ${n}, γ = ${m.g}`;
    const showQ = st.showQ ? st.showQ(cx) : false;
    V.q.forEach((L, a) => { L.t.setAttribute("x", 30); L.t.setAttribute("y", 62 + a * 22); L.t.setAttribute("text-anchor", "start");
      L.set(`Q ${ACT[a]} ${f2(m.Q[0][a])}`, showQ, "tF"); });
  },
  part(id, cx) {
    const m = cx.m, s = +id[1], n = this.rnd(cx), v = (x) => `<span class="v">${x}</span>`;
    if (n == null) return [SNAME[s][0].toUpperCase() + SNAME[s].slice(1), "Its value bar appears at the next step."];
    const val = m.at(n)[s];
    return [`V(${ST[s]}) = ${f2(val)}`, `${n >= 300 ? "Settled value" : "Value after round " + n}. Q for rest: ${v(f2(m.Q[s][0]))}, for activate: ${v(f2(m.Q[s][1]))} (settled values).`];
  },
};
