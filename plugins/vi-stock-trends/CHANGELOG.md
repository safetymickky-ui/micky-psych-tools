# Changelog

## 0.1.1 — 2026-12-31

Fixes from a strict dry run on HCA and a re-check of KO.

- **P/E against its own past is now like for like.** It set today's price over last year's EPS beside
  year-end prices over the same year's EPS. Every bar now uses the same calendar day and lag.
- **A day still being traded is no longer called a close.** `prices.py save` and both page scripts
  leave it out.
- **The company's filing wins over the data service** in `statements.py merge`, in every market, and
  the page lists each difference. FMP had counted HCA's leases twice in 2025 debt.
- Negative equity is named as the reason ROE and P/B are missing. Market value can use the newest
  share count (`shares_now`). `--drop` removes a line that a company does not report.

## 0.1.0 — 2026-12-31

- **First release.** One skill, `vi-stock-trends`, and `/stock-trends [ticker]`.
- One phone page per stock: price history, statement trends, P/E against past year ends, a
  sourced analysis, and every figure in a table.
- Sources by market: FMP for the US, EODHD through Firecrawl for Thailand and Hong Kong, the
  company's own filing for any of them, or a CSV the user downloaded.
- StockAnalysis and Jitta are links only, because their terms bar automated reading.
