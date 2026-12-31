#!/usr/bin/env python3
"""Turn yearly statements from an allowed source into one company.json, and check them.

  statements.py fmp    --ticker KO --market US --name "..." --asof 2026-12-31 \\
                       income.json balance.json cash.json -o company.json
  statements.py eodhd  --ticker BDMS --market TH --asof 2026-12-31 fundamentals.json -o company.json
  statements.py merge  company.json filing.json -o company.json   (the filing wins, differences are listed)
  statements.py check  company.json

company.json is described in references/company-json.md. A figure the source does not
give is left out, never estimated. Standard library only, no network.
"""
import argparse
import json
import sys

from prices import number, read_json_loose

FIELDS = {  # name -> Thai label, in the order the page's table shows them
    "revenue": "รายได้", "gross_profit": "กำไรขั้นต้น", "operating_income": "กำไรจากการดำเนินงาน",
    "interest_expense": "ดอกเบี้ยจ่าย", "pretax": "กำไรก่อนภาษี", "tax": "ภาษี",
    "net_income": "กำไรสุทธิส่วนของบริษัท", "eps": "กำไรต่อหุ้น", "shares": "จำนวนหุ้นถัวเฉลี่ย",
    "dps": "ปันผลต่อหุ้น", "ocf": "เงินสดจากการดำเนินงาน", "capex": "เงินลงทุนในสินทรัพย์ (capex)",
    "dividends_paid": "ปันผลจ่าย", "buybacks": "ซื้อหุ้นคืน", "total_assets": "สินทรัพย์รวม",
    "total_liabilities": "หนี้สินรวม", "equity": "ส่วนของผู้ถือหุ้นบริษัท", "minority": "ส่วนได้เสียที่ไม่มีอำนาจควบคุม",
    "cash": "เงินสดและเงินลงทุนระยะสั้น", "debt": "หนี้ที่มีดอกเบี้ย รวมสัญญาเช่า", "goodwill": "ค่าความนิยม",
}
PER_SHARE = {"eps", "dps"}
POSITIVE = {"capex", "dividends_paid", "buybacks", "interest_expense"}  # kept as amounts paid

FMP = {
    "revenue": ["revenue"], "gross_profit": ["grossProfit"], "operating_income": ["operatingIncome"],
    "interest_expense": ["interestExpense"], "pretax": ["incomeBeforeTax"], "tax": ["incomeTaxExpense"],
    "net_income": ["netIncome"], "eps": ["epsDiluted", "eps"], "shares": ["weightedAverageShsOutDil", "weightedAverageShsOut"],
    "ocf": ["operatingCashFlow", "netCashProvidedByOperatingActivities"], "capex": ["capitalExpenditure"],
    "dividends_paid": ["commonDividendsPaid", "netDividendsPaid"], "buybacks": ["commonStockRepurchased"],
    "total_assets": ["totalAssets"], "total_liabilities": ["totalLiabilities"], "equity": ["totalStockholdersEquity"],
    "minority": ["minorityInterest"], "cash": ["cashAndShortTermInvestments"], "debt": ["totalDebt"], "goodwill": ["goodwill"],
}
EODHD = {
    "Income_Statement": {
        "revenue": ["totalRevenue"], "gross_profit": ["grossProfit"], "operating_income": ["operatingIncome"],
        "interest_expense": ["interestExpense"], "pretax": ["incomeBeforeTax"], "tax": ["incomeTaxExpense", "taxProvision"],
        "net_income": ["netIncomeApplicableToCommonShares", "netIncome"]},
    "Balance_Sheet": {
        "total_assets": ["totalAssets"], "total_liabilities": ["totalLiab"], "equity": ["totalStockholderEquity"],
        "minority": ["noncontrollingInterestInConsolidatedEntity", "minorityInterest"],
        "cash": ["cashAndShortTermInvestments", "cash"], "debt": ["shortLongTermDebtTotal"], "goodwill": ["goodWill"],
        "shares": ["commonStockSharesOutstanding"]},
    "Cash_Flow": {
        "ocf": ["totalCashFromOperatingActivities"], "capex": ["capitalExpenditures"], "dividends_paid": ["dividendsPaid"],
        "buybacks": ["salePurchaseOfStock"]},
}


