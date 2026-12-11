"""Static SVG figures for the study page. Every number is computed from model.py."""
import math
import numpy as np
from model import S, RAT, P, B, T, R, WEEKS, PSTAR, forward, viterbi, vi, threshold, stationary

CLS = {0: "d", 1: "e", 2: "m"}
NAME = {0: "Depressed", 1: "Euthymic", 2: "Elevated"}


def svg(w, h, body, label):
    return (f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{label}" '
            f'xmlns="http://www.w3.org/2000/svg">{body}</svg>')


def defs():
    out = "<defs>"
    for k in "dem":
        out += (f'<marker id="ah-{k}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" '
                f'markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="f-{k}"/></marker>')
    out += ('<marker id="ah-i" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" '
            'orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" class="f-ink"/></marker>')
    return out + "</defs>"


def node(x, y, r, k, letter):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" class="nd f-{CLS[k]}"/>'
            f'<text x="{x}" y="{y+5}" class="nl" text-anchor="middle">{letter}</text>')


def pct(x):
    return f"{round(100*x)}%"


# ---------- Figure 0: the family ----------
def fig_family():
    b = defs()
    cols = [(60, "Markov chain"), (180, "Hidden Markov model"), (300, "Decision process")]
    for cx, t in cols:
        b += f'<text x="{cx}" y="18" class="lbl b" text-anchor="middle">{t}</text>'
    # chain: three nodes in a column-triangle
    def mini_chain(cx, cy):
        s = ""
        pts = {1: (cx, cy - 26), 0: (cx - 26, cy + 18), 2: (cx + 26, cy + 18)}
        for (a, c) in [(1, 0), (0, 1), (1, 2), (2, 1)]:
            x1, y1 = pts[a]; x2, y2 = pts[c]
            dx, dy = x2 - x1, y2 - y1; L = math.hypot(dx, dy)
            nx, ny = -dy / L * 5, dx / L * 5
            s += (f'<line x1="{x1+dx/L*13+nx:.1f}" y1="{y1+dy/L*13+ny:.1f}" x2="{x2-dx/L*15+nx:.1f}" '
                  f'y2="{y2-dy/L*15+ny:.1f}" class="s-{CLS[a]}" stroke-width="1.6" marker-end="url(#ah-{CLS[a]})"/>')
        for k, (x, y) in pts.items():
            s += f'<circle cx="{x}" cy="{y}" r="11" class="nd f-{CLS[k]}"/><text x="{x}" y="{y+4}" class="nl s" text-anchor="middle">{S[k]}</text>'
        return s
    b += mini_chain(60, 70)
    b += mini_chain(180, 70)
    # HMM: ratings below
    for k, (dx, rt) in enumerate([(-26, "low"), (0, "ok"), (26, "high")]):
        pass
    b += ('<rect x="146" y="122" width="68" height="22" rx="5" class="f-b o"/>'
          '<text x="180" y="137" class="lbl" text-anchor="middle">rating</text>'
          '<line x1="180" y1="100" x2="180" y2="119" class="s-b" stroke-width="1.6" stroke-dasharray="3 2" marker-end="url(#ah-i)"/>')
    b += '<text x="180" y="160" class="lbl m" text-anchor="middle">states hidden</text>'
    # MDP
    b += mini_chain(300, 70)
    b += ('<rect x="262" y="122" width="76" height="22" rx="5" class="f-ink o"/>'
          '<text x="300" y="137" class="lbl" text-anchor="middle">action → r</text>'
          '<line x1="300" y1="119" x2="300" y2="102" class="s-ink" stroke-width="1.6" marker-end="url(#ah-i)"/>')
    b += '<text x="300" y="160" class="lbl m" text-anchor="middle">choices, rewards</text>'
    b += '<text x="60" y="160" class="lbl m" text-anchor="middle">states seen</text>'
    b += '<line x1="120" y1="30" x2="120" y2="165" class="grid"/><line x1="240" y1="30" x2="240" y2="165" class="grid"/>'
    return svg(360, 172, b, "Three models: Markov chain, hidden Markov model, Markov decision process")


# ---------- Figure 1: state diagram ----------
POS = {1: (180, 100), 0: (100, 226), 2: (260, 226)}


