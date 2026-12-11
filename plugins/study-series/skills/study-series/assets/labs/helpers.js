// ---------- shared helpers for every lab (inlined into each page by build_labs.py) ----------
// Generic: numbers, MathML, small maths, seeded randomness, SVG helpers. Series-specific
// names, model numbers and views go in the series kit.js, inlined right after this file.
const $ = (s) => document.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
// ---------- numbers ----------
const neg = (s) => s.replace(/^-/, "−");
const fx = (v, d) => { if (!Number.isFinite(v)) return "–"; let s = v.toFixed(d); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return neg(s); };
const f1 = (v) => fx(v, 1), f2 = (v) => fx(v, 2), f3 = (v) => fx(v, 3), f4 = (v) => fx(v, 4);
const fp = (v) => { const s3 = fx(v, 3); return /\d\.\d\d0$/.test(s3) ? fx(v, 2) : s3; };   // 0.80 but 0.045
const pct = (v) => Number.isFinite(v) ? Math.round(100 * v) + "%" : "–";
const pct1 = (v) => Number.isFinite(v) ? (100 * v).toFixed(1) + "%" : "–";
const sg = (v) => Number.isFinite(v) ? (v >= 0.001 ? fx(v, 4) : v.toPrecision(2)) : "–";
const int = (v) => Number.isFinite(v) ? String(Math.round(v)) : "–";
const FMT = { f1, f2, f3, f4, fp, pct, pct1, int, sg };
const par = (s) => s.startsWith("−") ? `(${s})` : s;
const c = (cls, s) => `<span class="${cls}">${s}</span>`;
const res = (cls, v, f = "f3") => `<b class="${cls}" data-v="${v}" data-f="${f}">${FMT[f](v)}</b>`;
const T = (key, text) => `<button class="term" data-term="${key}">${text}</button>`;

// ---------- MathML ----------
const att = (cls, term) => (cls ? ` class="${cls}"` : "") + (term ? ` data-term="${term}"` : "");
const M = (...p) => `<math display="block" displaystyle="true">${p.join("")}</math>`;
const M2 = (a, b) => M(...a) + M(...b);   // a formula too wide for a phone, on two lines
const ML = (...ls) => ls.map((l) => M(...l)).join("");
const mi = (ch, cls = "", term = "") => `<mi${att(cls, term)}>${ch}</mi>`;
const mn = (n, cls = "", term = "") => `<mn${att(cls, term)}>${n}</mn>`;
const mo = (ch) => "()|[]".includes(ch) ? `<mo stretchy="false">${ch}</mo>` : `<mo>${ch}</mo>`;
const mt = (t, cls = "", term = "") => `<mtext${att(cls, term)}>${t.replace(/^ | $/g, "\u00a0")}</mtext>`;
const row = (...p) => `<mrow>${p.join("")}</mrow>`;
const msub = (b, s, term = "") => `<msub${att("", term)}>${b}${row(s)}</msub>`;
const msup = (b, s, term = "") => `<msup${att("", term)}>${b}${row(s)}</msup>`;
const msubsup = (b, s, p, term = "") => `<msubsup${att("", term)}>${b}${row(s)}${row(p)}</msubsup>`;
const frac = (a, b, term = "") => `<mfrac${att("", term)}>${row(a)}${row(b)}</mfrac>`;
const sp = `<mspace width="0.5em"></mspace>`;
const munder = (b, u, term = "") => `<munder${att("", term)}>${b}${row(u)}</munder>`;
const hat = (b, term = "") => `<mover accent="true"${att("", term)}>${b}<mo>^</mo></mover>`;

// ---------- small maths ----------
const vecMat = (v, A) => A[0].map((_, j) => v.reduce((s, vi, i) => s + vi * A[i][j], 0));
const sum = (a) => a.reduce((s, x) => s + x, 0);
const norm = (a) => { const s = sum(a); return a.map((x) => x / s); };
const argmax = (a) => a.indexOf(Math.max(...a));
function stationary(A) {           // solve p = pA with sum(p) = 1 (Gaussian elimination)
  const n = A.length, Mx = [];
  for (let j = 0; j < n; j++) { const r = []; for (let i = 0; i < n; i++) r.push(A[i][j] - (i === j ? 1 : 0)); r.push(0); Mx.push(r); }
  Mx[n - 1] = Array(n).fill(1).concat([1]);
  for (let col = 0; col < n; col++) {
    let piv = col; for (let r = col + 1; r < n; r++) if (Math.abs(Mx[r][col]) > Math.abs(Mx[piv][col])) piv = r;
    [Mx[col], Mx[piv]] = [Mx[piv], Mx[col]];
    if (Math.abs(Mx[col][col]) < 1e-12) return null;
    for (let r = 0; r < n; r++) if (r !== col) { const f = Mx[r][col] / Mx[col][col]; for (let k = col; k <= n; k++) Mx[r][k] -= f * Mx[col][k]; }
  }
  return Mx.map((r, i) => r[n] / r[i]);
}
function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const draw = (p, u) => { let acc = 0; for (let i = 0; i < p.length; i++) { acc += p[i]; if (u < acc) return i; } return p.length - 1; };
const rowsSumTo1 = (A) => A.every((r) => Math.abs(sum(r) - 1) < 1e-9 && r.every((x) => x >= -1e-12 && x <= 1 + 1e-12));

// ---------- SVG ----------
const el = (tag, attrs, text) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (text != null) e.textContent = text; return e; };
function countUp(node, to, fmt, lead = "", tail = "") {
  const done = () => { node.textContent = lead + fmt(to) + tail; };
  if (REDUCED || !Number.isFinite(to)) return done();
  const t0 = performance.now(), token = node.__c = {};
  const tick = (t) => { if (node.__c !== token) return; const u = Math.min(1, (t - t0) / 600), e = 1 - Math.pow(1 - u, 3);
    if (u < 1) { node.textContent = lead + fmt(to * e) + tail; requestAnimationFrame(tick); } else done(); };
  requestAnimationFrame(tick);
}
function bump(g) { if (REDUCED || !g) return; g.classList.remove("bump"); void g.getBBox(); g.classList.add("bump"); }
function travelPath(pathEl, cls = "runner") {          // a dot that runs along a path once
  if (REDUCED || !pathEl) return;
  const L = pathEl.getTotalLength(), dot = el("circle", { class: cls, r: 6, cx: 0, cy: 0 });
  pathEl.ownerSVGElement.append(dot);
  const t0 = performance.now();
  const tick = (t) => { const u = Math.min(1, (t - t0) / 750), e = u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, p = pathEl.getPointAtLength(e * L);
    dot.setAttribute("cx", p.x); dot.setAttribute("cy", p.y); if (u < 1) requestAnimationFrame(tick); else dot.remove(); };
  requestAnimationFrame(tick);
}
// a text label with a background plate, positioned by its centre
function label(svg, x, y, cls = "") {
  const bg = el("rect", { class: "lblbg", rx: 7 }), t = el("text", { x, y, "text-anchor": "middle", class: cls });
  svg.append(bg, t);
  const set = (text, show, klass = cls) => {
    show = !!show;
    t.setAttribute("class", klass + (show ? "" : " off")); bg.setAttribute("class", "lblbg" + (show ? "" : " off")); t.textContent = text;
    if (show && text) { const b = t.getBBox(); bg.setAttribute("x", b.x - 5); bg.setAttribute("y", b.y - 1); bg.setAttribute("width", b.width + 10); bg.setAttribute("height", b.height + 2); }
  };
  return { t, bg, set };
}

