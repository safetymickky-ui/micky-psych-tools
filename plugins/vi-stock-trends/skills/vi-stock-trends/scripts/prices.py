#!/usr/bin/env python3
"""Read a daily price history from any of the allowed sources into one shape.

Accepted files:
  - FMP answer (historical-price-eod-full or -light)
  - EODHD answer (prices/eod), on its own or inside a Firecrawl Alexandria answer
  - a CSV the user downloaded by hand (English or Thai headers, Buddhist years are fine)

  prices.py save raw.json --market US -o prices.json   (keeps finished trading days only)

Nothing is filled in: a day the source lacks stays absent, and a bar without
open/high/low keeps them empty. This file is the same in vi-stock-trends and
stock-reversal-chart; change both together (a test compares them).
Standard library only, no network.
"""
import argparse
import csv
import datetime as dt
import io
import json
import re
import statistics
import sys

HEADERS = {
    "date": ["date", "time", "วันที่", "วัน/เดือน/ปี"],
    "open": ["open", "ราคาเปิด", "เปิด"],
    "high": ["high", "ราคาสูงสุด", "สูงสุด"],
    "low": ["low", "ราคาต่ำสุด", "ต่ำสุด"],
    "close": ["close", "price", "close/last", "last", "ราคาปิด", "ราคาล่าสุด", "ปิด", "ล่าสุด"],
    "volume": ["volume", "vol.", "vol", "ปริมาณ", "ปริมาณ (พันหุ้น)", "ปริมาณ (หุ้น)"],
}
MONTHS = {m: i for i, m in enumerate(
    ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"], 1)}


class PriceError(ValueError):
    """The file cannot be read as a price history."""


def number(x):
    """'1,234.50' -> 1234.5, '1.2M' -> 1200000.0, '-' or '' -> None."""
    if x is None or isinstance(x, bool):
        return None
    if isinstance(x, (int, float)):
        return float(x)
    s = str(x).strip().replace(",", "").replace("฿", "").replace("$", "").replace("%", "")
    if s in ("", "-", "–", "N/A", "n/a", "NA", "None", "null"):
        return None
    mult = 1.0
    if s[-1:].upper() in ("K", "M", "B"):
        mult = {"K": 1e3, "M": 1e6, "B": 1e9}[s[-1].upper()]
        s = s[:-1]
    try:
        return float(s) * mult
    except ValueError:
        return None


# Hour in UTC by which that day's trading is surely over (New York in winter, Bangkok, Hong Kong).
DONE_BY = {"US": 21.25, "TH": 10.0, "HK": 8.5}


def finished(day, market=None, now=None):
    """False while that day's market may still be open, so its last price is not a close."""
    now = now or dt.datetime.now(dt.timezone.utc)
    start = dt.datetime(day.year, day.month, day.day, tzinfo=dt.timezone.utc)
    return now >= start + dt.timedelta(hours=DONE_BY.get(market, 22.0))


def parse_date(s, dayfirst=True):
    s = str(s).strip().strip('"')
    m = re.match(r"^(\d{4})-(\d{1,2})-(\d{1,2})", s)
    if m:
        y, mo, d = map(int, m.groups())
    elif re.match(r"^\d{1,2}[/.-]\d{1,2}[/.-]\d{4}$", s):
        a, b, y = map(int, re.split(r"[/.-]", s))
        d, mo = (a, b) if dayfirst else (b, a)
    else:
        m = re.match(r"^([A-Za-z]{3})[a-z]* (\d{1,2}),? (\d{4})$", s)
        n = re.match(r"^(\d{1,2})[ -]([A-Za-z]{3})[a-z]*[ -](\d{4})$", s)
        if m and m.group(1).lower() in MONTHS:
            mo, d, y = MONTHS[m.group(1).lower()], int(m.group(2)), int(m.group(3))
        elif n and n.group(2).lower() in MONTHS:
            d, mo, y = int(n.group(1)), MONTHS[n.group(2).lower()], int(n.group(3))
        else:
            raise PriceError(f"unreadable date: {s!r}")
    if y > 2400:  # Buddhist year
        y -= 543
    return dt.date(y, mo, d)


def _rows_in(obj):
    """First list of dicts that carry a date and a price, however deep it sits."""
    if isinstance(obj, list):
        if obj and isinstance(obj[0], dict) and "date" in obj[0] and ("close" in obj[0] or "price" in obj[0]):
            return obj
        for x in obj:
            r = _rows_in(x)
            if r:
                return r
    elif isinstance(obj, dict):
        for x in obj.values():
            r = _rows_in(x)
            if r:
                return r
    elif isinstance(obj, str) and obj.lstrip()[:1] in "[{" and '"date"' in obj:
        try:
            return _rows_in(read_json_loose(obj))  # a tool answer wrapped as text
        except PriceError:
            return None
    return None


def read_json_loose(text):
    """JSON that may have a line of plain text before it (saved tool answers do)."""
    for i, ch in enumerate(text):
        if ch in "[{":
            try:
                return json.JSONDecoder().raw_decode(text[i:])[0]
            except json.JSONDecodeError:
                continue
    raise PriceError("no JSON found in the file")


def _from_csv(text):
    text = text.lstrip("\ufeff")
    lines = text.splitlines()
    head = None
    for i, line in enumerate(lines[:20]):  # some exports put a title above the header
        cells = [c.strip().lower() for c in next(csv.reader([line]), [])]
        if any(c in HEADERS["date"] for c in cells) and any(c in HEADERS["close"] for c in cells):
            head = i
            break
    if head is None:
        raise PriceError("no header row with a date and a close price")
    rows = list(csv.DictReader(io.StringIO("\n".join(lines[head:]))))
    names = {}
    for key, options in HEADERS.items():
        for col in rows[0] if rows else []:
            if col and col.strip().lower() in options and key not in names:
                names[key] = col
    raw = [str(r[names["date"]]).strip() for r in rows if r.get(names["date"])]
    # 03/12/2026 is ambiguous: decide from the whole column, and refuse to guess.
    slash = [re.split(r"[/.-]", s) for s in raw if re.match(r"^\d{1,2}[/.-]\d{1,2}[/.-]\d{4}$", s)]
    dayfirst = True
    if slash:
        first, second = max(int(s[0]) for s in slash), max(int(s[1]) for s in slash)
        if first > 12 and second > 12:
            raise PriceError("the dates mix day-first and month-first")
        if second > 12:
            dayfirst = False
        elif first <= 12:
            raise PriceError("cannot tell day from month in the dates; ask the user which comes first")
    out = []
    for r in rows:
        if not r.get(names["date"]):
            continue
        out.append({"date": parse_date(r[names["date"]], dayfirst),
                    **{k: number(r.get(names[k])) if k in names else None
                       for k in ("open", "high", "low", "close", "volume")}})
    return out


def load(path, market=None, now=None):
    """Return {"bars", "notes", "moves", "ohlc"}. Bars run oldest first and end on a finished day."""
    with open(path, encoding="utf-8-sig") as f:
        text = f.read()
    notes = []
    if text.lstrip()[:1] in "[{" or '"date"' in text[:4000]:
        whole = read_json_loose(text)
        if isinstance(whole, dict) and whole.get("saved_by") == "prices.py":
            notes += whole["notes"]  # what was done to the raw answer, which the rows no longer show
        rows = _rows_in(whole)
        if not rows:
            raise PriceError("no price rows in the JSON")
        bars = []
        for r in rows:
            bars.append({"date": parse_date(r["date"]),
                         "open": number(r.get("open")), "high": number(r.get("high")),
                         "low": number(r.get("low")),
                         "close": number(r.get("close", r.get("price"))),
                         "volume": number(r.get("volume")),
                         "adj": number(r.get("adjusted_close"))})
    else:
        bars = _from_csv(text)
    before = len(bars)
    bars = [b for b in bars if b["close"] and b["close"] > 0]
    if len(bars) < before:
        notes.append(f"ตัดออก {before - len(bars)} วันที่แหล่งข้อมูลไม่มีราคาปิด")
    seen = {}
    for b in bars:
        seen[b["date"]] = b
    if len(seen) < len(bars):
        notes.append(f"มีวันซ้ำ {len(bars) - len(seen)} แถว ใช้แถวเดียวต่อวัน")
    bars = [seen[d] for d in sorted(seen)]
    while bars and not finished(bars[-1]["date"], market, now):
        notes.append(f"ตัดวันที่ {bars[-1]['date']} ออก เพราะตลาดอาจยังไม่ปิด ราคาล่าสุดจึงเป็นของวันทำการก่อนหน้า")
        bars.pop()
    if len(bars) < 2:
        raise PriceError("fewer than two days with a price")
    if any(b.get("adj") for b in bars):
        notes += _split_adjust(bars)
    for b in bars:
        b.pop("adj", None)
    done = [n for n in notes if not n.startswith("ตัดวันที่")]
    bad = [b for b in bars if None not in (b["open"], b["high"], b["low"])
           and not (b["low"] * 0.999 <= min(b["open"], b["close"]) and max(b["open"], b["close"]) <= b["high"] * 1.001)]
    if bad:
        notes.append(f"มี {len(bad)} วันที่ราคาสูงสุดหรือต่ำสุดไม่ครอบราคาเปิดปิด เช่น {bad[0]['date']}")
    gaps = [(a["date"], b["date"]) for a, b in zip(bars, bars[1:]) if (b["date"] - a["date"]).days > 14]
    if gaps:
        a, b = max(gaps, key=lambda g: g[1] - g[0])
        notes.append(f"ข้อมูลขาดช่วง {len(gaps)} ครั้ง ยาวสุด {a} ถึง {b}")
    jumps = [(a, b) for a, b in zip(bars, bars[1:]) if not 0.55 < b["close"] / a["close"] < 1.8]
    for a, b in jumps[:3]:
        notes.append(f"ราคากระโดดจาก {a['close']:g} เป็น {b['close']:g} วันที่ {b['date']} อาจเป็นการแตกหรือรวมหุ้นที่ยังไม่ได้ปรับ")
    moves = [(a, b) for a, b in zip(bars, bars[1:]) if (b["date"] - bars[-1]["date"]).days > -1100
             and 0.55 < b["close"] / a["close"] < 1.8 and abs(b["close"] / a["close"] - 1) > 0.25]
    for a, b in moves[-2:]:
        notes.append(f"ราคาปิดเปลี่ยน {b['close'] / a['close'] - 1:+.0%} ในวันเดียว ({b['date']}) ให้เทียบกับข่าววันนั้นก่อนเชื่อสัญญาณช่วงนี้")
    step = [abs(b["close"] / a["close"] - 1) for a, b in zip(bars, bars[1:])][-750:]
    big = max(0.07, 8 * statistics.median(step))
    moves = [f"ราคาปิดเปลี่ยน {b['close'] / a['close'] - 1:+.1%} ในวันเดียว ({b['date']}) มากกว่าปกติของหุ้นตัวนี้"
             for a, b in list(zip(bars, bars[1:]))[-250:] if big < abs(b["close"] / a["close"] - 1) <= 0.25]
    ohlc = sum(1 for b in bars if None not in (b["open"], b["high"], b["low"])) >= 0.95 * len(bars)
    return {"bars": bars, "notes": notes, "moves": moves[-3:], "ohlc": ohlc, "done": done}


def _split_adjust(bars):
    """EODHD gives raw prices plus one close adjusted for splits AND dividends.

    adj/close moves a little on a dividend day and a lot on a split day. Only the
    large moves are applied, so the chart shows splits removed and dividends kept,
    the way price charts usually do.
    """
    notes, factor = [], 1.0
    for i in range(len(bars) - 2, -1, -1):
        a, b = bars[i], bars[i + 1]
        if a.get("adj") and b.get("adj"):
            step = (b["adj"] / b["close"]) / (a["adj"] / a["close"])
            if step > 1.3 or step < 0.77:
                factor /= step
                notes.append(f"ปรับราคาก่อน {b['date']} ด้วยตัวคูณ {1 / step:.3g} เพราะข้อมูลชี้ว่ามีการแตกหรือรวมหุ้น")
        if factor != 1.0:
            a["_f"] = factor
    for b in bars:
        f = b.pop("_f", None)
        if f:
            for k in ("open", "high", "low", "close"):
                if b[k] is not None:
                    b[k] *= f
    return notes


def last_n_years(bars, years):
    end = bars[-1]["date"]
    try:
        start = end.replace(year=end.year - years)
    except ValueError:  # 29 February
        start = end.replace(year=end.year - years, day=28)
    return [b for b in bars if b["date"] >= start], bars[0]["date"] <= start + dt.timedelta(days=7)


def weekly(bars):
    """Last close of each ISO week."""
    out = {}
    for b in bars:
        out[b["date"].isocalendar()[:2]] = b
    return [out[k] for k in sorted(out)]


def close_on(bars, day, tolerance=10):
    """Close on that day, or the last one up to `tolerance` days before it."""
    best = None
    for b in bars:
        if b["date"] <= day:
            best = b
        else:
            break
    return best if best and (day - best["date"]).days <= tolerance else None


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("mode", choices=["save"])
    p.add_argument("raw"), p.add_argument("--market", choices=sorted(DONE_BY), required=True), p.add_argument("-o", "--out", required=True)
    a = p.parse_args(argv)
    try:
        d = load(a.raw, a.market)
    except (ValueError, OSError, KeyError) as e:
        print(f"STOP {type(e).__name__}: {e}", file=sys.stderr)
        return 2
    rows = [dict(b, date=b["date"].isoformat()) for b in d["bars"]]
    with open(a.out, "w", encoding="utf-8") as f:
        json.dump({"saved_by": "prices.py", "notes": d["done"], "prices": rows}, f, ensure_ascii=False)
    print("\n".join(["NOTE " + n for n in d["notes"]] + [f"{len(rows)} วัน {rows[0]['date']} ถึง {rows[-1]['date']}"]))
    return 0


if __name__ == "__main__":
    sys.exit(main())