class StatementError(ValueError):
    pass


def read(path):
    with open(path, encoding="utf-8") as f:
        return f.read()


def _pick(row, names):
    for n in names:
        v = number(row.get(n))
        if v is not None:
            return v
    return None


def _clean(name, v):
    if v is None:
        return None
    if name in POSITIVE:
        if name == "buybacks" and v > 0:
            return None  # shares sold, not bought back
        return abs(v)
    return v


def from_fmp(files, ticker, market, name, asof, drop=()):
    years, currency, filed = {}, None, {}
    for f in files:
        rows = read_json_loose(read(f))
        if isinstance(rows, dict):
            rows = next((v for v in rows.values() if isinstance(v, list)), [])
        for r in rows:
            if r.get("period") not in (None, "FY"):
                raise StatementError(f"{f}: found period {r.get('period')}; ask FMP for annual figures")
            y = str(r.get("fiscalYear") or r["date"][:4])
            currency = r.get("reportedCurrency") or currency
            slot = years.setdefault(y, {"_end": r["date"]})
            filed[y] = r.get("filingDate")
            for k, names in FMP.items():
                v = _clean(k, _pick(r, names))
                if v is not None and k not in slot:
                    slot[k] = {"v": v, "src": "fmp"}
    for slot in years.values():
        # FMP writes 0 when a company does not report a line; do not show that as a real zero.
        for k in ("gross_profit", "goodwill", "interest_expense", "tax"):
            if slot.get(k, {}).get("v") == 0:
                del slot[k]
        for k in drop:
            slot.pop(k, None)
    src = {"name": "Financial Modeling Prep (FMP) จากงบที่บริษัทยื่น SEC", "short": "FMP", "date": asof,
           "filed": max((d for d in filed.values() if d), default=None)}
    return _finish({"ticker": ticker, "market": market, "name": name, "currency": currency,
                    "sources": {"fmp": src}, "years": years})


def _find(obj, key):
    if isinstance(obj, dict):
        if key in obj:
            return obj[key]
        for v in obj.values():
            r = _find(v, key)
            if r is not None:
                return r
    elif isinstance(obj, list):
        for v in obj:
            r = _find(v, key)
            if r is not None:
                return r
    elif isinstance(obj, str) and obj.lstrip()[:1] == "{" and key in obj:
        return _find(read_json_loose(obj), key)
    return None


def from_eodhd(files, ticker, market, name, asof):
    data = read_json_loose(read(files[0]))
    general = _find(data, "General") or {}
    years, currency = {}, None
    for part, fields in EODHD.items():
        block = _find(data, part) or _find(data, f"Financials::{part}::yearly")
        if isinstance(block, dict) and "yearly" in block:
            block = block["yearly"]
        if not isinstance(block, dict):
            raise StatementError(f"no yearly {part} in the EODHD answer")
        for day, r in block.items():
            if not isinstance(r, dict):
                continue
            slot = years.setdefault(day[:4], {"_end": day})
            currency = r.get("currency_symbol") or currency
            for k, names in fields.items():
                v = _clean(k, _pick(r, names))
                if v is not None:
                    slot[k] = {"v": v, "src": "eodhd"}
    if not years:
        raise StatementError("the EODHD answer holds no fiscal year")
    src = {"name": "EODHD ผ่าน Firecrawl", "short": "EODHD", "date": asof, "filed": general.get("UpdatedAt")}
    return _finish({"ticker": ticker, "market": market, "name": name or general.get("Name") or ticker,
                    "currency": currency or general.get("CurrencyCode"), "sources": {"eodhd": src}, "years": years})


def _finish(c):
    """Fill the two figures that are plain arithmetic, and mark them as calculated."""
    c["sources"].setdefault("calc", {"name": "คำนวณจากตัวเลขในงบชุดเดียวกัน", "date": None})
    for y in c["years"].values():
        g = lambda k: y.get(k, {}).get("v") if isinstance(y.get(k), dict) else None
        if g("eps") is None and g("net_income") is not None and g("shares"):
            y["eps"] = {"v": g("net_income") / g("shares"), "src": "calc"}
        if g("dps") is None and g("dividends_paid") is not None and g("shares"):
            y["dps"] = {"v": g("dividends_paid") / g("shares"), "src": "calc"}
    return c


