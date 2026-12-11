/*META {"slug":"p10","title":"10 · Choices and rewards: the Markov decision process","h1":"10 · Choices and rewards","aria":"One mood state on the left with two branches: rest and activate. Each branch shows the reward for this week and a bar split into next week's chances of being depressed, euthymic or elevated.","search":"A step-by-step phone lab that introduces the Markov decision process with a toy mood model. The reader sees how two actions, rest and activate, change next week's mood chances and this week's reward, and reveals how a discount factor turns future rewards into one return. Warm dark notebook look."}*/
const NX = 46, NYc = 125, AX = 128, AY = [74, 178], BX0 = 196, BX1 = 388, BH = 28;
const LAB = {
  mode: "computed",
  phases: ["Actions", "Rewards", "The future"],
  source: "Computed in this page. Toy numbers, not patient data.",
  next: null,
  init(S) { S.TR = TR0.map((a) => a.map((r) => r.slice())); S.R = R0.map((r) => r.slice()); S.kind = "base"; },
  cases: {
    base: { set() {}, at: 0 },
    nocost: { label: "No extra effort cost", at: 4, set(S) { S.R[0][1] = -1.0; S.kind = "nocost"; } },
    crash: { label: "Bigger crash risk", at: 5, set(S) { S.TR[1][2] = [0.5, 0.1, 0.4]; S.kind = "crash"; } },
  },
  compute(S) {
    const ret = (g) => [S.R[0][1], 1, 1].reduce((acc, r, k) => acc + r * g ** k, 0);
    return { TR: S.TR, R: S.R, r09: ret(0.9), r05: ret(0.5), kind: S.kind };
  },
  checks(m) {
    return [
      { name: "every next-week row sums to 1", pass: m.TR.every((A) => rowsSumTo1(A)) },
      { name: "return at γ=0.9 = r0 + 0.9 r1 + 0.81 r2", pass: Math.abs(m.r09 - (m.R[0][1] + 0.9 + 0.81)) < 1e-12 },
      { name: "all values finite", pass: [m.r09, m.r05].every(Number.isFinite) },
    ];
  },
  gloss: {
    mdp: ["Markov decision process (MDP)", "A Markov chain in which a decision-maker picks an action each week. The action changes the chances of next week's state and gives a reward."],
    action: ["Action", "What the person chooses this week. In this toy: rest (pull back, cut activities) or activate (keep up activities and contacts)."],
    reward: ["Reward, r", "One number for how good this week feels. Higher is better. It depends on the state and the action."],
    ret: ["Return, G", "The total of all future rewards, with later weeks counted less. The person wants it high."],
    gamma: ["γ, the discount factor", "A number from 0 to 1. A reward k weeks ahead counts γᵏ times as much as the same reward now. Small γ means short-sighted."],
    policy: ["Policy, π", "A rule that says which action to take in each state."],
    P: ["P(s′ | s, a)", "The chance that next week's state is s′, after action a in state s. Each action has its own transition matrix."],
    R: ["R(s, a)", "The reward for taking action a in state s."],
    s: ["s", "This week's state."],
    s2: ["s′", "Next week's state."],
    a: ["a", "The action chosen this week."],
    rt: ["rₜ", "The reward in week t."],
    sum: ["∑ₖ", "Add over k = 0, 1, 2, …: this week, next week, the week after, and so on."],
  },
  steps: [
    { phase: 0, title: "A person who acts", st: 0, show: [],
      body: () => `Parts 1–9 described moods that happen to a person. A ${T("mdp", "Markov decision process")} adds a person who chooses: each week, in state ${sx(0)}, ${sx(1)} or ${sx(2)}, they pick an action.`,
      hint: "Tap a branch, a bar or a symbol to ask about it." },
    { phase: 0, title: "Two actions", st: 0, show: ["act"],
      body: () => `This toy has two ${T("action", "actions")}: rest, meaning pull back and cut activities, and activate, meaning keep up activities and contacts. Here the person is depressed this week.` },
    { phase: 0, title: "Next week depends on the action", st: 0, show: ["act", "bar"], barAt: 1,
      body: (m) => `Each action has its own row of chances for next week. From ${sx(0)}, activating raises the chance of reaching ${sx(1)} from ${fp(m.TR[0][0][1])} to ${fp(m.TR[1][0][1])}.`,
      math: () => M(mi("P", "", "P"), mo("("), mi("s′", "", "s2"), mo("|"), ms(0), mo(","), mi("a", "", "a"), mo(")")),
      nums: (m) => [0, 1].map((a) => `${ACT[a]}: ${m.TR[a][0].map((x, k) => `${sx(k)} ${res(SCL[k], x, "fp")}`).join(" · ")}`) },
    { phase: 1, title: "Rewards", st: 0, show: ["act", "bar", "rew"], rewAt: 1,
      body: () => `Each week also gives a ${T("reward", "reward")}: one number for how good it feels. A depressed week feels bad either way, and activating adds the effort.`,
      math: () => M(mi("R", "mg", "R"), mo("("), ms(0), mo(","), mi("a", "", "a"), mo(")")),
      nums: (m) => [0, 1].map((a) => `${ACT[a]}: ${res("mg", m.R[0][a], "f1")}`) },
    { phase: 1, title: "The trade-off in D", st: 0, show: ["act", "bar", "rew"], all: true,
      body: (m) => m.R[0][1] >= m.R[0][0] ? `With no extra effort cost, activating is at least as good this week and better for next week. There is no trade-off left in ${sx(0)}.`
        : `Activating feels worse this week (${f1(m.R[0][1])} against ${f1(m.R[0][0])}) but more than doubles the chance of reaching ${sx(1)} next week. The better action for now is not the better action for later.` },
    { phase: 1, title: "The trade-off in M", st: 2, show: ["act", "bar", "rew"], all: true, barAt: 0,
      body: (m) => `In ${sx(2)} it is the other way round. Activating feels better now (${f1(m.R[2][1])} against ${f1(m.R[2][0])}), but raises the chance of dropping into ${sx(0)} from ${fp(m.TR[0][2][0])} to ${fp(m.TR[1][2][0])}.`,
      math: () => M(mi("P", "", "P"), mo("("), ms(0), mo("|"), ms(2), mo(","), mi("a", "", "a"), mo(")")),
      nums: (m) => [0, 1].map((a) => `${ACT[a]}: drop to ${sx(0)} ${res("sD", m.TR[a][2][0], "fp")}, reward ${res("mg", m.R[2][a], "f1")}`) },
    { phase: 2, title: "Counting the future", st: 0, show: ["act", "bar", "rew"], focusRew: true,
      body: () => `The person wants a high ${T("ret", "return")}: this week's reward plus later ones, each counted less by the ${T("gamma", "discount factor γ")}. Example: activate in ${sx(0)}, then two euthymic weeks worth 1 each.`,
      math: () => M(mi("G", "", "ret"), mo("="), msub(mi("r", "mg", "rt"), mn("0"), "rt"), mo("+"), mi("γ", "", "gamma"), msub(mi("r", "mg", "rt"), mn("1"), "rt"), mo("+"), msup(mi("γ", "", "gamma"), mn("2")), msub(mi("r", "mg", "rt"), mn("2"), "rt"), mo("+"), mo("…")),
      nums: (m) => [`γ = 0.9: ${c("mg", f1(m.R[0][1]))} + 0.9×1 + 0.81×1 = ${res("mr", m.r09, "f2")}`, `γ = 0.5: ${c("mg", f1(m.R[0][1]))} + 0.5×1 + 0.25×1 = ${res("mr", m.r05, "f2")}`] },
    { phase: 2, title: "Choices, in one line", st: 0, show: ["act", "bar", "rew"], all: true, litAll: true,
      body: () => `An MDP is states, actions, chances, rewards and γ. A ${T("policy", "policy")} picks an action per state; part 11 finds the best one.` },
  ],
  build(svg, tappable) {
    const V = this.V = { br: [] };
    const g = el("g", {}), w = el("g", { class: "node-g" });
    V.halo = el("circle", { class: "halo", cx: NX, cy: NYc, r: 33 }); V.node = el("circle", { class: "node", cx: NX, cy: NYc, r: 26 });
    V.nt = el("text", { class: "st", x: NX, y: NYc + 6, "text-anchor": "middle" });
    w.append(V.halo, V.node, V.nt); g.append(w); svg.append(g); tappable(g, "node", "This week's state"); V.ng = w;
    for (let a = 0; a < 2; a++) {
      const gb = el("g", {}), wb = el("g", {});
      const line = el("path", { class: "edge", d: `M${NX + 26} ${NYc} C${NX + 50} ${NYc} ${AX - 60} ${AY[a]} ${AX - 40} ${AY[a]}`, "stroke-width": 3 });
      const box = el("rect", { class: "box", x: AX - 40, y: AY[a] - 18, width: 80, height: 36, rx: 18 });
      const at = el("text", { x: AX, y: AY[a] + 5, "text-anchor": "middle", class: "big" }, ACT[a]);
      const segs = [0, 1, 2].map((k) => el("rect", { class: "bar-r " + FCL[k], y: AY[a] - BH / 2, height: BH, x: BX0, width: 0 }));
      const segT = [0, 1, 2].map((k) => el("text", { class: "st", y: AY[a] + 5, "text-anchor": "middle", style: "font-size:13.5px" }));
      const rew = el("text", { x: BX0, y: AY[a] - BH / 2 - 8, class: "tG big" });
      wb.append(line, box, at, ...segs, ...segT, rew); gb.append(el("rect", { class: "hitbox", x: AX - 44, y: AY[a] - 40, width: BX1 - AX + 48, height: 70 }), wb); svg.append(gb);
      tappable(gb, "a" + a, `The ${ACT[a]} branch`);
      V.br.push({ g: wb, line, box, at, segs, segT, rew });
    }
  },
  draw(cx) {
    const { m, st, r } = cx, V = this.V, s = st.st, show = new Set(st.show);
    V.node.style.fill = `var(--s${ST[s]})`; V.nt.textContent = ST[s];
    V.ng.setAttribute("class", "node-g " + (cx.k === 0 ? "focus" : "lit"));
    for (let a = 0; a < 2; a++) {
      const b = V.br[a], barOn = show.has("bar") && (st.barAt == null || st.all || r > 0 || cx.k > 2), rowShown = barOn && (st.barAt == null || st.all || r >= a + 1 || cx.k !== 2);
      const rewOn = show.has("rew") && (!st.rewAt || r >= a + 1 || cx.k > 3);
      b.g.setAttribute("class", !show.has("act") ? "off" : "");
      b.box.parentNode && b.box.setAttribute("class", "box");
      const isF = (cx.k === 1) || (cx.k === 2 && r === a + 1) || (cx.k === 3 && r === a + 1) || (st.focusRew && a === 1);
      b.g.setAttribute("class", !show.has("act") ? "off" : isF ? "focus" : "");
      let x = BX0; const W = BX1 - BX0;
      for (let k = 0; k < 3; k++) {
        const wv = rowShown ? W * m.TR[a][s][k] : 0;
        b.segs[k].setAttribute("x", x); b.segs[k].setAttribute("width", wv);
        b.segT[k].setAttribute("x", x + wv / 2); b.segT[k].textContent = `${ST[k]} ${pct(m.TR[a][s][k])}`;
        b.segT[k].setAttribute("class", "st" + (rowShown && wv >= 62 ? "" : " off"));
        x += wv;
      }
      b.rew.textContent = `reward ${f1(m.R[s][a])}`; b.rew.setAttribute("class", "tG big" + (rewOn ? "" : " off"));
    }
  },
  part(id, cx) {
    const m = cx.m, s = cx.st.st, v = (x) => `<span class="v">${x}</span>`;
    if (id === "node") return [`This week: ${SNAME[s]}`, `The state the person is in now. The two branches are the choices open to them.`];
    const a = +id[1];
    return [`${ACT[a][0].toUpperCase() + ACT[a].slice(1)} in ${ST[s]}`, cx.k < 2 ? `One of the two actions. Its effects appear at the next steps.` : `Next week: ${m.TR[a][s].map((x, k) => `${ST[k]} ${v(pct(x))}`).join(", ")}.` + (cx.k >= 3 ? ` Reward this week: ${v(f1(m.R[s][a]))}.` : ``)];
  },
};
