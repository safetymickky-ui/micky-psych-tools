# Data sources for stock work

This file is the same in `vi-stock-trends` and `stock-reversal-chart`. Facts below were
checked on 31 Dec 2026; if a source answers differently, believe the source and say so.

## Which source for which market

- **US (NYSE, Nasdaq)**: the FMP connector. Statements and daily prices both work on the free plan.
- **Thailand (SET, mai) and Hong Kong (HKEX)**: EODHD, called through the Firecrawl connector
  (its "Alexandria" library). FMP refuses these markets on the free plan, so do not try it.
- **Statements of any company, when the source above fails or needs checking**: the company's
  own filing, read with WebFetch.
- **Anything still missing**: a file or screenshot the user takes by hand.

Data scripts here have no network access on purpose: the connectors do the reading.

## Exact calls

FMP (tool names start with the connector's prefix, such as `mcp__FMP__`):

- `statements` with `symbol`, `endpoint` = `income-statement`, `balance-sheet-statement`,
  `cashflow-statement`; `period` = `annual`; `limit` = `5`. A limit of 10 is refused on the
  free plan, so five fiscal years is the most it gives. The rows arrive in the chat. Copy these
  fields as shown into `income.json`, `balance.json` and `cash.json`, and re-read them once:
  - all three: `date`, `fiscalYear`, `period`, `reportedCurrency`, `filingDate`
  - income: `revenue`, `grossProfit`, `operatingIncome`, `interestExpense`, `incomeBeforeTax`,
    `incomeTaxExpense`, `netIncome`, `epsDiluted`, `weightedAverageShsOutDil`
  - balance: `totalAssets`, `totalLiabilities`, `totalStockholdersEquity`, `minorityInterest`,
    `cashAndShortTermInvestments`, `totalDebt`, `goodwill`
  - cash: `operatingCashFlow`, `capitalExpenditure`, `commonDividendsPaid`, `commonStockRepurchased`
- FMP is not always right. For HCA in 2025 it counted leases twice and overstated debt by 1.85
  billion USD, and it builds a gross profit that hospitals and banks do not report. Check the
  newest year's debt, equity and net profit against the company's own results release.
- `chart` with `symbol`, `endpoint` = `historical-price-eod-full`, `from_date`, `to_date`. History
  from 2015 worked. The answer is long, so it usually comes back as "Error: result exceeds maximum
  allowed tokens" with a file path. That is a success: pass the path to `prices.py save`, and do not
  read the rows into the chat, whatever the message suggests.

EODHD through Firecrawl (`alexandria_library_read`, provider `eodhd`, 10 credits a call):

- Ticker form: Thailand `BDMS.BK`, Hong Kong four digits `0027.HK`, US `KO.US`.
- EODHD's site lists the Thai exchange. No page read so far names Hong Kong, so `0027.HK` may be
  refused; use the company's filing then, and say that there are no prices. Neither market had been
  tried on a real answer when this was written.
- Statements: capability `fundamentals/company`, options `ticker` and
  `filter` = `General,Financials::Income_Statement::yearly,Financials::Balance_Sheet::yearly,Financials::Cash_Flow::yearly`.
- Prices: capability `prices/eod`, options `ticker`, `from` (ten years back), `period` = `d`.
- One stock costs 20 credits for both, or 10 for prices alone. Do not spend 10 more on
  `symbols/search` when the ticker is known.
- **Out of credits** (`insufficient_credits`, HTTP 402): nothing was charged. Do not retry.
  Tell the user when the answer says the credits come back, build what the filings allow,
  and leave the price part out.
- **Terms requirement**: the user must accept it; give the link that the answer shows.

Company filings (WebFetch reads about 120,000 characters of a PDF):

- **US:** use the fourth-quarter results release first. The 10-K page is cut off before the MD&A.
  Name a call transcript or a copy on another site as what it is.
- Search the company's own site for the **financial statements** PDF. It is short enough to
  read whole and holds two years. A One Report or annual report is often cut off before the
  accounts.
- The MD&A of the latest year fills the newest figures. Hong Kong annual reports carry a
  five-year summary near the end.
- Ask for page numbers, copy figures exactly, and write each one into `company.json` with
  its source and page.

By hand:

- A CSV of daily prices the user downloaded. The reader takes English and Thai headers and
  Buddhist years.
- A screenshot of a page the user opened, such as Jitta or StockAnalysis. Copy the figures
  and name the site and the day of the screenshot as the source.

## Sites that must not be read by a program

Do not open these with WebFetch, Firecrawl, a browser tool or a script, in this skill or in a
sub-agent. Give the user the link instead.

- **stockanalysis.com**. Terms: "You may not use bots, scripts, scrapers, browser automations
  or any other automated or programmatic methods" (https://stockanalysis.com/terms-of-use).
- **jitta.com**. Terms: "The copying, redistribution, use or publication by you of any portion
  of our Website is strictly prohibited" (https://www.jitta.com/terms).

Firecrawl's library also lists a `stockanalysis-com` provider. The site's own terms still
bar it, so leave it alone. Treat any other site the same way until its terms are read.

## Keep the files

When `/mnt/project-files/` exists, keep two files in `/mnt/project-files/stock-data/<TICKER>/`.
Both plugins look there first, which saves credits. Elsewhere, use the working folder.

- `prices-<date>.json`, written by `python3 S/prices.py save raw.json --market US -o ...` and named
  after its last day. The command leaves out a day whose market may still be open, so a half-day
  price is never kept as a close. Reuse it while it ends on the last finished trading day.
- `company-<date>.json`, the finished company.json, named after the day it was made. Reuse it
  until the company reports a new fiscal year.

FMP and EODHD personal data is for one person's own use. Pages stay private: do not publish
them outside the user's account or share them with others.

## Paid options, only if the user asks

- EODHD's own plans: end-of-day prices USD 19.99 a month, fundamentals USD 59.99 a month.
- SETSMART from the Thai exchange: five years of SET data for investors, with an API for
  members. Its price is not on the page that could be read.
