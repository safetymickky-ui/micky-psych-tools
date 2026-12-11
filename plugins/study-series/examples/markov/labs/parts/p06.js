/*META {"slug":"p06","title":"6 · Hidden states and ratings","h1":"6 · Hidden states and ratings","aria":"Five weeks drawn left to right. The bottom row shows the weekly self-rating that is recorded. The top row shows the hidden mood state behind each rating, joined week to week by arrows, with dashed arrows down to the rating each state produced.","search":"A step-by-step phone lab that introduces the hidden Markov model with five weeks of mood ratings. The reader reveals the hidden mood states, the emission chances of each rating, and the probability of one whole story of states and ratings. Warm dark notebook look."}*/
const WX = [52, 126, 200, 274, 348], NY = 64, BY = 190, NR = 22;
const HID = [0, 0, 0, 1, 1], OBS = [0, 1, 0, 1, 2];
const PSTAR = [0.258, 0.663, 0.079];
const LAB = {
  mode: "computed",
  phases: ["Seen and hidden", "Ratings", "A story"],
  source: "Computed in this page. Toy numbers, not patient data.",
  next: null,
  init(S) { S.B = B0.map((r) => r.slice()); S.kind = "base"; },
  cases: {
    base: { set() {}, at: 0 },
    clear: { label: "Clear ratings", at: 4, set(S) { S.B = [[0.9, 0.05, 0.05], [0.05, 0.9, 0.05], [0.05, 0.05, 0.9]]; S.kind = "clear"; } },
    flat: { label: "Ratings say nothing", at: 4, set(S) { S.B = [0, 1, 2].map(() => [1 / 3, 1 / 3, 1 / 3]); S.kind = "flat"; } },
  },
  compute(S) {
    const B = S.B, cum = []; let p = PSTAR[HID[0]] * B[HID[0]][OBS[0]]; cum.push(p);
    for (let t = 1; t < 5; t++) { p *= P0[HID[t - 1]][HID[t]] * B[HID[t]][OBS[t]]; cum.push(p); }
    // the chance of the five ratings, adding over all 243 hidden stories
    let lik = 0; const paths = [];
    for (let c = 0; c < 243; c++) { const s = [0, 1, 2, 3, 4].map((t) => Math.floor(c / 3 ** t) % 3);
      let q = PSTAR[s[0]] * B[s[0]][OBS[0]]; for (let t = 1; t < 5; t++) q *= P0[s[t - 1]][s[t]] * B[s[t]][OBS[t]]; lik += q; paths.push(q); }
    return { B, cum, lik, best: Math.max(...paths), kind: S.kind };
  },
  checks(m) {
    let a = PSTAR.map((x, j) => x * m.B[j][OBS[0]]);
    for (let t = 1; t < 5; t++) a = vecMat(a, P0).map((x, j) => x * m.B[j][OBS[t]]);
    return [
      { name: "every row of B sums to 1", pass: rowsSumTo1(m.B) },
      { name: "sum over all 243 stories = forward likelihood", pass: Math.abs(sum(a) - m.lik) < 1e-15 },
      { name: "one story is never more likely than all of them", pass: m.cum[4] <= m.lik + 1e-18 },
      { name: "all values finite", pass: m.cum.every(Number.isFinite) },
    ];
  },
  gloss: {
    rating: ["Rating", "The weekly self-rating the clinic records: low, ok or high. It is the only thing observed."],
    hidden: ["Hidden state", "The mood state behind the rating: depressed, euthymic or elevated. In an HMM it is never observed directly."],
    hmm: ["Hidden Markov model (HMM)", "A Markov chain whose states are hidden, plus a rule for how each hidden state produces what we observe."],
    A: ["A", "The transition matrix of the hidden states. It is the matrix P from parts 1–5; HMM texts call it A."],
    B: ["B, the emission matrix", "One row per hidden state, one column per rating. Each entry is the chance that the state produces that rating."],
    Bjk: ["Bⱼₖ", "The chance that hidden state j produces rating k in a week."],
    o: ["oₜ", "The rating observed in week t."],
    s: ["sₜ", "The hidden state in week t."],
    k: ["k", "A rating: low, ok or high."],
    j: ["j", "A hidden state: D, E or M."],
    Pr: ["Pr( … )", "The probability of what is inside the brackets."],
    given: ["The bar |", "Read it as \"given that\"."],
    story: ["A story", "One full guess of the hidden states for every week, together with the ratings."],
    p0: ["p₀", "The chances of each hidden state in week 1. Here: the long-run mix from part 3."],
    prod: ["∏ (product)", "Multiply the expression for every week t from 2 on."],
    Bt: ["Bₜ", "Short for B of this week's hidden state and this week's rating: the chance that the state gave that rating."],
    At: ["Aₜ", "Short for A of last week's state and this week's state: the chance of that move."],
    filter: ["Filtering", "Which state is the person in this week, given the ratings so far? Part 7."],
    decode: ["Decoding", "Which single sequence of states best explains all the ratings? Part 8."],
    learn: ["Learning", "What are A and B, when only ratings were ever recorded? Part 9."],
  },
  steps: [
    { phase: 0, title: "What the clinic sees", seen: true,
      body: () => `Each week the person gives a ${T("rating", "self-rating")}: low, ok or high. Here are five weeks. This is all that is ever recorded.`,
      hint: "Tap a rating, a circle or a symbol to ask about it." },
    { phase: 0, title: "What it cannot see", seen: true, hidden: "?",
      body: () => `Behind each rating sits a ${T("hidden", "mood state")} that nobody observes directly. A ${T("hmm", "hidden Markov model")} keeps the two layers apart: hidden states on top, ratings below.` },
    { phase: 0, title: "The hidden layer is a chain", seen: true, hidden: "true", chain: true,
      body: () => `In this toy story the hidden states were ${sx(0)}, ${sx(0)}, ${sx(0)}, ${sx(1)}, ${sx(1)}. They move week to week by the same chain as before, matrix ${T("A", "A")}.`,
      math: () => M(mi("A", "", "A"), mo("="), mi("P", "", "A"), mt(" from parts 1–5")) },
    { phase: 1, title: "Each state gives a rating", seen: true, hidden: "true", fw: 0, emit: true,
      body: (m) => `A depressed week usually gives "low", but not always. The ${T("B", "emission matrix")} B holds the chance of each rating from each state.`,
      math: () => M(msub(mi("B", "mg", "B"), row(mi("j", "", "j"), mi("k", "", "k")), "Bjk"), mo("="), mi("Pr", "", "Pr"), mo("("), msub(mi("o", "", "o"), mi("t"), "o"), mo("="), mi("k", "", "k"), `<mo stretchy="false" data-term="given">|</mo>`, msub(mi("s", "", "s"), mi("t"), "s"), mo("="), mi("j", "", "j"), mo(")")),
      nums: (m) => [0, 1, 2].map((k) => `${sx(0)} gives ${RAT[k]}: ${res("mg", m.B[0][k], "f2")}`) },
    { phase: 1, title: "One rating, many states", seen: true, hidden: "true", fw: 3, okCol: true,
      body: (m) => m.kind === "flat" ? `Now every state gives each rating with chance 1/3. A rating then says nothing about the hidden state.`
        : m.kind === "clear" ? `With clear ratings, "ok" comes almost only from ${sx(1)}. One rating would then nearly reveal the state.`
        : `Week 4 was "ok". That rating is fairly likely from all three states, so one rating cannot tell us the state. This overlap is why the states stay hidden.`,
      math: () => M(msub(mi("B", "mg", "B"), row(mi("j", "", "j"), mo(","), mt("ok")), "Bjk"), mt(" for "), mi("j", "", "j"), mo("="), ms(0), mo(","), ms(1), mo(","), ms(2)),
      nums: (m) => [0, 1, 2].map((j) => `${sx(j)} gives ok: ${res("mg", m.B[j][1], "f2")}`) },
    { phase: 2, title: "The chance of one story", seen: true, hidden: "true", chain: true, story: true,
      body: () => `A ${T("story", "story")} is hidden states plus ratings. Its chance is a product: the start, then one move and one rating per week.`,
      math: () => M(mi("Pr", "", "Pr"), mo("("), mt("story"), mo(")"), mo("="), msub(mi("p", "mn", "p0"), mn("0"), "p0"), msub(mi("B", "mg", "Bt"), mn("1"), "Bt"), munder(mo("∏"), row(mi("t"), mo("≥"), mn("2")), "prod"), msub(mi("A", "", "At"), mi("t"), "At"), msub(mi("B", "mg", "Bt"), mi("t"), "Bt")),
      nums: (m) => [`week 1: ${f3(PSTAR[0])} × ${c("mg", fp(m.B[0][0]))} = ${res("mr", m.cum[0], "f3")}`,
        `weeks 2–3: × ${fp(P0[0][0])} × ${c("mg", fp(m.B[0][1]))} × ${fp(P0[0][0])} × ${c("mg", fp(m.B[0][0]))} = ${res("mr", m.cum[2], "f4")}`,
        `weeks 4–5: × ${fp(P0[0][1])} × ${c("mg", fp(m.B[1][1]))} × ${fp(P0[1][1])} × ${c("mg", fp(m.B[1][2]))} = ${res("mr", m.cum[4], "sg")}`],
      onReveal: (r) => { if (r === 2) { travelPath(LAB.V.arr[0]); travelPath(LAB.V.arr[1]); } if (r === 3) { travelPath(LAB.V.arr[2]); travelPath(LAB.V.arr[3]); } } },
    { phase: 2, title: "Three questions", seen: true, hidden: "?", litAll: true,
      body: () => `With only ratings in hand, an HMM answers three questions: which state now (${T("filter", "filtering")}), which whole path (${T("decode", "decoding")}), and what are A and B (${T("learn", "learning")}).` },
    { phase: 2, title: "An HMM, in one line", seen: true, hidden: "true", chain: true, litAll: true,
      body: () => `An HMM is a hidden chain (A) plus a rule for what each state shows (B). Part 7 tracks the hidden state week by week.` },
  ],
  build(svg, tappable) {
    const V = this.V = { node: [], box: [], arr: [], emit: [] };
    for (let t = 0; t < 4; t++) { const p = el("path", { class: "edge", d: `M${WX[t] + NR + 3} ${NY} L${WX[t + 1] - NR - 7} ${NY}`, "stroke-width": 2.5, "marker-end": "url(#ahs)" }); svg.append(p); V.arr.push(p); }
    const defs = el("defs", {}), mk = el("marker", { id: "ahs", viewBox: "0 0 10 10", refX: 7, refY: 5, markerWidth: 5, markerHeight: 5, orient: "auto" });
    mk.append(el("path", { d: "M1 1 L9 5 L1 9 Z", fill: "#cdbba8" })); defs.append(mk); svg.prepend(defs);
    for (let t = 0; t < 5; t++) {
      const down = el("path", { class: "edge", d: `M${WX[t]} ${NY + NR + 4} L${WX[t]} ${BY - 20}`, "stroke-width": 2, "stroke-dasharray": "4 5", "marker-end": "url(#ahs)" }); svg.append(down);
      const g = el("g", {}), w = el("g", { class: "node-g" });
      const halo = el("circle", { class: "halo", cx: WX[t], cy: NY, r: NR + 6 }), c = el("circle", { class: "node", cx: WX[t], cy: NY, r: NR });
      const tx = el("text", { class: "st", x: WX[t], y: NY + 6, "text-anchor": "middle" });
      w.append(halo, c, tx); g.append(w); svg.append(g); tappable(g, "n" + t, `The hidden state in week ${t + 1}`); V.node.push({ g: w, c, tx, down });
      const gb = el("g", {}), wb = el("g", {}), rb = el("rect", { class: "box", x: WX[t] - 28, y: BY - 16, width: 56, height: 32, rx: 9 });
      const tb = el("text", { x: WX[t], y: BY + 5, "text-anchor": "middle", class: "big" }, RAT[OBS[t]]);
      wb.append(rb, tb); gb.append(wb); svg.append(gb); tappable(gb, "r" + t, `The rating in week ${t + 1}`); V.box.push({ g: wb, rb, tb });
    }
    V.emit = [0, 1, 2].map((k) => label(svg, 0, 0, "tG"));
  },
  draw(cx) {
    const { m, st, r } = cx, V = this.V;
    const focusWeek = st.fw != null ? st.fw : null;
    for (let t = 0; t < 5; t++) {
      const n = V.node[t], b = V.box[t];
      const showHidden = !!st.hidden, dimmed = focusWeek != null && focusWeek !== t;
      const inStory = st.story && r >= [1, 2, 2, 3, 3][t];
      n.g.setAttribute("class", "node-g " + (!showHidden ? "off" : dimmed ? "dim" : (focusWeek === t || inStory) ? "focus" : "lit"));
      n.down.setAttribute("class", "edge" + (!showHidden ? " off" : dimmed ? " dim" : ""));
      if (st.hidden === "true") { n.c.style.fill = `var(--s${ST[HID[t]]})`; n.tx.textContent = ST[HID[t]]; n.tx.style.fill = "#241d19"; }
      else { n.c.style.fill = ""; n.tx.textContent = "?"; n.tx.style.fill = "var(--muted)"; }
      b.g.setAttribute("class", dimmed ? "dim" : (focusWeek === t || (cx.k === 0)) ? "focus" : inStory ? "focus" : "");
    }
    V.arr.forEach((a, t) => a.setAttribute("class", "edge" + (st.chain ? "" : " off") + (st.story && r >= [2, 2, 3, 3][t] ? "" : st.story ? " dim" : "")));
    const ex = focusWeek != null ? WX[focusWeek] : 0;
    V.emit.forEach((L, k) => {
      let show = false, text = "";
      if (st.emit && r > k) { show = true; text = `${RAT[k]} ${f2(m.B[0][k])}`; }
      if (st.okCol && r > k) { show = true; text = `${ST[k]}: ${f2(m.B[k][1])}`; }
      const left = ex > 300; L.t.setAttribute("x", left ? ex - 16 : ex + 16); L.t.setAttribute("text-anchor", left ? "end" : "start");
      L.t.setAttribute("y", 116 + k * 20);
      L.set(text, show, "tG");
    });
  },
  part(id, cx) {
    const m = cx.m, t = +id[1], v = (s) => `<span class="v">${s}</span>`;
    if (id[0] === "r") return [`Week ${t + 1}: "${RAT[OBS[t]]}"`, `The rating the person gave. It is observed and recorded.`];
    if (cx.st.hidden !== "true") return [`Hidden state, week ${t + 1}`, `Unknown. In this lesson the true story is shown at step 3; in real data it is never seen.`];
    const s = HID[t];
    return [`Week ${t + 1}: ${SNAME[s]} (hidden)`, `From ${SNAME[s]}, the chance of the rating "${RAT[OBS[t]]}" is ${v(f2(m.B[s][OBS[t]]))}.`];
  },
};
