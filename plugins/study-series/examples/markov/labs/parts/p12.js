/*META {"slug":"p12","title":"12 · How the discount factor flips the policy","h1":"12 · How γ flips the policy","aria":"Two strips along a line from γ = 0 to γ = 1, one for the depressed state and one for the elevated state, showing the best action at each γ. A marker shows the γ of the current step. Below, a bar shows the long-run share of weeks in each mood state when the best policy is followed.","search":"A step-by-step phone lab showing how the discount factor of a toy mood decision problem changes the best policy. The reader moves γ from short-sighted to far-sighted, reveals when the best action flips in the depressed and elevated states, and sees the long-run share of depressed weeks fall. Warm dark notebook look."}*/
const LX0 = 64, LX1 = 376, RY = [56, 108], RH = 30, BARY = 196, BARH = 28;
const gx = (g) => LX0 + (LX1 - LX0) * g;
const LAB = {
  mode: "computed",
  phases: ["Short-sighted", "Far-sighted", "The pattern"],
  source: "Computed in this page. Toy numbers, not patient data.",
  next: null,
  init(S) { S.R = R0.map((r) => r.slice()); S.TR = TR0.map((a) => a.map((r) => r.slice())); S.kind = "base"; },
  cases: {
    base: { set() {}, at: 0 },
    cost: { label: "Costlier activation", at: 5, set(S) { S.R[0][1] = -2.5; S.kind = "cost"; } },
    crash: { label: "Bigger crash risk", at: 5, set(S) { S.TR[1][2] = [0.5, 0.1, 0.4]; S.kind = "crash"; } },
  },
  compute(S) {
    const at = (g) => { const vi = valueIter(S.R, S.TR, g); const st = stationary(policyChain(S.TR, vi.pol)); return { g, Q: vi.Q, pol: vi.pol, st }; };
    const G = [0.5, 0.7, 0.9].map(at);
    const flip = (s) => { const p0 = at(0.02).pol[s], p1 = at(0.98).pol[s]; if (p0 === p1) return null;
      let lo = 0.02, hi = 0.98; for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (at(mid).pol[s] === p0) lo = mid; else hi = mid; } return (lo + hi) / 2; };
    const th = [flip(0), flip(2)], ends = [at(0.02).pol, at(0.98).pol];
    return { R: S.R, TR: S.TR, G, th, ends, kind: S.kind, at };
  },
  checks(m) {
    return [
      { name: "each policy takes the larger Q", pass: m.G.every((x) => x.pol.every((a, s) => x.Q[s][a] >= x.Q[s][1 - a] - 1e-12)) },
      { name: "long-run mixes sum to 1 and are fixed by P^π", pass: m.G.every((x) => Math.abs(sum(x.st) - 1) < 1e-9 && vecMat(x.st, policyChain(m.TR, x.pol)).every((v, j) => Math.abs(v - x.st[j]) < 1e-9)) },
      { name: "the action really changes at each flip point", pass: m.th.every((t, s) => t == null || m.at(Math.max(0.02, t - 0.01)).pol[s ? 2 : 0] !== m.at(Math.min(0.98, t + 0.01)).pol[s ? 2 : 0]) },
    ];
  },
  gloss: {
    a: ["a", "An action: rest or activate."],
    i: ["i", "This week's state."],
    P: ["P", "The chance of next week's state, given this week's state and action."],
    gamma: ["γ, the discount factor", "How much later weeks count. γ near 0: only this week matters (short-sighted). γ near 1: the future counts almost fully (far-sighted)."],
    policy: ["Best policy", "The action with the larger Q in each state, from value iteration (part 11)."],
    Q: ["Q(s, a)", "The expected return from action a in state s, then acting well. The best action has the larger Q."],
    chain: ["Pᵖ, the policy's chain", "Once the action in each state is fixed, each state has one row of next-week chances, so the MDP is a plain Markov chain again."],
    longrun: ["Long-run share", "The stationary distribution of the policy's chain (part 3): the share of weeks spent in each state over a long stretch."],
    flip: ["Flip point", "The γ at which the two actions in a state are worth the same, so the best action changes."],
    trait: ["γ as a person's trait", "In computational psychiatry, a parameter like γ can be estimated from one person's choices, then compared between people."],
    pi: ["π(s)", "The action the policy takes in state s."],
    s: ["s", "A state."], j: ["j", "Next week's state."],
  },
  steps: [
    { phase: 0, title: "Changing only γ", gi: 0, rows: [0, 2], focus: [],
      body: () => `Part 11 used ${T("gamma", "γ")} = 0.9. Here we change only γ and keep everything else the same. The marker shows γ; each strip shows the ${T("policy", "best action")} in ${sx(0)} or ${sx(2)}.`,
      hint: "Tap a strip, the marker or the bar to ask what it shows." },
    { phase: 0, title: "A short-sighted person", gi: 0, rows: [0, 2], focus: [0],
      body: (m) => `At γ = 0.5 a week from now counts half as much as today. In ${sx(0)} the better choice is then to ${ACT[m.G[0].pol[0]]}: compare the two ${T("Q", "Q values")}.`,
      math: () => M(mi("Q", "", "Q"), mo("("), ms(0), mo(","), mi("a", "", "a"), mo(")"), mt(" at "), mi("γ", "", "gamma"), mo("="), mn("0.5")),
      nums: (m) => [0, 1].map((a) => `${ACT[a]}: ${res(m.G[0].pol[0] === a ? "mr" : "", m.G[0].Q[0][a], "f2")}`) },
    { phase: 0, title: "Its long run", gi: 0, rows: [0, 2], bar: true, focus: ["bar"],
      body: (m) => `With the action in each state fixed, the MDP is a plain ${T("chain", "Markov chain")} again (part 1), so it has a ${T("longrun", "long-run mix")}. Policy: ${m.G[0].pol.map((a, s) => `${sx(s)} ${ACT[a]}`).join(", ")}.`,
      math: () => M(msubsup(mi("P", "", "chain"), mi("ij"), mi("π", "", "pi"), "chain"), mo("="), mi("P", "", "P"), mo("("), mi("j", "", "j"), mo("|"), mi("i", "", "i"), mo(","), mi("π", "", "pi"), mo("("), mi("i", "", "i"), mo(")"), mo(")")),
      nums: (m) => [`long run: ${m.G[0].st.map((x, k) => `${sx(k)} ${res(SCL[k], x, "pct")}`).join(", ")}`] },
    { phase: 1, title: "γ = 0.7", gi: 1, rows: [0, 2], focus: [0],
      body: (m) => m.G[1].pol[0] !== m.G[0].pol[0] ? `At γ = 0.7 next week counts more, and the best action in ${sx(0)} flips to ${ACT[m.G[1].pol[0]]}.` : `At γ = 0.7 the best action in ${sx(0)} is still ${ACT[m.G[1].pol[0]]}.`,
      math: () => M(mi("Q", "", "Q"), mo("("), ms(0), mo(","), mi("a", "", "a"), mo(")"), mt(" at "), mi("γ", "", "gamma"), mo("="), mn("0.7")),
      nums: (m) => [0, 1].map((a) => `${ACT[a]}: ${res(m.G[1].pol[0] === a ? "mr" : "", m.G[1].Q[0][a], "f2")}`) },
    { phase: 1, title: "γ = 0.9: far-sighted", gi: 2, rows: [0, 2], focus: [2],
      body: (m) => m.G[2].pol[2] !== m.G[1].pol[2] ? `At γ = 0.9 the elevated state flips too: resting now beats the good week that activating would give, because it avoids the drop into ${sx(0)}.` : `At γ = 0.9 the best action in ${sx(2)} stays ${ACT[m.G[2].pol[2]]}.`,
      math: () => M(mi("Q", "", "Q"), mo("("), ms(2), mo(","), mi("a", "", "a"), mo(")"), mt(" at "), mi("γ", "", "gamma"), mo("="), mn("0.9")),
      nums: (m) => [0, 1].map((a) => `${ACT[a]}: ${res(m.G[2].pol[2] === a ? "mr" : "", m.G[2].Q[2][a], "f2")}`) },
    { phase: 1, title: "The far-sighted long run", gi: 2, rows: [0, 2], bar: true, focus: ["bar"],
      body: (m) => `Same states, same chances, same rewards; only γ changed. Under the far-sighted policy the share of depressed weeks falls from ${pct(m.G[0].st[0])} to ${pct(m.G[2].st[0])}.`,
      math: () => M(mt("long run of "), msup(mi("P", "", "chain"), mi("π", "", "pi")), mt(" at "), mi("γ", "", "gamma"), mo("="), mn("0.9")),
      nums: (m) => [`long run: ${m.G[2].st.map((x, k) => `${sx(k)} ${res(SCL[k], x, "pct")}`).join(", ")}`] },
    { phase: 2, title: "Where the flips happen", gi: null, rows: [0, 2], bands: true, focus: [0, 2],
      body: (m) => `Each strip now shows the best action at every γ. The ${T("flip", "flip points")} are where the two actions are worth the same.` + (m.kind === "cost" ? ` A costlier effort pushes ${sx(0)}'s flip to a higher γ.` : m.kind === "crash" ? ` A bigger crash risk makes resting in ${sx(2)} pay off at a lower γ.` : ``),
      math: () => M(mt("flip: "), mi("Q", "", "Q"), mo("("), mi("s", "", "s"), mo(","), mt("rest"), mo(")"), mo("="), mi("Q", "", "Q"), mo("("), mi("s", "", "s"), mo(","), mt("activate"), mo(")")),
      nums: (m) => [0, 1].map((i) => `${sx(i ? 2 : 0)} flips at γ ≈ ${m.th[i] == null ? "never (0–1)" : res("mr", m.th[i], "f2")}`) },
    { phase: 2, title: "γ as a person's trait", gi: null, rows: [0, 2], bands: true, litAll: true,
      body: () => `A short-sighted agent withdraws when low and pushes on when high; a far-sighted one does the opposite. Because γ is one number, it can be ${T("trait", "estimated from a person's choices")}.` },
    { phase: 2, title: "Discounting, in one line", gi: 2, rows: [0, 2], bands: true, litAll: true,
      body: () => `Changing only γ can flip the best policy, and with it the long-run mood. Part 13 learns the values from experience.` },
  ],
  build(svg, tappable) {
    const V = this.V = { row: [] };
    const mg = el("g", {}), mw = el("g", {}); V.mline = el("line", { y1: 44, y2: 164, stroke: "#f3e9dc", "stroke-width": 2.5 });
    V.mlab = el("text", { y: 38, "text-anchor": "middle", class: "big tF" }); mw.append(V.mline, V.mlab); mg.append(el("rect", { class: "hitbox", x: 0, y: 24, width: 30, height: 140 }), mw); svg.append(mg);
    tappable(mg, "marker", "The current γ"); V.mg = mw; V.mhit = mg.firstChild;
    for (let i = 0; i < 2; i++) {
      const s = i ? 2 : 0, g = el("g", {}), w = el("g", {}), y = RY[i];
      w.append(el("circle", { class: "node", cx: 28, cy: y + RH / 2, r: 15, style: `fill:var(--s${ST[s]})` }), el("text", { class: "st", x: 28, y: y + RH / 2 + 6, "text-anchor": "middle" }, ST[s]));
      const track = el("rect", { x: LX0, y, width: LX1 - LX0, height: RH, rx: 8, fill: "#352c28" });
      const segs = [0, 1].map(() => el("rect", { y, height: RH, rx: 8, x: LX0, width: 0, class: "bar-r" }));
      const segT = [0, 1].map(() => el("text", { y: y + RH / 2 + 5, "text-anchor": "middle", class: "big" }));
      const chip = el("rect", { y: y - 2, height: RH + 4, rx: 10, width: 86, fill: "#f3e9dc", class: "off" });
      const chipT = el("text", { y: y + RH / 2 + 5, "text-anchor": "middle", class: "big", style: "fill:#241d19" });
      w.append(track, ...segs, ...segT, chip, chipT); g.append(w); svg.append(g);
      tappable(g, "r" + i, `Best action in the ${SNAME[s]} state`); V.row.push({ g: w, segs, segT, chip, chipT, s });
    }
    V.axis = el("line", { x1: LX0, x2: LX1, y1: 158, y2: 158, stroke: "#4d4139", "stroke-width": 1.5 }); svg.append(V.axis);
    V.ticks = [0, 1].map((v) => { const t = el("text", { x: gx(v), y: 176, "text-anchor": "middle", class: "cap" }, String(v)); svg.append(t); return t; });
    V.gcap = el("text", { x: (LX0 + LX1) / 2, y: 176, "text-anchor": "middle", class: "cap" }, "γ"); svg.append(V.gcap);
    V.th = [0, 1].map(() => { const l = el("line", { y1: 46, y2: 160, stroke: "#f0c36b", "stroke-width": 1.6, "stroke-dasharray": "4 4", class: "off" }); svg.append(l); return l; });
    const bg = el("g", {}), bw = el("g", {}); bg.append(bw); svg.append(bg); tappable(bg, "bar", "Long-run share of weeks under this policy");
    V.bar = [0, 1, 2].map((k) => { const r = el("rect", { class: "bar-r " + FCL[k], y: BARY, height: BARH, x: LX0, width: 0 }); bw.append(r); return r; });
    V.barT = [0, 1, 2].map(() => { const t = el("text", { y: BARY + BARH / 2 + 5, "text-anchor": "middle", class: "st", style: "font-size:13.5px" }); bw.append(t); return t; });
    V.barCap = el("text", { x: LX0 - 6, y: BARY + BARH / 2 + 5, "text-anchor": "end", class: "cap" }, "long run"); bw.append(V.barCap);
    V.bw = bw;
  },
  draw(cx) {
    const { m, st } = cx, V = this.V, gi = st.gi, cur = gi == null ? null : m.G[gi], focus = new Set(st.focus || []);
    V.row.forEach((R_, i) => {
      const s = R_.s, th = m.th[i], p0 = m.ends[0][s], p1 = m.ends[1][s];
      const parts = th == null ? [[0, 1, p0], [1, 1, p0]] : [[0, th, p0], [th, 1, p1]];
      parts.forEach(([a, b, act], n) => {
        const on = !!st.bands;
        R_.segs[n].setAttribute("x", gx(a)); R_.segs[n].setAttribute("width", on ? Math.max(0, gx(b) - gx(a) - (n === 0 && th != null ? 3 : 0)) : 0);
        R_.segs[n].style.fill = act ? "#f3e9dc" : "#6d5f55";
        R_.segT[n].setAttribute("x", (gx(a) + gx(b)) / 2); R_.segT[n].textContent = ACT[act];
        R_.segT[n].setAttribute("class", "big" + (on && gx(b) - gx(a) > 70 ? "" : " off")); R_.segT[n].style.fill = act ? "#241d19" : "var(--ink)";
      });
      const showChip = !st.bands && cur;
      if (cur) { const x = gx(cur.g); R_.chip.setAttribute("x", x - 43); R_.chipT.setAttribute("x", x); R_.chipT.textContent = ACT[cur.pol[s]]; }
      R_.chip.setAttribute("class", showChip ? "" : "off"); R_.chipT.setAttribute("class", "big" + (showChip ? "" : " off"));
      R_.g.setAttribute("class", st.litAll || !focus.size || focus.has(s) ? (focus.has(s) ? "focus" : "") : "dim");
    });
    V.th.forEach((l, i) => { const t = m.th[i]; const on = !!st.bands && t != null; if (on) { l.setAttribute("x1", gx(t)); l.setAttribute("x2", gx(t)); } l.setAttribute("class", on ? "" : "off"); });
    V.mg.setAttribute("class", cur ? "" : "off");
    if (cur) { V.mline.setAttribute("x1", gx(cur.g)); V.mline.setAttribute("x2", gx(cur.g)); V.mlab.setAttribute("x", gx(cur.g)); V.mlab.textContent = `γ = ${cur.g}`; V.mhit.setAttribute("x", gx(cur.g) - 15); }
    const showBar = !!st.bar && cur;
    V.bw.setAttribute("class", showBar ? (focus.has("bar") ? "" : "") : "off");
    let x = LX0; const W = LX1 - LX0;
    for (let k = 0; k < 3; k++) { const w = showBar ? W * cur.st[k] : 0; V.bar[k].setAttribute("x", x); V.bar[k].setAttribute("width", w);
      V.barT[k].setAttribute("x", x + w / 2); V.barT[k].textContent = `${ST[k]} ${pct(showBar ? cur.st[k] : 0)}`; V.barT[k].setAttribute("class", "st" + (showBar && w > 56 ? "" : " off")); x += w; }
  },
  part(id, cx) {
    const m = cx.m, st = cx.st, cur = st.gi == null ? null : m.G[st.gi], v = (x) => `<span class="v">${x}</span>`;
    if (id === "marker") return [`γ = ${cur ? cur.g : ""}`, `The discount factor used in this step.`];
    if (id === "bar") return ["Long run", cur && st.bar ? `Under this policy: ${cur.st.map((x, k) => `${ST[k]} ${v(pct(x))}`).join(", ")} of weeks.` : "It appears when a policy is fixed."];
    const i = +id[1], s = i ? 2 : 0;
    if (st.bands) return [`${SNAME[s][0].toUpperCase() + SNAME[s].slice(1)}`, m.th[i] == null ? `The best action is the same for every γ.` : `Best action: ${v(ACT[m.ends[0][s]])} below γ ≈ ${f2(m.th[i])}, ${v(ACT[m.ends[1][s]])} above.`];
    return [`${SNAME[s][0].toUpperCase() + SNAME[s].slice(1)} at γ = ${cur.g}`, `Best action: ${v(ACT[cur.pol[s]])}. Q rest ${v(f2(cur.Q[s][0]))}, Q activate ${v(f2(cur.Q[s][1]))}.`];
  },
};
