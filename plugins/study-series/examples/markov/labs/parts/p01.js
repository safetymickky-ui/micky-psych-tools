/*META {"slug":"p01","title":"1 · Mood as a Markov chain","h1":"1 · Mood as a Markov chain","aria":"Three mood states, depressed, euthymic and elevated, drawn as circles joined by arrows. A thicker arrow is a more likely move from one week to the next. The part the current step explains glows; the rest is dimmed.","search":"A step-by-step phone lab that introduces a Markov chain with three weekly mood states and the arrows between them. The reader taps states, arrows and symbols, and reveals small sums to see that each row of the transition matrix adds up to one. Warm dark notebook look."}*/
const P_STEP = { loops: 1, rowE: 2, rowD: 3, rowM: 4, matrix: 5 };
const LAB = {
  mode: "computed",
  phases: ["States", "Arrows", "Matrix"],
  source: "Computed in this page. Toy numbers, not patient data.",
  next: null,
  init(S) { S.P = P0.map((r) => r.slice()); },
  cases: {
    base: { set() {}, at: 0 },
    sticky: { label: "Stickier depression", at: 3, set(S) { S.P[0] = [0.95, 0.045, 0.005]; } },
    brief: { label: "Short elevated spells", at: 4, set(S) { S.P[2] = [0.2625, 0.4375, 0.30]; } },
  },
  compute(S) { return { P: S.P }; },
  checks(m) {
    return [
      { name: "every row of P sums to 1, entries in 0–1", pass: rowsSumTo1(m.P) },
      { name: "all values finite", pass: m.P.flat().every(Number.isFinite) },
    ];
  },
  gloss: {
    state: ["State", "The condition the person is in this week. Here there are three: depressed (D), euthymic (E) and elevated (M). Exactly one is true each week."],
    transition: ["Transition", "A move from this week's state to next week's state. Staying in the same state also counts as a transition."],
    prob: ["Probability", "A number from 0 to 1 for how likely something is. 0.18 means about 18 times out of 100."],
    matrix: ["Transition matrix (P)", "A table with one row for each state this week and one column for each state next week. Each entry is the chance of that move."],
    markov: ["Markov property", "Next week depends only on this week. Knowing earlier weeks adds nothing once this week is known. Models make this assumption to stay simple."],
    P: ["P", "The transition matrix: the table of all the chances of moving between states in one week."],
    Pij: ["Pᵢⱼ", "The entry of P in row i and column j: the chance of being in state j next week, given state i this week."],
    s: ["sₜ", "The person's state in week t. It is one of D, E or M."],
    t: ["t", "The week number. t + 1 is the week after week t."],
    Pr: ["Pr( … )", "Probability of what is inside the brackets."],
    given: ["The bar |", "Read it as \"given that\". Pr(A | B) is the chance of A when we already know B."],
    i: ["i", "This week's state, the row of P."],
    j: ["j", "Next week's state, the column of P."],
    D: ["D, depressed", "One of the three states of the toy model."],
    E: ["E, euthymic", "One of the three states of the toy model: mood in the normal range."],
    M: ["M, elevated", "One of the three states of the toy model: elevated mood."],
    one: ["Adds up to 1", "Next week the person must be in some state, so the chances of all the possible moves from one state add up to 1."],
  },
  steps: [
    { phase: 0, title: "Three mood states", focus: ["n0", "n1", "n2"],
      body: () => `This toy model looks at one person's mood once a week. Each week the person is in exactly one of three ${T("state", "states")}: depressed (${sx(0)}), euthymic (${sx(1)}) or elevated (${sx(2)}).`,
      hint: "Each card explains the glowing part. Tap a dotted word, a symbol, or any part of the picture to ask what it is." },
    { phase: 0, title: "Staying in the same state", focus: ["a00", "a11", "a22"], labels: [0, 1, 2].map((k) => [k, k]),
      body: (m) => `Most weeks, mood stays where it was. The loop on each state is the ${T("prob", "probability")} of staying one more week, and a thicker loop means a higher chance. Elevated mood is the least stable here (${f2(m.P[2][2])}).` },
    { phase: 1, title: "Leaving euthymia", focus: ["a10", "a11", "a12"], lit: ["n1"], labels: [[1, 0], [1, 1], [1, 2]],
      body: () => `From ${sx(1)}, next week can be ${sx(1)} again, ${sx(0)} or ${sx(2)}. The three arrows that leave ${sx(1)} cover every possibility, so their chances ${T("one", "add up to 1")}.`,
      math: () => M(msub(mi("P", "", "P"), row(ms(1), ms(0)), "Pij"), mo("+"), msub(mi("P", "", "P"), row(ms(1), ms(1)), "Pij"), mo("+"), msub(mi("P", "", "P"), row(ms(1), ms(2)), "Pij"), mo("="), mn("1", "", "one")),
      nums: (m) => [`${f2(m.P[1][0])} + ${f2(m.P[1][1])} + ${f2(m.P[1][2])} = ${res("mr", sum(m.P[1]), "f2")}`] },
    { phase: 1, title: "Leaving depression", focus: ["a00", "a01", "a02"], lit: ["n0"], labels: [[0, 0], [0, 1], [0, 2]],
      body: (m) => m.P[0][0] > 0.9
        ? `Now depression is very sticky: ${f2(m.P[0][0])} of depressed weeks are followed by another. Recovery to ${sx(1)} drops to ${fp(m.P[0][1])}, so episodes become long.`
        : `From ${sx(0)}, the usual way out is recovery to ${sx(1)} (${f2(m.P[0][1])}). A direct jump to ${sx(2)} is rare (${f2(m.P[0][2])}). With staying, they again add up to 1.`,
      math: () => M(msub(mi("P", "", "P"), row(ms(0), ms(0)), "Pij"), mo("+"), msub(mi("P", "", "P"), row(ms(0), ms(1)), "Pij"), mo("+"), msub(mi("P", "", "P"), row(ms(0), ms(2)), "Pij"), mo("="), mn("1", "", "one")),
      nums: (m) => [`${fp(m.P[0][0])} + ${fp(m.P[0][1])} + ${fp(m.P[0][2])} = ${res("mr", sum(m.P[0]), "f2")}`] },
    { phase: 1, title: "Leaving elevation", focus: ["a20", "a21", "a22"], lit: ["n2"], labels: [[2, 0], [2, 1], [2, 2]],
      body: (m) => `${sx(2)} is the least stable state: only ${f2(m.P[2][2])} of elevated weeks are followed by another. When it ends, it settles to ${sx(1)} (${f2(m.P[2][1])}) more often than it drops to ${sx(0)} (${f2(m.P[2][0])}).`,
      math: () => M(msub(mi("P", "", "P"), row(ms(2), ms(0)), "Pij"), mo("+"), msub(mi("P", "", "P"), row(ms(2), ms(1)), "Pij"), mo("+"), msub(mi("P", "", "P"), row(ms(2), ms(2)), "Pij"), mo("="), mn("1", "", "one")),
      nums: (m) => [`${fp(m.P[2][0])} + ${fp(m.P[2][1])} + ${fp(m.P[2][2])} = ${res("mr", sum(m.P[2]), "f2")}`] },
    { phase: 2, title: "The transition matrix", focus: [], litAll: true, rowReveal: true,
      body: () => `All nine arrows fit in one table, the ${T("matrix", "transition matrix")} P. Each row is a state this week and each column a state next week. Tap to fill it in one row at a time.`,
      math: () => M(msub(mi("P", "", "P"), row(mi("i", "", "i"), mi("j", "", "j")), "Pij"), mo("="), mi("Pr", "", "Pr"), mo("("), msub(mi("s", "", "s"), row(mi("t", "", "t"), mo("+"), mn("1")), "s"), mo("="), mi("j", "", "j"), mo("|", ), msub(mi("s", "", "s"), mi("t", "", "t"), "s"), mo("="), mi("i", "", "i"), mo(")")).replace('<mo stretchy="false">|</mo>', '<mo stretchy="false" data-term="given">|</mo>'),
      nums: (m) => [0, 1, 2].map((k) => `from ${sx(k)} → ${m.P[k].map((v, j) => `${sx(j)} ${res("", v, "fp")}`).join(" · ")}`) },
    { phase: 2, title: "No memory", focus: ["n1"],
      body: () => `Next week depends only on this week. Whether the person was depressed a month ago changes nothing in this model. This is the ${T("markov", "Markov property")}: an assumption the model makes, not a fact about mood.`,
      math: () => M2([mi("Pr", "", "Pr"), mo("("), msub(mi("s", "", "s"), row(mi("t", "", "t"), mo("+"), mn("1")), "s"), mo("|"), msub(mi("s", "", "s"), mi("t", "", "t"), "s"), mo(","), msub(mi("s", "", "s"), row(mi("t", "", "t"), mo("−"), mn("1")), "s"), mo(","), mo("…"), mo(")")],
        [mo("="), mi("Pr", "", "Pr"), mo("("), msub(mi("s", "", "s"), row(mi("t", "", "t"), mo("+"), mn("1")), "s"), mo("|"), msub(mi("s", "", "s"), mi("t", "", "t"), "s"), mo(")")]).replace(/<mo stretchy="false">\|<\/mo>/g, '<mo stretchy="false" data-term="given">|</mo>') },
    { phase: 2, title: "A chain, in one table", focus: [], litAll: true,
      body: () => `A Markov chain is a set of states plus one table of moving chances. Part 2 uses the table to forecast mood weeks ahead.` },
  ],
  build(svg, tappable) { this.V = stateDiagram(svg, tappable); },
  draw(cx) {
    const { m, st, r } = cx, focus = new Set(st.focus), lit = new Set(st.lit || []);
    let labels = {};
    for (const [a, b] of st.labels || []) labels[`${a}${b}`] = [fp(m.P[a][b]), ""];
    if (st.rowReveal && r > 0) { const k = r - 1; for (let b = 0; b < 3; b++) { labels[`${k}${b}`] = [fp(m.P[k][b]), ""]; focus.add(`a${k}${b}`); } focus.add("n" + k); }
    this.V.style({
      state: (id) => focus.has(id) ? "focus" : (lit.has(id) || st.litAll) ? "lit" : "dim",
      width: (a, b) => 2 + 10 * m.P[a][b], fill: () => 1, labels,
    });
  },
  part(id, cx) {
    const m = cx.m, k = cx.k, v = (s) => `<span class="v">${s}</span>`;
    if (id[0] === "n") {
      const s = +id[1];
      const t = k >= P_STEP.loops ? `It stays ${SNAME[s]} next week with chance ${v(f2(m.P[s][s]))}, and leaves with chance ${v(f2(1 - m.P[s][s]))}.` : `One of the three states. The next step shows how often it lasts another week.`;
      return [`${ST[s]}, ${SNAME[s]}`, t];
    }
    const a = +id[1], b = +id[2], shownAt = a === b ? P_STEP.loops : [P_STEP.rowD, P_STEP.rowE, P_STEP.rowM][a];
    const title = a === b ? `Stay ${SNAME[a]}` : `${ST[a]} → ${ST[b]}`;
    if (k < shownAt) return [title, `A possible move from ${SNAME[a]} this week to ${SNAME[b]} next week. Its number appears at step ${shownAt + 1}.`];
    return [`${title} = ${f2(m.P[a][b])}`, `Out of 100 ${SNAME[a]} weeks, about ${v(Math.round(100 * m.P[a][b]))} are followed by a${b === 1 ? "n" : ""} ${SNAME[b]} week.`];
  },
};
