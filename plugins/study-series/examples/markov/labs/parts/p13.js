/*META {"slug":"p13","title":"13 · Q-learning and prediction error","h1":"13 · Q-learning","aria":"A table of learned values: for each mood state, one bar for rest and one for activate. Bars grow left or right from zero as the agent learns from experienced weeks. A line at the top shows the week just experienced: state, action, reward and next state.","search":"A step-by-step phone lab on Q-learning in a toy mood decision problem. The reader follows one experienced week, reveals the reward prediction error and the update, watches the value table fill over many simulated weeks, compares the learned policy with value iteration, and turns values into choice chances with a softmax. Warm dark notebook look."}*/
const QX0 = 200, QSC = 14, QY = [84, 146, 208], QBH = 18;
const GAM = 0.9;
function qlearn(eta, eps, weeks, seed, keep) {
  const rng = mulberry32(seed), Q = [[0, 0], [0, 0], [0, 0]], snaps = {};
  let s = 0, first = null;
  for (let n = 1; n <= weeks; n++) {
    const greedy = Q[s][1] > Q[s][0] ? 1 : Q[s][0] > Q[s][1] ? 0 : (rng() < 0.5 ? 0 : 1);
    const a = n === 1 ? 1 : rng() < eps ? (rng() < 0.5 ? 0 : 1) : greedy;
    const s2 = draw(TR0[a][s], rng()), r = R0[s][a];
    const delta = r + GAM * Math.max(...Q[s2]) - Q[s][a];
    if (n === 1) first = { s, a, r, s2, delta, before: Q[s][a] };
    Q[s][a] += eta * delta;
    if (n === 1) first.after = Q[s][a];
    if (keep.includes(n)) snaps[n] = Q.map((q) => q.slice());
    s = s2;
  }
  return { Q, snaps, first };
}
const KEEP = [1, 1000, 20000, 200000];
const LAB = {
  mode: "computed",
  phases: ["One week", "Many weeks", "Choices"],
  source: "Computed in this page: simulated weeks of a toy model, not patient data.",
  next: null,
  init(S) { S.eta = 0.1; S.eps = 0.1; S.kind = "base"; },
  cases: {
    base: { set() {}, at: 0 },
    greedy: { label: "Never explores, ε = 0", at: 4, set(S) { S.eps = 0; S.kind = "greedy"; } },
    fast: { label: "Fast learner, η = 0.5", at: 4, set(S) { S.eta = 0.5; S.kind = "fast"; } },
  },
  compute(S) {
    const run = qlearn(S.eta, S.eps, 200000, 7, KEEP), vi = valueIter(R0, TR0, GAM);
    const pol = run.Q.map((q) => (q[1] > q[0] ? 1 : 0)), same = pol.every((a, s) => a === vi.pol[s]);
    const soft = (b) => { const q = run.Q[0]; const e = q.map((x) => Math.exp(b * (x - Math.max(...q)))); return e[1] / (e[0] + e[1]); };
    return { run, vi, pol, same, soft1: soft(1), soft5: soft(5), eta: S.eta, eps: S.eps, kind: S.kind, f: run.first };
  },
  checks(m) {
    return [
      { name: "the first update follows Q + η·δ", pass: Math.abs(m.f.after - (m.f.before + m.eta * m.f.delta)) < 1e-12 },
      { name: "base case: learned policy = value iteration's", pass: m.kind !== "base" || m.same },
      { name: "softmax chances are between 0 and 1", pass: [m.soft1, m.soft5].every((p) => p > 0 && p < 1) },
      { name: "all values finite", pass: m.run.Q.flat().every(Number.isFinite) },
    ];
  },
  gloss: {
    Pr: ["Pr( … | … )", "The chance of choosing the first, given the state."],
    e: ["e", "The exponential function. It turns any value into a positive number, larger for larger values."],
    sum: ["∑ over a", "Add over both actions."],
    qlearn: ["Q-learning", "A way to learn the value of each action in each state from experience alone, without knowing the chances P or the rewards R in advance."],
    Q: ["Q(s, a)", "The agent's current estimate of the return from action a in state s. It starts at 0 and is corrected after every week."],
    delta: ["δ, the prediction error", "How much better or worse the week turned out than Q(s, a) predicted: the reward plus γ times the best value of the next state, minus the old estimate."],
    eta: ["η, the learning rate", "How far each estimate moves toward what the week suggested. Many texts write α. η near 1 chases the last week; near 0 learns slowly."],
    eps: ["ε, exploring", "The share of weeks in which the agent picks an action at random instead of the one that looks best, so it keeps trying both."],
    modelfree: ["Model-free", "Learning values directly from experience, without learning P and R first. Value iteration, which uses P and R, is model-based."],
    softmax: ["Softmax", "A rule that turns values into choice chances: the larger Q, the more often that action is chosen, but not always."],
    beta: ["β, inverse temperature", "How strictly choices follow the values. β = 0 gives random choices; large β almost always picks the larger Q."],
    fit: ["Fitting a person", "η, β and γ are chosen so that the model's choice chances match one person's real choices as closely as possible (maximum likelihood)."],
    gamma: ["γ", "The discount factor, here 0.9."],
    r: ["r", "This week's reward."], s: ["s", "This week's state."], s2: ["s′", "Next week's state."], a: ["a", "This week's action."], a2: ["a′", "An action in next week's state; take the better one."],
    max: ["max over a′", "The value of next week's state if the agent then acts as well as it currently believes."],
  },
  steps: [
    { phase: 0, title: "Learning without a model", qAt: 0,
      body: () => `The agent does not know the chances or the rewards from part 10. ${T("qlearn", "Q-learning")} keeps an estimate ${T("Q", "Q(s, a)")} for each state and action, all starting at 0, and corrects them week by week.`,
      hint: "Rows are states. In each row the dark bar is rest and the light bar is activate. Tap a bar or a symbol." },
    { phase: 0, title: "One week of experience", qAt: 0, week: true, fq: [0, 1],
      body: (m) => `In week 1 the person is ${SNAME[m.f.s]} and chooses to ${ACT[m.f.a]}. The week gives reward ${f1(m.f.r)}, and next week they are ${SNAME[m.f.s2]}.` },
    { phase: 0, title: "The prediction error", qAt: 0, week: true, fq: [0, 1],
      body: () => `Compare what happened with what was expected. The ${T("delta", "prediction error δ")} is the reward plus γ times the best value waiting next week, minus the old estimate. Negative means worse than expected.`,
      math: () => M(mi("δ", "mr", "delta"), mo("="), mi("r", "mg", "r"), mo("+"), mi("γ", "", "gamma"), munder(mi("max", "", "max"), mi("a′", "", "a2"), "max"), mi("Q", "", "Q"), mo("("), mi("s′", "", "s2"), mo(","), mi("a′", "", "a2"), mo(")"), mo("−"), mi("Q", "", "Q"), mo("("), mi("s", "", "s"), mo(","), mi("a", "", "a"), mo(")")),
      nums: (m) => [`δ = ${c("mg", f1(m.f.r))} + 0.9 × 0 − 0 = ${res("mr", m.f.delta, "f2")}`] },
    { phase: 0, title: "The update", qAt: (cx) => cx.r >= 1 ? 1 : 0, week: true, fq: [0, 1],
      body: (m) => `Move the estimate part of the way toward what this week suggested. The ${T("eta", "learning rate η")} sets how far; here η = ${m.eta}.`,
      math: () => M(mi("Q", "", "Q"), mo("("), mi("s", "", "s"), mo(","), mi("a", "", "a"), mo(")"), mo("←"), mi("Q", "", "Q"), mo("("), mi("s", "", "s"), mo(","), mi("a", "", "a"), mo(")"), mo("+"), mi("η", "", "eta"), mi("δ", "mr", "delta")),
      nums: (m) => [`0 + ${m.eta} × (${f2(m.f.delta)}) = ${res("mn", m.f.after, "f3")}`] },
    { phase: 1, title: "Many weeks", qAt: (cx) => [1, 1000, 20000, 200000][cx.r], fq: [0, 1, 2],
      body: (m) => m.kind === "greedy" ? `With ε = 0 the agent never tries the action that looks worse, so some values are learned from very few weeks and can stay wrong.`
        : m.kind === "fast" ? `With η = 0.5 every week moves the values a lot, so they keep jumping instead of settling.`
        : `The same rule runs every simulated week. The agent takes the better-looking action but ${T("eps", "explores")} at random 10% of the time.`,
      math: () => M(mt("act"), mo("→"), mt("see "), mi("r", "mg", "r"), mo(","), mi("s′", "", "s2"), mo("→"), mt("update")),
      nums: (m) => [1000, 20000, 200000].map((n) => `${n.toLocaleString("en")} weeks: ${sx(0)} rest ${res("", m.run.snaps[n][0][0], "f2")}, activate ${res("", m.run.snaps[n][0][1], "f2")}`) },
    { phase: 1, title: "The same answer?", qAt: 200000, fq: [0, 1, 2], showPol: true,
      body: (m) => m.same ? `The learned best actions match value iteration from part 11, which used the true chances and rewards. Q-learning got there from experience alone: it is ${T("modelfree", "model-free")}.`
        : `Here the learned best actions differ from value iteration's in at least one state. Learning from experience can go wrong when exploration or the step size is off.`,
      math: () => M(mt("learned"), mo("vs"), mt("value iteration")),
      nums: (m) => [`learned: ${m.pol.map((a, s) => `${sx(s)} ${ACT[a]}`).join(", ")}`, `value iteration: ${m.vi.pol.map((a, s) => `${sx(s)} ${ACT[a]}`).join(", ")}`] },
    { phase: 2, title: "From values to choices", qAt: 200000, fq: [0],
      body: () => `People do not always pick the larger value. A ${T("softmax", "softmax")} rule turns values into choice chances, and ${T("beta", "β")} sets how strictly the values are followed.`,
      math: () => M(mi("Pr", "", "Pr"), mo("("), mt("activate"), mo("|"), ms(0), mo(")"), mo("="), frac(row(msup(mi("e", "", "e"), row(mi("β", "", "beta"), mi("Q", "", "Q"), mo("("), ms(0), mo(","), mt("act"), mo(")")))), row(munder(mo("∑"), mi("a", "", "a"), "sum"), msup(mi("e", "", "e"), row(mi("β", "", "beta"), mi("Q", "", "Q"), mo("("), ms(0), mo(","), mi("a", "", "a"), mo(")")))))),
      nums: (m) => [`β = 1: ${res("mr", m.soft1, "pct1")}`, `β = 5: ${res("mr", m.soft5, "pct1")}`] },
    { phase: 2, title: "Fitting a person", qAt: 200000, fq: [], litAll: true,
      body: () => `In computational psychiatry the free numbers η, β and γ are ${T("fit", "fitted to one person's choices")}, and δ is the prediction error the model assumes they track.` },
    { phase: 2, title: "Q-learning, in one line", qAt: 200000, fq: [], litAll: true, showPol: true,
      body: () => `Q-learning corrects each estimate by η × δ after every week. The full study page puts all 13 parts on one page.` },
  ],
  build(svg, tappable) {
    const V = this.V = { bar: [] };
    svg.append(el("line", { x1: QX0, y1: 52, x2: QX0, y2: 236, stroke: "#4d4139", "stroke-width": 1.5 }));
    V.head = el("text", { x: 22, y: 30, class: "mut" }); svg.append(V.head);
    for (let s = 0; s < 3; s++) {
      svg.append(el("circle", { class: "node", cx: 30, cy: QY[s] + 2, r: 15, style: `fill:var(--s${ST[s]})` }), el("text", { class: "st", x: 30, y: QY[s] + 8, "text-anchor": "middle" }, ST[s]));
      V.bar.push([]);
      for (let a = 0; a < 2; a++) {
        const y = QY[s] - QBH + a * (QBH + 4), g = el("g", {}), w = el("g", {});
        const r = el("rect", { class: "bar-r", x: QX0, y, height: QBH, width: 0, rx: 4, style: `fill:${a ? "#f3e9dc" : "#8b7b6d"}` });
        const nm = el("text", { x: 54, y: y + 14, class: "cap" }, ACT[a]);
        const val = el("text", { x: QX0, y: y + 14, class: "big" });
        w.append(r, nm, val); g.append(el("rect", { class: "hitbox", x: 50, y: y - 2, width: 340, height: QBH + 4 }), w); svg.append(g);
        tappable(g, `q${s}${a}`, `Q for ${ACT[a]} in the ${SNAME[s]} state`); V.bar[s].push({ g: w, r, val, nm });
      }
    }
    V.pol = [0, 1, 2].map((s) => { const t = el("text", { x: 392, y: QY[s] + 8, "text-anchor": "end", class: "tF big" }); svg.append(t); return t; });
  },
  qa(cx) { const v = cx.st.qAt; return typeof v === "function" ? v(cx) : v; },
  draw(cx) {
    const { m, st } = cx, V = this.V, n = this.qa(cx), Q = n === 0 ? [[0, 0], [0, 0], [0, 0]] : n === 200000 ? m.run.Q : m.run.snaps[n];
    const fq = new Set(st.fq);
    const detail = st.detail != null ? st.detail : (st.week ? m.f.s : 0);
    for (let s = 0; s < 3; s++) for (let a = 0; a < 2; a++) {
      const B_ = V.bar[s][a], q = Q[s][a], w = Math.min(185, Math.abs(q) * QSC);
      B_.r.setAttribute("x", q >= 0 ? QX0 : QX0 - w); B_.r.setAttribute("width", w);
      const showV = s === detail && n > 0 && !st.showPol && !st.litAll;
      const inside = q >= 0 && QX0 + w + 50 > 396;
      B_.val.textContent = f2(q); B_.val.setAttribute("x", inside ? QX0 + w - 6 : q >= 0 ? QX0 + w + 6 : QX0 + 6);
      B_.val.setAttribute("text-anchor", inside ? "end" : "start"); B_.val.style.fill = inside ? "#241d19" : "";
      B_.val.setAttribute("class", "big" + (showV ? "" : " off"));
      B_.nm.setAttribute("class", "cap" + (s === detail ? "" : " off"));
      B_.g.setAttribute("class", st.litAll || fq.has(s) || !fq.size ? (st.week && s === m.f.s && a === m.f.a ? "focus" : "") : "dim");
    }
    V.head.textContent = st.week ? `week 1: ${ST[m.f.s]}, ${ACT[m.f.a]}, r = ${f1(m.f.r)}, next ${ST[m.f.s2]}` : n === 0 ? "before any week" : `after ${n.toLocaleString("en")} week${n > 1 ? "s" : ""}`;
    V.pol.forEach((t, s) => { t.textContent = ACT[Q[s][1] > Q[s][0] ? 1 : 0]; t.setAttribute("class", "tF big" + (st.showPol ? "" : " off")); });
  },
  part(id, cx) {
    const m = cx.m, s = +id[1], a = +id[2], n = this.qa(cx), v = (x) => `<span class="v">${x}</span>`;
    const Q = n === 0 ? 0 : (n === 200000 ? m.run.Q : m.run.snaps[n])[s][a];
    return [`Q(${ST[s]}, ${ACT[a]}) = ${f2(Q)}`, n === 0 ? `Still the starting guess of 0.` : `The estimate after ${v(n.toLocaleString("en"))} week${n > 1 ? "s" : ""}. Value iteration's exact Q is ${v(f2(m.vi.Q[s][a]))}.`];
  },
};
