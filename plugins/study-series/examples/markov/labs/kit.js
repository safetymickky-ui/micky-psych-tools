// ---------- Markov series kit: names, toy model, shared views (inlined after helpers.js) ----------
const ST = ["D", "E", "M"], SNAME = ["depressed", "euthymic", "elevated"], SCL = ["sD", "sE", "sM"], FCL = ["fD", "fE", "fM"], TCL = ["tD", "tE", "tM"];
const RAT = ["low", "ok", "high"];

// the toy model, the same numbers as the long study page
const P0 = [[0.80, 0.18, 0.02], [0.06, 0.90, 0.04], [0.15, 0.25, 0.60]];
const B0 = [[0.70, 0.25, 0.05], [0.15, 0.70, 0.15], [0.05, 0.30, 0.65]];
const TR0 = [  // TR0[a][s] = next-week distribution; a = 0 rest, 1 activate
  [[0.85, 0.14, 0.01], [0.07, 0.90, 0.03], [0.10, 0.65, 0.25]],
  [[0.65, 0.33, 0.02], [0.05, 0.92, 0.03], [0.35, 0.10, 0.55]]];
const R0 = [[-1.0, -1.5], [1.0, 1.0], [0.5, 1.6]];
const ACT = ["rest", "activate"];

const sx = (k) => c(SCL[k], ST[k]);   // a coloured state letter in text
const ms = (k, term = "state") => mi(ST[k], SCL[k], term);              // a coloured state letter in maths
const KIT_GLOSS = { state: ["D, E, M", "The three mood states of the toy model: depressed (D), euthymic (E) and elevated (M)."] };

