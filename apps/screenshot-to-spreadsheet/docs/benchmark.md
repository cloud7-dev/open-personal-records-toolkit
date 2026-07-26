# Benchmark Fixtures

This benchmark is a parser and export regression suite for synthetic data. It does not claim real-world OCR accuracy yet.

## Current fixture matrix

| Mode | Fixture | Expected output | Validation signals | Status |
| --- | --- | --- | --- | --- |
| Table screenshot | `fixtures/parser/table-screenshot.json` | Header row plus item rows | amount total review | Covered by `npm run verify` |
| Table merged header | `fixtures/parser/table-merged-header.json` | Title row plus table rows | merged-header parse stability | Covered by `npm run verify` |
| Kakao settlement | `fixtures/parser/kakao-settlement.json` | `name`, `amount`, `memo`, `status`, `source_line` | amount total review | Covered by `npm run verify` |
| Kakao partial/fee | `fixtures/parser/kakao-partial-fee.json` | partial payment status and fee memo | amount total review | Covered by `npm run verify` |
| Transaction list | `fixtures/parser/transaction-list.json` | `date`, `description`, `direction`, `amount`, `balance`, `source_line` | missing date, duplicate amount, sensitive-looking values | Covered by `npm run verify` |
| Transaction refund | `fixtures/parser/transaction-refund-missing-year.json` | refund direction and yearless dates | missing date review | Covered by `npm run verify` |

Each fixture includes expected rows, expected row count, expected CSV header, and expected validation issue codes.

## What to add next

- More Korean settlement variants: mixed spacing, names with initials, and multi-person memo lines.
- More transaction variants: card approvals, marketplace payouts, negative balances, and date ranges without years.
- More table variants: copied dashboard tables, receipt-style rows, and numeric columns with commas.
- Expected CSV/XLSX snapshots for each fixture.

## Contribution rules

- Use synthetic data only.
- Do not include real names, phone numbers, account numbers, card numbers, bank statements, or KakaoTalk screenshots.
- Keep each fixture small enough for code review.
- Include the expected row count and expected validation issue codes.
- Prefer one fixture per parser edge case so regressions are easy to locate.
