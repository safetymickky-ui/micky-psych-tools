#!/usr/bin/env python3
"""SMA, EMA, RSI, MACD, ATR and swing points, worked out from daily prices.

Formulas are the common ones: Wilder smoothing for RSI and ATR, EMAs seeded with a
simple average for MACD. A value that has too little history is None.
Standard library only.
"""
import statistics


def sma(x, n):
    out, run = [None] * len(x), 0.0
    for i, v in enumerate(x):
        run += v
        if i >= n:
            run -= x[i - n]
        if i >= n - 1:
            out[i] = run / n
    return out


def ema(x, n):
    """EMA over a list that may start with None."""
    out = [None] * len(x)
    start = next((i for i, v in enumerate(x) if v is not None), len(x))
    if len(x) - start < n:
        return out
    e = sum(x[start:start + n]) / n
    out[start + n - 1] = e
    k = 2 / (n + 1)
    for i in range(start + n, len(x)):
        e = x[i] * k + e * (1 - k)
        out[i] = e
    return out


def macd(close, fast=12, slow=26, signal=9):
    a, b = ema(close, fast), ema(close, slow)
    line = [p - q if p is not None and q is not None else None for p, q in zip(a, b)]
    sig = ema(line, signal)
    hist = [p - q if p is not None and q is not None else None for p, q in zip(line, sig)]
    return line, sig, hist


def rsi(close, n=14):
    out = [None] * len(close)
    if len(close) <= n:
        return out
    moves = [b - a for a, b in zip(close, close[1:])]
    up = sum(max(m, 0) for m in moves[:n]) / n
    dn = sum(max(-m, 0) for m in moves[:n]) / n

    def value():
        return 100.0 if dn == 0 and up > 0 else 50.0 if dn == 0 else 100 - 100 / (1 + up / dn)

    out[n] = value()
    for i in range(n, len(moves)):
        up = (up * (n - 1) + max(moves[i], 0)) / n
        dn = (dn * (n - 1) + max(-moves[i], 0)) / n
        out[i + 1] = value()
    return out


def atr(bars, n=14):
    out = [None] * len(bars)
    if len(bars) <= n:
        return out
    tr = [max(b["high"], a["close"]) - min(b["low"], a["close"]) for a, b in zip(bars, bars[1:])]
    v = sum(tr[:n]) / n
    out[n] = v
    for i in range(n, len(tr)):
        v = (v * (n - 1) + tr[i]) / n
        out[i + 1] = v
    return out


def typical_move(bars):
    """Median ATR as a share of price: how far this stock normally moves in a day."""
    a = [x / b["close"] for x, b in zip(atr(bars), bars) if x]
    return statistics.median(a) if a else None


def swings(bars, turn):
    """Highs and lows that were followed by a move of at least `turn` (0.05 = 5%).

    Each swing carries `seen`: the bar on which the turn was large enough to know it.
    The last one is still open (`seen` is None): a further move would shift it. Up and down
    use the same ratio, so a fall below the last low always counts as a new low.
    """
    hi = lo = 0
    out, direction = [], 0
    for i, b in enumerate(bars):
        if direction >= 0 and b["high"] > bars[hi]["high"]:
            hi = i
        if direction <= 0 and b["low"] < bars[lo]["low"]:
            lo = i
        if direction >= 0 and b["low"] * (1 + turn) <= bars[hi]["high"] and hi < i:
            if direction == 0 and lo < hi:
                out.append({"i": lo, "p": bars[lo]["low"], "k": "L", "seen": hi})
            out.append({"i": hi, "p": bars[hi]["high"], "k": "H", "seen": i})
            direction, lo = -1, i
        elif direction <= 0 and b["high"] >= bars[lo]["low"] * (1 + turn) and lo < i:
            if direction == 0 and hi < lo:
                out.append({"i": hi, "p": bars[hi]["high"], "k": "H", "seen": lo})
            out.append({"i": lo, "p": bars[lo]["low"], "k": "L", "seen": i})
            direction, hi = 1, i
    if direction > 0:
        out.append({"i": hi, "p": bars[hi]["high"], "k": "H", "seen": None})
    elif direction < 0:
        out.append({"i": lo, "p": bars[lo]["low"], "k": "L", "seen": None})
    return out
