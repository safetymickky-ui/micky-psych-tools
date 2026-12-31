# company.json

The one file that every figure on the page comes from. `statements.py fmp` and
`statements.py eodhd` write it. Write it by hand only for figures copied from a filing or a
screenshot.

```json
{"ticker": "BDMS", "market": "TH", "name": "กรุงเทพดุสิตเวชการ", "currency": "THB",
 "unit": 1000000, "share_unit": 1000000,
 "sources": {"fs24": {"name": "งบการเงินรวมปี 2024 ของบริษัท", "short": "งบการเงิน 2024",
                      "date": "2025-02-27", "page": "1 ถึง 9"}},
 "years": {"2024": {"src": "fs24", "net_income": 15987.010, "eps": 1.01,
                    "dps": {"v": 0.75, "src": "or24"}}}}
```

- `market`: `TH`, `HK` or `US`.
- `unit`: what one money figure stands for (1000000 when the report is in millions).
  `share_unit`: the same for the number of shares. Per-share figures are never scaled.
- `sources`: each needs `name` and `date`, the date on the document itself. When the document
  shows none, write the day it was read, as `อ่านเมื่อ 31 ธ.ค. 2026`. `short` goes under charts.
- `years`: four-digit common-era fiscal years. `src` is the year's usual source; a figure from
  elsewhere names its own.
- `shares_now`, optional, beside `years`: `{"v": 208.9, "src": "q3"}`, the shares outstanding on the
  cover of the newest filing. Market value then uses it. Add it when buybacks or new shares moved
  the count by over 3% a year; without it the page uses last year's average and says so.
- **A figure the source does not give is left out.** Do not write 0, an average or a guess.

Fields: `revenue`, `gross_profit`, `operating_income`, `interest_expense`, `pretax`, `tax`,
`net_income` (owners' part), `eps`, `shares` (weighted average, diluted when given), `dps`
(declared for the year), `ocf`, `capex`, `dividends_paid`, `buybacks`, `total_assets`,
`total_liabilities`, `equity` (owners' part), `minority`, `cash` (with short-term
investments), `debt` (interest-bearing, with leases), `goodwill`.

Figures that catch people out: Hong Kong reports give EPS in cents, so divide by 100. Many
Thai reports give thousands or full baht, so set `unit` to match. Capex includes intangible
assets when the report lists them apart.

`statements.py check` stops when assets do not equal liabilities plus equity, when EPS times
shares misses net income by over 5%, or when a figure jumps as if the unit were wrong. Go
back to the source and fix the figure; never edit it to pass. A `NOTE` about assets being larger
usually means the report has non-controlling interests: add them as `minority`.

`statements.py merge company.json filing.json` lays the company's own document over the data
service. It fills gaps; where the two differ by over 2%, the filing's figure is used and the page
lists the difference. The second file needs only the years and lines that the filing gives.

Owners' equity can be zero or negative after years of buybacks. ROE and P/B do not exist then, and
the page says why. Lean on net debt, interest cover, ROIC and buybacks instead.
