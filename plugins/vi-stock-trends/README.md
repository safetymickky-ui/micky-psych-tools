# vi-stock-trends

Name one stock and get one phone page in Thai, built for a value investor:

- **Price history** with 1, 3, 5 and 10 year buttons. Touch the chart to read a day.
- **Statement trends**: revenue, net profit, margins, cash after capex against profit, ROE and
  ROIC, net debt, dividends per share, share count.
- **Price against the accounts**: P/E now beside P/E at the same time of each past year, P/B, cash yield and
  dividend yield. No forecast and no fair value.
- **Analysis**: strengths, concerns, the trade-off, and what these figures cannot answer.
- **Sources** with dates, every figure in a table, and links to Jitta and StockAnalysis to open
  by hand.

Use it by asking ("ดูงบย้อนหลัง BDMS", "วิเคราะห์หุ้น KO") or with `/stock-trends KO`.

## What it covers

| Market | Statements | Prices | Needs |
|---|---|---|---|
| US | FMP, last 5 fiscal years | FMP, daily from 2015 | FMP connector, free plan |
| Thailand, Hong Kong | EODHD, checked against the company's filing | EODHD | Firecrawl connector, 20 credits a stock |
| Any | The company's own filing, or a file you give | A CSV you downloaded | Nothing |

StockAnalysis and Jitta bar automated reading in their terms, so the plugin links to them and
never opens them.

**Tried on 31 Dec 2026:** KO and HCA in full. BDMS and Galaxy Entertainment (0027) from their own
filings, without prices. The EODHD route is built from its documentation and tested on made-up
answers in the same shape; it had no credits left that day, so no real answer has gone through it.

## Next to its neighbours

- Finding stocks, or a full Word and Excel review with a DCF: `vi-stock-screen-research`.
- Elliott Wave, Fibonacci, RSI, MACD, reversals: `stock-reversal-chart`.

## Parts

- `skills/vi-stock-trends/scripts/statements.py` turns a source's answer into one checked file.
- `skills/vi-stock-trends/scripts/vi_page.py` works out the ratios and draws the page.
- `prices.py`, `page.py` and `references/data-sources.md` are shared with `stock-reversal-chart`
  as identical copies. Change both; `tests/` fails when they differ.
- Tests: `python3 -m unittest discover -s plugins/vi-stock-trends/tests`

The scripts use only Python's standard library and never touch the network.

## Install

In the Claude app: Settings > Plugins, find it under micky-psych-tools and press Install. In Claude
Code:

```
/plugin marketplace update micky-psych-tools
/plugin install vi-stock-trends@micky-psych-tools
```
