{
const S = ["D", "E", "M"], CL = ["bd", "be", "bm"], RAT = ["low", "ok", "high"], RS = ["lo", "ok", "hi"];
const $ = id => document.getElementById(id);
const P0 = [[0.80, 0.18, 0.02], [0.06, 0.90, 0.04], [0.15, 0.25, 0.60]];
const B = [[0.70, 0.25, 0.05], [0.15, 0.70, 0.15], [0.05, 0.30, 0.65]];
const vecMat = (v, M) => [0, 1, 2].map(j => v[0] * M[0][j] + v[1] * M[1][j] + v[2] * M[2][j]);
const stationary = M => { let v = [1 / 3, 1 / 3, 1 / 3]; for (let k = 0; k < 4000; k++) v = vecMat(v, M); const s = v[0] + v[1] + v[2]; return v.map(x => x / s); };
const pct = x => Math.round(100 * x) + "%";
const hbar = (el, v) => { el.innerHTML = v.map((x, k) => `<span class="${CL[k]}" style="width:${(100 * x).toFixed(2)}%">${x >= 0.09 ? S[k] + " " + pct(x) : ""}</span>`).join(""); };
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const draw = (p, u) => (u < p[0] ? 0 : u < p[0] + p[1] ? 1 : 2);

/* ---- 4.1 Markov chain ---- */
let start = 1, wk = 0, pdd = 0.80;
const chainP = () => { const P = P0.map(r => r.slice()); const rest = 1 - pdd; P[0] = [pdd, rest * 0.9, rest * 0.1]; return P; };
function chainDraw() {
  const P = chainP();
  let v = [0, 0, 0]; v[start] = 1;
  for (let t = 0; t < wk; t++) v = vecMat(v, P);
  $("c-wk").textContent = wk; hbar($("c-bar"), v);
  const st = stationary(P); hbar($("c-st"), st);
  $("c-pdd").textContent = pdd.toFixed(2);
  $("c-txt").innerHTML = `A depressed stay lasts <b>${(1 / (1 - pdd)).toFixed(1)} weeks</b> on average, and <b>${pct(st[0])}</b> of all weeks are depressed in the long run.`;
  const r = rng(7); let s = 1, cells = "";
  for (let t = 0; t < 52; t++) { cells += `<i class="${CL[s]}" title="week ${t + 1}: ${S[s]}"></i>`; s = draw(P[s], r()); }
  $("c-strip").innerHTML = cells;
}
document.querySelectorAll("[data-start]").forEach(b => b.addEventListener("click", () => {
  start = +b.dataset.start; wk = 0;
  document.querySelectorAll("[data-start]").forEach(x => x.classList.toggle("on", x === b)); chainDraw();
}));
$("c-next").addEventListener("click", () => { wk++; chainDraw(); });
$("c-ten").addEventListener("click", () => { wk += 10; chainDraw(); });
$("c-reset").addEventListener("click", () => { wk = 0; chainDraw(); });
$("c-sl").addEventListener("input", e => { pdd = +e.target.value; chainDraw(); });
chainDraw();

/* ---- 4.2 HMM ---- */
const pStar = stationary(P0);
let obs = [];
function filter(o) {
  const out = []; let a = null;
  o.forEach((r, t) => {
    const prior = t === 0 ? pStar : vecMat(a, P0);
    const raw = prior.map((x, j) => x * B[j][r]); const s = raw[0] + raw[1] + raw[2];
    a = raw.map(x => x / s); out.push(a);
  });
  return out;
}
function viterbi(o) {
  if (!o.length) return [];
  let ld = pStar.map((x, j) => Math.log(x) + Math.log(B[j][o[0]])); const back = [];
  for (let t = 1; t < o.length; t++) {
    const bp = [], nd = [];
    for (let j = 0; j < 3; j++) {
      let best = -Infinity, bi = 0;
      for (let i = 0; i < 3; i++) { const v = ld[i] + Math.log(P0[i][j]); if (v > best) { best = v; bi = i; } }
      nd.push(best + Math.log(B[j][o[t]])); bp.push(bi);
    }
    back.push(bp); ld = nd;
  }
  let s = ld.indexOf(Math.max(...ld)); const path = [s];
  for (let t = back.length - 1; t >= 0; t--) { s = back[t][s]; path.push(s); }
  return path.reverse();
}
function hmmDraw() {
  const F = filter(obs), V = viterbi(obs); let h = "";
  for (let t = 0; t < 16; t++) {
    if (t < obs.length) {
      const f = F[t];
      h += `<div class="col"><span class="rt">${RS[obs[t]]}</span><div class="stack">${f.map((x, k) => `<span class="${CL[k]}" style="height:${(100 * x).toFixed(1)}%"></span>`).join("")}</div><span class="vit ${CL[V[t]]}">${S[V[t]]}</span></div>`;
    } else h += `<div class="col empty"><span class="rt">&nbsp;</span><div class="stack"></div><span class="vit"></span></div>`;
  }
  $("h-tl").innerHTML = h;
  if (!obs.length) { $("h-txt").textContent = "No ratings yet. Add one, or load the twelve weeks from Figure 5."; return; }
  const n = obs.length, f = F[n - 1];
  $("h-txt").innerHTML = `Week ${n}, rating “${RAT[obs[n - 1]]}”. Filter: ${S.map((x, k) => `<b class="c-${x.toLowerCase()}">${x} ${pct(f[k])}</b>`).join(", ")}. Viterbi labels this week <b class="c-${S[V[n - 1]].toLowerCase()}">${S[V[n - 1]]}</b>.`;
  document.querySelectorAll("[data-r]").forEach(b => b.disabled = n >= 16);
}
document.querySelectorAll("[data-r]").forEach(b => b.addEventListener("click", () => { if (obs.length < 16) { obs.push(+b.dataset.r); hmmDraw(); } }));
$("h-undo").addEventListener("click", () => { obs.pop(); hmmDraw(); });
$("h-clear").addEventListener("click", () => { obs = []; hmmDraw(); });
$("h-ex").addEventListener("click", () => { obs = [1, 0, 0, 1, 0, 0, 0, 1, 1, 2, 2, 1]; hmmDraw(); });
obs = [1, 0, 0, 1, 0, 0, 0, 1, 1, 2, 2, 1]; hmmDraw();

/* ---- 4.3 MDP ---- */
const T = [
  [[0.85, 0.14, 0.01], [0.07, 0.90, 0.03], [0.10, 0.65, 0.25]],
  [[0.65, 0.33, 0.02], [0.05, 0.92, 0.03], [0.35, 0.10, 0.55]]];
let g = 0.5, cost = -1.5;
function valueIteration() {
  const R = [[-1, cost], [1, 1], [0.5, 1.6]]; let V = [0, 0, 0], Q;
  for (let it = 0; it < 20000; it++) {
    Q = [0, 1, 2].map(s => [0, 1].map(a => R[s][a] + g * (T[a][s][0] * V[0] + T[a][s][1] * V[1] + T[a][s][2] * V[2])));
    const Vn = Q.map(q => Math.max(q[0], q[1]));
    const diff = Math.max(...Vn.map((x, i) => Math.abs(x - V[i]))); V = Vn;
    if (diff < 1e-10) break;
  }
  return { V, Q, R };
}
function mdpDraw() {
  const { Q, R } = valueIteration();
  const pol = Q.map(q => (q[1] > q[0] ? 1 : 0));
  const Ppi = pol.map((a, s) => T[a][s]);
  const st = stationary(Ppi);
  $("m-gv").textContent = g.toFixed(2); $("m-cv").textContent = cost.toFixed(1).replace("-", "−");
  $("m-pol").innerHTML = [0, 1, 2].map(s => `<span class="dot ${CL[s]}">${S[s]}</span><span class="badge ${pol[s] ? "act" : "rst"}">${pol[s] ? "activate" : "rest"}</span><span class="qv">Q rest ${Q[s][0].toFixed(2)} · Q activate ${Q[s][1].toFixed(2)}</span>`).join("");
  hbar($("m-st"), st);
  const avg = st.reduce((acc, p, s) => acc + p * R[s][pol[s]], 0);
  $("m-txt").innerHTML = `Average reward per week in the long run: <b>${avg.toFixed(2)}</b>. Depressed weeks: <b>${pct(st[0])}</b>.`;
}
$("m-g").addEventListener("input", e => { g = +e.target.value; mdpDraw(); });
$("m-c").addEventListener("input", e => { cost = +e.target.value; mdpDraw(); });
mdpDraw();

/* ---- copy buttons ---- */
document.querySelectorAll(".copy").forEach(b => b.addEventListener("click", async () => {
  const code = b.closest(".codeb").querySelector("pre code").textContent;
  try { await navigator.clipboard.writeText(code); b.textContent = "Copied"; }
  catch (e) { b.textContent = "Select the code to copy"; }
  setTimeout(() => { b.textContent = "Copy"; }, 1800);
}));
}
