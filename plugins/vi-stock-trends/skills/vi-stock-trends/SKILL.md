---
name: vi-stock-trends
description: "Shows one stock the way a value investor reads it, on one phone page in Thai: yearly statement trends, price history with 1 to 10 year buttons, valuation against its own past, and a sourced analysis. Covers Thai (SET), Hong Kong and US stocks, using FMP, EODHD through Firecrawl, and the company's own filings. Use when the user names a stock and asks for its statements, trends, price history or a quick value read: \"ดูงบย้อนหลัง\", \"วิเคราะห์หุ้น BDMS\", \"กราฟราคาหุ้น\", \"ราคาหุ้นย้อนหลัง\", \"หุ้นตัวนี้เป็นไง\", \"stock trends\", \"show me KO financials\". Not for finding stocks to look at or for a full Word and Excel company review with a DCF (vi-stock-screen-research), and not for Elliott Wave, Fibonacci, RSI, MACD or reversal patterns (stock-reversal-chart)."
---

# vi-stock-trends

One stock in, one page out: what the accounts did, what the price did, what the two say
together, and what they cannot say.

## Rules that hold in every run

- **Every figure comes from a source or from code.** The scripts do the arithmetic. Text may
  use only figures that `vi_page.py facts` printed or that a named document states.
- **A missing year or line is shown as missing.** Never fill, average or carry one over.
- **No assumptions about the future.** There is no growth rate, discount rate or fair value
  here. A user who wants a DCF goes to `vi-stock-screen-research`.
- **No advice to buy or sell, and no trades.** State facts, trends and trade-offs. The page
  script refuses text that gives such advice.
- **Never read StockAnalysis or Jitta with a tool.** Their terms bar it. The page links to
  them for the user to open.

## Procedure

`S` below is this skill's `scripts/` folder. The scripts need only Python 3.

1. **Settle the stock.** Take the ticker and market from the request. Ask only when the name
   fits two listings. Do not interview the user about anything else.
2. **Get the data** as [references/data-sources.md](references/data-sources.md) says: look for
   saved files first, then make the calls for that market. When an answer arrives in the chat and
   not as a file, copy the fields listed there as shown; never retype from memory or round.
   Pass prices through `python3 S/prices.py save raw.json --market US -o prices.json`, which leaves
   out a day still being traded.
3. **Make company.json** ([references/company-json.md](references/company-json.md)):
   - US: `python3 S/statements.py fmp --ticker KO --market US --name "Coca-Cola" --asof <today> income.json balance.json cash.json -o company.json`
   - TH, HK: `python3 S/statements.py eodhd --ticker BDMS --market TH --asof <today> fundamentals.json -o company.json`
     Add `--drop gross_profit` for a company that does not report it, such as a hospital or bank.
   - In every market, also read the newest year's debt, equity and net profit in the company's own
     filing or results release, write them as a small company.json, and run
     `python3 S/statements.py merge company.json filing.json -o company.json`. The filing wins where
     the two differ by over 2%, and each difference is listed. Tell the user about those.
   - Fix every `STOP` line at its source before going on. `MISSING` lines are normal.
4. **Read the facts:** `python3 S/vi_page.py facts --company company.json --prices prices.json`.
   Leave out `--prices` when there is no price data; the page then says so.
5. **Look up the one or two moves that matter most**, such as a year when cash fell far below
   profit, in the company's own report. Name the document. If nothing explains it, say that.
   Read the newest quarterly release too, and give the year-to-date profit change in `concerns` or
   `check_next`: the page itself stops at the last full year.
6. **Write analysis.json** in Thai, in plain short sentences, with finance terms in English:
   - `headline`: the finding in one sentence, not the company's name alone.
   - `strengths`, `concerns`: 2 to 4 points each, every one with its figures and years.
   - `tradeoff`: what the good part costs, with P/E now against the past P/E that `facts` printed.
   - `check_next`: 2 to 4 questions these figures cannot answer, and the document that can.
   - For a bank or insurer, say that cash flow, net debt and ROIC do not describe the business,
     and lean on ROE, P/B and dividends. With negative equity, say that ROE and P/B do not exist,
     and lean on net debt, interest cover, ROIC and buybacks.
7. **Build:** `python3 S/vi_page.py build --company company.json --prices prices.json --price-source "FMP" --price-asof <today> --analysis analysis.json --out out`.
   It writes `out/index.html` and one editable SVG per chart.
8. **Deliver.** Publish `out/index.html` as a private artifact titled `งบและราคาหุ้น <TICKER>`.
   When the user already has that page, publish to the same link. With no artifact tool, hand
   over the HTML file. Then answer in chat in two or three sentences: the headline, the main
   concern, and anything missing. No table in chat.

## Limits to tell the user when they matter

- The free FMP plan gives five fiscal years. EODHD says its data outside the US starts in
  2000; how far back one company goes shows only when it is asked.
- Multiples use the last full fiscal year, so late in the year they lag the newest quarters.
- A split between two fiscal years makes older per-share figures unreliable. The script warns
  and leaves those years out of the P/E chart.

## Not for

Screens and stock lists, DCF and full reviews (`vi-stock-screen-research`), chart patterns and
indicators (`stock-reversal-chart`), portfolio sizing, crypto, forex and options.