def load(path):
    """Read a company.json. Bare numbers take the year's "src"; money is multiplied by "unit"."""
    c = json.loads(read(path))
    for key in ("ticker", "market", "currency", "sources", "years"):
        if not c.get(key):
            raise StatementError(f"company.json lacks {key}")
    unit = float(c.pop("unit", 1) or 1)
    for y, row in c["years"].items():
        if not (y.isdigit() and 1950 < int(y) < 2100):
            raise StatementError(f"year {y!r}: use the four-digit common-era fiscal year")
        default = row.pop("src", None)
        for k in list(row):
            if k.startswith("_"):
                continue
            if k not in FIELDS:
                raise StatementError(f"{y}: unknown field {k!r}")
            cell = row[k] if isinstance(row[k], dict) else {"v": row[k]}
            if cell.get("v") is None:
                del row[k]
                continue
            cell["src"] = cell.get("src", default)
            if cell["src"] not in c["sources"]:
                raise StatementError(f"{y} {k}: names no source listed under sources")
            if k not in PER_SHARE and k != "shares" and unit != 1 and not cell.get("full"):
                cell["v"] *= unit
            if k == "shares":
                cell["v"] *= float(c.get("share_unit", 1))
            cell["full"] = True
            if k in POSITIVE:
                cell["v"] = abs(cell["v"])
            row[k] = cell
    now = c.get("shares_now")
    if now:  # shares outstanding on the newest filing's cover
        if now.get("src") not in c["sources"]:
            raise StatementError("shares_now names no source listed under sources")
        if not now.get("full"):
            now["v"] *= float(c.get("share_unit", 1))
            now["full"] = True
    c.pop("share_unit", None)
    for s, info in c["sources"].items():
        if s != "calc" and not (info.get("name") and info.get("date")):
            raise StatementError(f"source {s!r} needs a name and a date")
    return _finish(c)


def val(c, y, k):
    cell = c["years"].get(str(y), {}).get(k)
    return cell["v"] if isinstance(cell, dict) else None


def check(c):
    """Arithmetic a real set of accounts must pass. Returns (stop, note) lists of messages."""
    stop, note = [], []
    ys = sorted(c["years"])
    for y in ys:
        g = lambda k: val(c, y, k)
        if None not in (g("total_assets"), g("total_liabilities"), g("equity")):
            rest = g("total_assets") - g("total_liabilities") - g("equity") - (g("minority") or 0)
            share = rest / g("total_assets")
            if g("minority") is None and 0.01 < share <= 0.25:
                note.append(f"{y}: สินทรัพย์มากกว่าหนี้สินบวกส่วนของผู้ถือหุ้น {share:.1%} น่าจะเป็นส่วนได้เสียที่ไม่มีอำนาจควบคุม ถ้างบมีตัวเลขให้ใส่ minority")
            elif abs(share) > 0.01:
                stop.append(f"{y}: สินทรัพย์ไม่เท่ากับหนี้สินบวกส่วนของผู้ถือหุ้น ต่างกัน {share:.1%} ของสินทรัพย์")
        if None not in (g("eps"), g("net_income"), g("shares")) and g("net_income"):
            off = g("eps") * g("shares") / g("net_income") - 1
            if abs(off) > 0.05:
                stop.append(f"{y}: กำไรต่อหุ้นคูณจำนวนหุ้นต่างจากกำไรสุทธิ {off:+.0%}")
        if None not in (g("gross_profit"), g("revenue")) and g("gross_profit") > g("revenue"):
            stop.append(f"{y}: กำไรขั้นต้นมากกว่ารายได้")
    for k in ("revenue", "total_assets", "shares"):
        seq = [(y, val(c, y, k)) for y in ys if val(c, y, k)]
        for (y0, a), (y1, b) in zip(seq, seq[1:]):
            if b / a > 20 or b / a < 0.05:
                stop.append(f"{FIELDS[k]} เปลี่ยน {b / a:.3g} เท่าระหว่าง {y0} กับ {y1} อาจผิดหน่วย")
            elif k == "shares" and not 0.7 < b / a < 1.4:
                note.append(f"จำนวนหุ้นเปลี่ยน {b / a:.2f} เท่าระหว่าง {y0} กับ {y1} อาจมีการแตกหุ้น ตัวเลขต่อหุ้นก่อน {y1} อาจเทียบกันไม่ได้")
    missing = [y for a, b in zip(ys, ys[1:]) for y in map(str, range(int(a) + 1, int(b)))]
    if missing:
        note.append("ไม่มีงบของปี " + ", ".join(missing))
    return stop, note


