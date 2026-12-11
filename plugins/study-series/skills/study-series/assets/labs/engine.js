// ---------- the walkthrough engine (shared by every lab; LAB is the part's own spec, KIT_GLOSS optional from kit.js) ----------
const S = { k: 0, done: {}, preset: "base", m: null };
const STEPS = LAB.steps, LAST = STEPS.length - 1, GLOSS = Object.assign({}, typeof KIT_GLOSS !== "undefined" ? KIT_GLOSS : {}, LAB.gloss);
const lines = (k) => STEPS[k].nums ? STEPS[k].nums(S.m, S).length : 0;
const shown = (k) => k < S.k ? lines(k) : k > S.k ? 0 : Math.min(lines(k), S.done[k] || 0);
const seen = (k, need = 1) => S.k > k || (S.k === k && shown(k) >= need);   // has the reader seen line `need` of step k?
const ctx = (popLine) => ({ m: S.m, S, k: S.k, st: STEPS[S.k], r: shown(S.k), shown, seen, popLine });
function compute() { S.m = LAB.compute(S); }

// ---------- pop-ups ----------
const pop = $("#pop");
let asked = null;
function openPop([title, text], anchor, part) {
  closePop();
  pop.innerHTML = `<strong>${title}</strong>${text}`;
  pop.hidden = false; pop.classList.remove("show");
  if (part) { asked = part; part.classList.add("asked"); }
  const pw = pop.offsetWidth, phh = pop.offsetHeight, vw = innerWidth, cx = anchor.left + anchor.width / 2;
  const left = Math.max(10, Math.min(vw - pw - 10, cx - pw / 2));
  const view = $("#view").getBoundingClientRect();
  const above = !part && anchor.top - phh - 10 >= 8;
  const top = part ? Math.min(innerHeight - phh - 8, view.bottom - 12) : above ? anchor.top - phh - 10 : Math.min(innerHeight - phh - 8, anchor.bottom + 10);
  pop.style.left = left + "px"; pop.style.top = Math.max(8, top) + "px";
  pop.style.transformOrigin = `${Math.max(0, Math.min(pw, cx - left))}px ${above ? "100%" : "0%"}`;
  void pop.offsetWidth; pop.classList.add("show");
}
function closePop() { pop.hidden = true; if (asked) { asked.classList.remove("asked"); asked = null; } }
function tappable(g, id, aria) {
  g.dataset.part = id; g.classList.add("part");
  g.setAttribute("role", "button"); g.setAttribute("tabindex", "0"); g.setAttribute("aria-label", aria);
  const where = (e) => { const n = g.querySelector(".node, .box"); if (n) return n.getBoundingClientRect();
    const b = g.getBoundingClientRect(), x = e && e.clientX ? e.clientX : b.left + b.width / 2, y = e && e.clientY ? e.clientY : b.top + b.height / 2;
    return { left: x - 12, right: x + 12, top: y - 12, bottom: y + 12, width: 24, height: 24 }; };
  const ask = (e) => openPop(LAB.part(id, ctx()), where(e), g);
  g.addEventListener("click", (e) => { e.stopPropagation(); ask(e); });
  g.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); e.stopPropagation(); ask(null); } });
}
document.addEventListener("click", (e) => {
  const term = e.target.closest ? e.target.closest("[data-term]") : null;
  if (term && GLOSS[term.dataset.term]) return openPop(GLOSS[term.dataset.term], term.getBoundingClientRect());
  const math = e.target.closest ? e.target.closest("math") : null;
  if (math) {
    let best = null, bd = 28;
    for (const t of math.querySelectorAll("[data-term]")) { const b = t.getBoundingClientRect();
      const d = Math.hypot(Math.max(b.left - e.clientX, 0, e.clientX - b.right), Math.max(b.top - e.clientY, 0, e.clientY - b.bottom));
      if (d < bd && GLOSS[t.dataset.term]) { bd = d; best = t; } }
    if (best) return openPop(GLOSS[best.dataset.term], best.getBoundingClientRect());
  }
  closePop();
});
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closePop(); });