def qpath(a, c, bend):
    (x1, y1), (x2, y2) = POS[a], POS[c]
    mx, my = (x1 + x2) / 2, (y1 + y2) / 2
    dx, dy = x2 - x1, y2 - y1; L = math.hypot(dx, dy)
    nx, ny = -dy / L, dx / L
    cx, cy = mx + nx * bend, my + ny * bend
    r = 30
    def toward(px, py, qx, qy, d):
        vx, vy = qx - px, qy - py; l = math.hypot(vx, vy)
        return px + vx / l * d, py + vy / l * d
    sx, sy = toward(x1, y1, cx, cy, r)
    ex, ey = toward(x2, y2, cx, cy, r + 3)
    lx, ly = 0.25 * x1 + 0.5 * cx + 0.25 * x2, 0.25 * y1 + 0.5 * cy + 0.25 * y2
    return f"M{sx:.1f},{sy:.1f} Q{cx:.1f},{cy:.1f} {ex:.1f},{ey:.1f}", (lx + nx * 12, ly + ny * 12)


def loop(k, ang):
    x, y = POS[k]; r = 28
    a1, a2 = math.radians(ang - 28), math.radians(ang + 28)
    sx, sy = x + r * math.cos(a1), y + r * math.sin(a1)
    ex, ey = x + (r + 3) * math.cos(a2), y + (r + 3) * math.sin(a2)
    far = 78
    c1x, c1y = x + far * math.cos(a1 - 0.25), y + far * math.sin(a1 - 0.25)
    c2x, c2y = x + far * math.cos(a2 + 0.25), y + far * math.sin(a2 + 0.25)
    lx, ly = x + 70 * math.cos(math.radians(ang)), y + 76 * math.sin(math.radians(ang))
    return f"M{sx:.1f},{sy:.1f} C{c1x:.1f},{c1y:.1f} {c2x:.1f},{c2y:.1f} {ex:.1f},{ey:.1f}", (lx, ly)


def fig_chain():
    b = defs()
    for a in range(3):
        for c in range(3):
            p = P[a, c]
            if a == c:
                ang = {1: -90, 0: 200, 2: -20}[a]
                d, (lx, ly) = loop(a, ang)
                w = 1 + 4.5 * p
            else:
                d, (lx, ly) = qpath(a, c, 22)
                w = 1 + 14 * p
            b += f'<path d="{d}" class="s-{CLS[a]}" fill="none" stroke-width="{w:.1f}" marker-end="url(#ah-{CLS[a]})"/>'
            b += f'<text x="{lx:.1f}" y="{ly+4:.1f}" class="num" text-anchor="middle">{p:.2f}</text>'
    for k, (x, y) in POS.items():
        b += node(x, y, 26, k, S[k])
    b += f'<text x="214" y="104" class="lbl m">euthymic</text>'
    b += f'<text x="100" y="272" class="lbl m" text-anchor="middle">depressed</text>'
    b += f'<text x="260" y="272" class="lbl m" text-anchor="middle">elevated</text>'
    return svg(360, 282, b, "State diagram of the toy mood chain with transition probabilities")


# ---------- Figure 2: convergence ----------
def stackbar(x, y, w, h, p, labels=True):
    s = ""; cx = x
    for k in range(3):
        ww = w * p[k]
        if ww > 0.01:
            s += f'<rect x="{cx:.1f}" y="{y}" width="{ww:.1f}" height="{h}" class="f-{CLS[k]}"/>'
            if labels and ww > 30:
                s += f'<text x="{cx+ww/2:.1f}" y="{y+h/2+4}" class="in" text-anchor="middle">{pct(p[k])}</text>'
        cx += ww
    return s


def fig_converge():
    b = ""; weeks = [0, 1, 2, 5, 10, 20]
    y = 0
    for start, title in [(1, "Start euthymic"), (0, "Start depressed")]:
        p0 = np.zeros(3); p0[start] = 1
        b += f'<text x="0" y="{y+14}" class="lbl b">{title}</text>'
        y += 22
        for t in weeks:
            pt = p0 @ np.linalg.matrix_power(P, t)
            b += f'<text x="44" y="{y+14}" class="lbl m" text-anchor="end">wk {t}</text>'
            b += stackbar(52, y, 300, 19, pt)
            y += 23
        y += 10
    return svg(360, y, b, "Distribution over states for weeks 0 to 20 from two starting states")