// ---------- the state diagram used by several labs ----------
// nodes D, E, M; arrow a->b for every pair, and a loop on each state. Thicker arrow = more likely.
const SPOS = [[104, 188], [200, 86], [296, 188]];
function stateDiagram(svg, tappable, opts = {}) {
  const R = opts.r || 25, V = { node: [], arrow: {} };
  const defs = el("defs", {});
  for (const [id, col] of [["ahfocus", "#f0c36b"], ["ahlit", "#cdbba8"], ["ahdim", "#4d4139"]]) {
    const mk = el("marker", { id, viewBox: "0 0 10 10", refX: 7, refY: 5, markerWidth: 4.2, markerHeight: 4.2, orient: "auto-start-reverse" });
    mk.append(el("path", { d: "M1 1 L9 5 L1 9 Z", fill: col })); defs.append(mk);
  }
  for (let k = 0; k < 3; k++) { const cp = el("clipPath", { id: "clip" + k }); cp.append(el("circle", { cx: SPOS[k][0], cy: SPOS[k][1], r: R - 2 })); defs.append(cp); }
  svg.append(defs);
  const LOOPANG = [205, -90, -25];
  const geo = (a, b) => {
    if (a === b) {
      const [x, y] = SPOS[a], ang = LOOPANG[a] * Math.PI / 180, s = ang - 0.5, e = ang + 0.5, far = 66;
      const p0 = [x + R * Math.cos(s), y + R * Math.sin(s)], p3 = [x + (R + 4) * Math.cos(e), y + (R + 4) * Math.sin(e)];
      const c1 = [x + far * Math.cos(s - 0.3), y + far * Math.sin(s - 0.3)], c2 = [x + far * Math.cos(e + 0.3), y + far * Math.sin(e + 0.3)];
      const lab = [x + 66 * Math.cos(ang), y + 66 * Math.sin(ang) + 5];
      return { d: `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)} C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p3[0].toFixed(1)} ${p3[1].toFixed(1)}`, lab };
    }
    const [x1, y1] = SPOS[a], [x2, y2] = SPOS[b], dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L, bend = 20;
    const cx = (x1 + x2) / 2 + nx * bend, cy = (y1 + y2) / 2 + ny * bend;
    const to = (px, py, d) => { const vx = cx - px, vy = cy - py, l = Math.hypot(vx, vy); return [px + vx / l * d, py + vy / l * d]; };
    const s = to(x1, y1, R + 3), e = to(x2, y2, R + 6);
    const lab = [0.25 * x1 + 0.5 * cx + 0.25 * x2 + nx * 15, 0.25 * y1 + 0.5 * cy + 0.25 * y2 + ny * 15 + 5];
    return { d: `M${s[0].toFixed(1)} ${s[1].toFixed(1)} Q${cx.toFixed(1)} ${cy.toFixed(1)} ${e[0].toFixed(1)} ${e[1].toFixed(1)}`, lab };
  };
  for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
    const { d, lab } = geo(a, b), g = el("g", {}), wrap = el("g", {});
    const glow = el("path", { class: "glow", d }), edge = el("path", { class: "edge", d, "marker-end": "url(#ahdim)" }), flow = el("path", { class: "flow", d });
    wrap.append(glow, edge, flow); g.append(el("path", { class: "hit", d }), wrap); svg.append(g);
    tappable(g, `a${a}${b}`, a === b ? `The chance of staying ${SNAME[a]}` : `The chance of moving from ${SNAME[a]} to ${SNAME[b]}`);
    V.arrow[`${a}${b}`] = { g: wrap, edge, flow, lab };
  }
  for (const key in V.arrow) { const a = V.arrow[key]; a.label = label(svg, a.lab[0], a.lab[1]); }
  for (let k = 0; k < 3; k++) {
    const [x, y] = SPOS[k], g = el("g", {}), wrap = el("g", { class: "node-g" });
    const halo = el("circle", { class: "halo", cx: x, cy: y, r: R + 7 });
    const node = el("circle", { class: "node", cx: x, cy: y, r: R });
    const level = el("rect", { class: "level " + FCL[k], x: x - R, y: y - R, width: 2 * R, height: 2 * R, "clip-path": `url(#clip${k})` });
    const name = el("text", { class: "st", x, y: y + 6, "text-anchor": "middle" }, ST[k]);
    wrap.append(halo, node, level, name); g.append(wrap); svg.append(g);
    tappable(g, "n" + k, `The ${SNAME[k]} state`);
    V.node.push({ g: wrap, node, level, name });
  }
  // restyle: state(id) -> "focus" | "lit" | "dim"; width(a,b) -> stroke width; fill(k) -> 0..1
  V.style = ({ state, width, fill, labels = {}, flow = [] }) => {
    for (const key in V.arrow) {
      const a = V.arrow[key];
      const stt = state("a" + key); a.g.setAttribute("class", stt); a.edge.setAttribute("marker-end", `url(#ah${stt})`);
      a.edge.style.strokeWidth = width(+key[0], +key[1]).toFixed(2);
      a.flow.setAttribute("class", "flow" + (flow.includes(key) ? " on" : ""));
      const L = labels[key]; a.label.set(L ? L[0] : "", !!L, L ? (L[1] || "") : "");
    }
    for (let k = 0; k < 3; k++) {
      const n = V.node[k]; n.g.setAttribute("class", "node-g " + state("n" + k));
      const f = Math.max(0, Math.min(1, fill(k)));
      n.level.style.transform = `scaleY(${f.toFixed(3)})`;
      n.name.style.fill = f > 0.55 ? "#241d19" : "var(--ink)";
    }
  };
  return V;
}

// ---------- MDP helpers (parts 10-13) ----------
function valueIter(R, TR, g, maxRounds = 5000, tol = 1e-12) {
  let V = [0, 0, 0], Q = null, n = 0; const hist = [V.slice()];
  for (; n < maxRounds; n++) {
    Q = [0, 1, 2].map((s) => [0, 1].map((a) => R[s][a] + g * TR[a][s].reduce((acc, p, s2) => acc + p * V[s2], 0)));
    const Vn = Q.map((q) => Math.max(q[0], q[1])), d = Math.max(...Vn.map((x, i) => Math.abs(x - V[i])));
    V = Vn; hist.push(V.slice()); if (d < tol) break;
  }
  return { V, Q, pol: Q.map((q) => (q[1] > q[0] + 1e-12 ? 1 : 0)), hist, rounds: n + 1 };
}
const policyChain = (TR, pol) => pol.map((a, s) => TR[a][s].slice());