// ---------- the card ----------
function renderCard(animate, popLine) {
  const m = S.m, k = S.k, st = STEPS[k], card = $("#status"), r = shown(k);
  let html = `<h2>${st.title}</h2><p>${st.body(m, ctx())}</p>`;
  if (st.math) {
    const all = st.nums ? st.nums(m, S) : [];
    html += `<div class="formula">${st.math(m, S)}<div class="nums">` +
      all.slice(0, r).map((t, i) => `<span class="line${popLine && i === r - 1 ? " pop" : ""}">${t}</span>`).join("") +
      (r < all.length ? `<button id="reveal">${r === 0 ? "Tap to work it out" : "Tap for the next line"}</button>` : "") + `</div></div>`;
  }
  if (st.hint) html += `<p class="hint">${typeof st.hint === "function" ? st.hint(m, ctx()) : st.hint}</p>`;
  card.innerHTML = html;
  if (popLine) card.querySelectorAll(".line.pop b[data-v]").forEach((b) => countUp(b, +b.dataset.v, FMT[b.dataset.f]));
  const rb = card.querySelector("#reveal"); if (rb) rb.addEventListener("click", reveal);
  if (k === LAST) {
    const names = Object.keys(LAB.cases).filter((n) => n !== "base");
    if (names.length) {
      const rowEl = document.createElement("div"); rowEl.className = "cases";
      const lead = document.createElement("span"); lead.className = "hint"; lead.textContent = "What if…"; rowEl.append(lead);
      for (const name of names) {
        const b = document.createElement("button"); b.dataset.preset = name; b.textContent = LAB.cases[name].label;
        b.setAttribute("aria-pressed", String(S.preset === name));
        b.addEventListener("click", (e) => { e.stopPropagation(); loadCase(name); }); rowEl.append(b);
      }
      card.append(rowEl);
    }
    const src = document.createElement("p"); src.className = "src"; src.textContent = LAB.source; card.append(src);
    if (LAB.next) { const a = document.createElement("a"); a.className = "nextp"; a.href = LAB.next.url; a.textContent = LAB.next.label || `Next part: ${LAB.next.title} →`; card.append(a); }
  }
  if (animate) { card.classList.remove("in"); void card.offsetWidth; card.classList.add("in"); } else card.classList.remove("in");
  $("#count").textContent = `Step ${k + 1} of ${STEPS.length}`;
  [...$("#phases").children].forEach((d, i) => {
    const idx = STEPS.map((s, n) => s.phase === i ? n : -1).filter((n) => n >= 0), done = idx.filter((n) => n <= k).length;
    d.className = st.phase === i ? "now" : ""; d.querySelector("i").style.width = (done / idx.length * 100) + "%";
  });
  $("#prev").disabled = k === 0;
  $("#next").innerHTML = k === LAST ? "Start again" : `Next<small>${STEPS[k + 1].title}</small>`;
}
const render = (animate, popLine) => { LAB.draw(ctx(popLine)); renderCard(animate, popLine); };

function reveal() {
  const k = S.k, r = shown(k);
  if (r >= lines(k)) return;
  S.done[k] = r + 1;
  closePop(); render(false, true);
  if (STEPS[k].onReveal) STEPS[k].onReveal(r + 1, ctx(true));
}

// ---------- moving through the steps ----------
const go = (k) => { closePop(); const from = S.k; S.k = Math.max(0, Math.min(LAST, k)); render(true); if (S.k !== from && STEPS[S.k].onEnter) STEPS[S.k].onEnter(ctx()); };
const forwardStep = () => { if (S.k === LAST) loadCase("base"); else go(S.k + 1); };
$("#next").addEventListener("click", (e) => { e.stopPropagation(); forwardStep(); });
$("#prev").addEventListener("click", (e) => { e.stopPropagation(); go(S.k - 1); });
document.addEventListener("keydown", (e) => {
  if (e.target.matches("button, .part, a")) return;
  if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); if (S.k < LAST) go(S.k + 1); }
  else if (e.key === "ArrowLeft") { e.preventDefault(); go(S.k - 1); }
});
let swx = null, swy = 0;
$("#status").addEventListener("pointerdown", (e) => { swx = e.target.closest("button, a") ? null : e.clientX; swy = e.clientY; });
$("#status").addEventListener("pointerup", (e) => {
  if (swx == null) return; const dx = e.clientX - swx, dy = e.clientY - swy; swx = null;
  if (Math.abs(dx) > 48 && Math.abs(dx) > 2 * Math.abs(dy)) { if (dx < 0) { if (S.k < LAST) go(S.k + 1); } else go(S.k - 1); }
});

// ---------- "what if" cases ----------
function loadCase(name) {
  const cs = LAB.cases[name];
  LAB.init(S); cs.set(S);
  S.preset = name; S.done = {};
  compute(); closePop(); S.k = cs.at; render(true);
}

// ---------- start ----------
(function start() {
  const ph = $("#phases"), widths = LAB.phases.map((_, i) => STEPS.filter((s) => s.phase === i).length);
  ph.style.gridTemplateColumns = widths.map((n) => n + "fr").join(" ");
  LAB.phases.forEach((name) => { const d = document.createElement("div"); d.textContent = name; d.append(document.createElement("i")); ph.append(d); });
  LAB.init(S); LAB.cases.base.set(S); compute();
  LAB.build($("#view"), tappable);
  render(false);
  window.__lab = { mode: LAB.mode, steps: STEPS.length, at: () => S.k, checks: () => LAB.checks(S.m, S), gloss: Object.keys(GLOSS) };
})();