# ---------- Figure 3: geometric stay ----------
def fig_stay():
    b = ""; p = P[0, 0]; ks = np.arange(1, 16)
    probs = p ** (ks - 1) * (1 - p)
    x0, y0, W, H = 36, 18, 312, 120
    bw = W / 15
    b += f'<line x1="{x0}" y1="{y0+H}" x2="{x0+W}" y2="{y0+H}" class="axis"/>'
    for v in [0.1, 0.2]:
        yy = y0 + H - v / 0.22 * H
        b += f'<line x1="{x0}" y1="{yy:.1f}" x2="{x0+W}" y2="{yy:.1f}" class="grid"/><text x="{x0-6}" y="{yy+4:.1f}" class="lbl m" text-anchor="end">{int(v*100)}%</text>'
    for i, (k, q) in enumerate(zip(ks, probs)):
        h = q / 0.22 * H
        b += f'<rect x="{x0+i*bw+2:.1f}" y="{y0+H-h:.1f}" width="{bw-4:.1f}" height="{h:.1f}" rx="2" class="f-d"/>'
        if k in (1, 5, 10, 15):
            b += f'<text x="{x0+i*bw+bw/2:.1f}" y="{y0+H+15}" class="lbl m" text-anchor="middle">{k}</text>'
    mx = x0 + 4.5 * bw
    b += f'<line x1="{mx:.1f}" y1="{y0-4}" x2="{mx:.1f}" y2="{y0+H}" class="s-p" stroke-width="1.6" stroke-dasharray="4 3"/>'
    b += f'<text x="{mx+6:.1f}" y="{y0+6}" class="lbl p">mean = 5 weeks</text>'
    b += f'<text x="{x0+W/2}" y="{y0+H+32}" class="lbl m" text-anchor="middle">length of a depressed stay (weeks)</text>'
    return svg(360, 178, b, "Geometric distribution of the length of a depressed stay")


# ---------- Figure 4: HMM trellis ----------
def fig_trellis():
    b = defs()
    hid = [0, 0, 0, 1, 1]; obs = ["low", "ok", "low", "ok", "high"]
    x0, dx = 86, 60
    b += '<text x="0" y="52" class="lbl b">hidden</text><text x="0" y="68" class="lbl m">mood state</text>'
    b += '<text x="0" y="146" class="lbl b">observed</text><text x="0" y="162" class="lbl m">rating</text>'
    for i in range(5):
        x = x0 + i * dx
        if i < 4:
            b += f'<line x1="{x+20}" y1="58" x2="{x+dx-23}" y2="58" class="s-{CLS[hid[i]]}" stroke-width="1.8" marker-end="url(#ah-{CLS[hid[i]]})"/>'
        b += f'<line x1="{x}" y1="78" x2="{x}" y2="128" class="s-b" stroke-width="1.6" stroke-dasharray="3 2" marker-end="url(#ah-i)"/>'
        b += node(x, 58, 18, hid[i], S[hid[i]])
        b += f'<rect x="{x-24}" y="132" width="48" height="26" rx="6" class="f-b o"/><text x="{x}" y="150" class="lbl" text-anchor="middle">{obs[i]}</text>'
        b += f'<text x="{x}" y="186" class="lbl m" text-anchor="middle">wk {i+1}</text>'
    b += f'<text x="{x0+dx*0.5}" y="30" class="lbl m" text-anchor="middle">A</text>'
    b += f'<text x="{x0+10}" y="108" class="lbl v">B</text>'
    return svg(360, 194, b, "Hidden Markov model: hidden mood states emit observed weekly ratings")


# ---------- Figure 5: filtering vs Viterbi ----------
def fig_filter():
    o = [RAT.index(w) for w in WEEKS]
    F = forward(o); V = viterbi(o)
    b = ""; x0, cw, H, y0 = 58, 25, 118, 30
    b += f'<text x="0" y="{y0-12}" class="lbl b">rating</text>'
    b += f'<text x="0" y="{y0+H/2}" class="lbl b">belief</text><text x="0" y="{y0+H/2+15}" class="lbl m">(filter)</text>'
    b += f'<text x="0" y="{y0+H+24}" class="lbl b">filter</text>'
    b += f'<text x="0" y="{y0+H+52}" class="lbl b">Viterbi</text>'
    for t in range(len(o)):
        x = x0 + t * cw
        if t == 3:
            b += f'<rect x="{x-1}" y="{y0-28}" width="{cw}" height="{H+92}" rx="5" class="hl"/>'
        b += f'<text x="{x+cw/2-1:.1f}" y="{y0-12}" class="lbl s" text-anchor="middle">{WEEKS[t]}</text>'
        yy = y0 + H
        for k in range(3):
            h = H * F[t, k]
            yy -= h
            b += f'<rect x="{x+2}" y="{yy:.1f}" width="{cw-6}" height="{h:.1f}" class="f-{CLS[k]}"/>'
        f = int(F[t].argmax())
        b += f'<text x="{x+cw/2-1:.1f}" y="{y0+H+24}" class="lbl b c-{CLS[f]}" text-anchor="middle">{S[f]}</text>'
        b += f'<rect x="{x+2}" y="{y0+H+36}" width="{cw-6}" height="22" rx="3" class="f-{CLS[V[t]]}"/>'
        b += f'<text x="{x+cw/2-1:.1f}" y="{y0+H+51}" class="in" text-anchor="middle">{S[V[t]]}</text>'
        b += f'<text x="{x+cw/2-1:.1f}" y="{y0+H+76}" class="lbl m s" text-anchor="middle">{t+1}</text>'
    b += f'<text x="0" y="{y0+H+76}" class="lbl m">week</text>'
    return svg(360, y0 + H + 84, b, "Filtered belief and Viterbi path for twelve weekly ratings")