def merge(main, filing):
    """Lay the company's own document over a data service. It fills gaps, and where the two
    differ by over 2% its figure is used and the difference is listed."""
    if main["currency"] != filing["currency"]:
        raise StatementError("the two files use different currencies")
    diffs = []
    for s, info in filing["sources"].items():
        main["sources"].setdefault(s, info)
    if filing.get("shares_now"):
        main["shares_now"] = filing["shares_now"]
    for y, row in filing["years"].items():
        slot = main["years"].setdefault(y, {"_end": row.get("_end", f"{y}-12-31")})
        for k, cell in row.items():
            if k.startswith("_") or cell["src"] == "calc":
                continue
            have = slot.get(k)
            if not have or have["src"] == "calc" or not have["v"]:
                slot[k] = cell
            elif abs(cell["v"] / have["v"] - 1) > 0.02:
                show = (lambda q: f"{q:,.2f}") if k in PER_SHARE else (lambda q: f"{q / 1e6:,.0f} ล้าน")
                short = lambda q: main["sources"][q["src"]].get("short") or main["sources"][q["src"]]["name"]
                diffs.append(f"{FIELDS[k]} ปี {y}: {short(have)} ให้ {show(have['v'])} แต่ {short(cell)} ให้ {show(cell['v'])} หน้านี้ใช้ตัวหลัง")
                slot[k] = cell
    for row in main["years"].values():  # work the calculated figures out again from the new ones
        for k in [k for k, cell in row.items() if isinstance(cell, dict) and cell["src"] == "calc"]:
            del row[k]
    _finish(main)
    main.setdefault("differences", []).extend(diffs)
    return main, diffs


def main(argv=None):
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("mode", choices=["fmp", "eodhd", "merge", "check"])
    p.add_argument("files", nargs="+")
    p.add_argument("--ticker"), p.add_argument("--market", choices=["TH", "HK", "US"])
    p.add_argument("--name"), p.add_argument("--asof"), p.add_argument("-o", "--out")
    p.add_argument("--drop", default="", help="fmp: lines the company does not report, such as gross_profit")
    a = p.parse_intermixed_args(argv)
    try:
        if a.mode in ("fmp", "eodhd"):
            if not (a.ticker and a.market and a.asof and a.out):
                p.error("--ticker, --market, --asof and -o are needed")
            who = (a.files, a.ticker, a.market, a.name or a.ticker, a.asof)
            drop = [k for k in a.drop.split(",") if k]
            if set(drop) - set(FIELDS):
                raise StatementError(f"--drop: unknown field {', '.join(sorted(set(drop) - set(FIELDS)))}")
            c = from_fmp(*who, drop) if a.mode == "fmp" else from_eodhd(*who)
        elif a.mode == "merge":
            c, diffs = merge(load(a.files[0]), load(a.files[1]))
            for d in diffs:
                print("DIFF", d)
        else:
            c = load(a.files[0])
        stop, note = check(c)
        for m in note:
            print("NOTE", m)
        for m in stop:
            print("STOP", m)
        ys = sorted(c["years"])
        print(f"{c['ticker']}: {len(ys)} ปี {ys[0]}-{ys[-1]} สกุล {c['currency']}")
        for k in FIELDS:
            gaps = [y for y in ys if val(c, y, k) is None]
            if gaps:
                print(f"MISSING {k}: {', '.join(gaps) if len(gaps) < len(ys) else 'ทุกปี'}")
        if a.out:
            with open(a.out, "w", encoding="utf-8") as f:
                json.dump(c, f, ensure_ascii=False, indent=1)
        return 1 if stop else 0
    except (StatementError, ValueError, OSError, KeyError) as e:
        print(f"STOP {type(e).__name__}: {e}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main())