# ---------- Figure 6: MDP action effects ----------
def fig_actions():
    b = ""; y = 0; x0, W = 118, 232
    for s in range(3):
        b += f'<circle cx="14" cy="{y+28}" r="11" class="nd f-{CLS[s]}"/><text x="14" y="{y+32}" class="nl s" text-anchor="middle">{S[s]}</text>'
        for a in range(2):
            yy = y + 6 + a * 26
            b += f'<text x="32" y="{yy+14}" class="lbl">{["rest","activate"][a]}</text>'
            r = R[s, a]
            b += f'<text x="{x0-8}" y="{yy+14}" class="lbl v b" text-anchor="end">{r:+.1f}</text>'
            b += stackbar(x0, yy, W, 20, T[a, s])
        y += 66
    b += f'<text x="{x0-8}" y="{y+8}" class="lbl m" text-anchor="end">reward</text>'
    b += f'<text x="{x0+W/2}" y="{y+8}" class="lbl m" text-anchor="middle">next week\'s state</text>'
    return svg(360, y + 14, b, "Next-week distribution and reward for each state and action")


# ---------- Figure 7: policy versus gamma ----------
def fig_gamma():
    g1, g2 = threshold(0), threshold(2)
    b = ""; x0, W = 40, 300
    def X(g): return x0 + g * W
    rows = [(0, [(0, g1, "rest"), (g1, 1, "activate")]),
            (1, [(0, 1, "activate")]),
            (2, [(0, g2, "activate"), (g2, 1, "rest")])]
    y = 8
    ytop, ybot = 4, 8 + 34 * 3 + 2
    for g in (g1, g2):
        b += f'<line x1="{X(g):.1f}" y1="{ytop}" x2="{X(g):.1f}" y2="{ybot}" class="s-p" stroke-width="1.4" stroke-dasharray="4 3"/>'
    for s, segs in rows:
        b += f'<circle cx="14" cy="{y+13}" r="11" class="nd f-{CLS[s]}"/><text x="14" y="{y+17}" class="nl s" text-anchor="middle">{S[s]}</text>'
        for lo, hi, a in segs:
            cls = "act" if a == "activate" else "rst"
            b += f'<rect x="{X(lo)+1:.1f}" y="{y}" width="{X(hi)-X(lo)-2:.1f}" height="26" rx="4" class="{cls}"/>'
            b += f'<text x="{(X(lo)+X(hi))/2:.1f}" y="{y+17}" class="lbl {cls}-t" text-anchor="middle">{a}</text>'
        y += 34
    for g, lab in [(g1, f"{g1:.2f}"), (g2, f"{g2:.2f}")]:
        b += f'<text x="{X(g):.1f}" y="{y+16}" class="lbl p b" text-anchor="middle">{lab}</text>'
    for g in [0, 0.5, 1]:
        b += f'<text x="{X(g):.1f}" y="{y+34}" class="lbl m" text-anchor="middle">{g:g}</text>'
    b += f'<text x="{X(0.5):.1f}" y="{y+52}" class="lbl m" text-anchor="middle">discount factor γ (how much later weeks count)</text>'
    return svg(360, y + 58, b, "Best action in each state as the discount factor changes")


# ---------- Figure 8: long-run mood under two policies ----------
def fig_longrun():
    b = ""; y = 0
    for g, name in [(0.5, "γ = 0.5 policy"), (0.9, "γ = 0.9 policy")]:
        V, Q = vi(g); pol = Q.argmax(1)
        Pp = T[pol, np.arange(3)]
        st = stationary(Pp)
        b += f'<text x="0" y="{y+14}" class="lbl b">{name}</text>'
        b += f'<text x="0" y="{y+30}" class="lbl m">' + ", ".join(f"{S[s]}: {['rest','activate'][pol[s]]}" for s in range(3)) + '</text>'
        b += stackbar(0, y + 38, 352, 24, st)
        y += 76
    return svg(360, y, b, "Long-run share of weeks in each mood state under the two policies")


ALL = dict(fig0=fig_family, fig1=fig_chain, fig2=fig_converge, fig3=fig_stay, fig4=fig_trellis,
           fig5=fig_filter, fig6=fig_actions, fig7=fig_gamma, fig8=fig_longrun)
