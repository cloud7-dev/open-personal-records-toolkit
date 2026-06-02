# Benchmark Fixtures

This benchmark is a parser and export regression suite for synthetic data. It does not claim real-world OCR accuracy yet.

## Current fixture matrix

| Mode | Fixture | Expected output | Validation signals | Status |
| --- | --- | --- | --- | --- |
| Table screenshot | `fixtures/parser/table-screenshot.json` | Header row plus item rows | amount total review, low-confidence cells | Covered by `npm run verify` |
| Kakao settlement | `fixtures/parser/kakao-settlement.json` | `name`, `amount`, `memo`, `status`, `source_line` | duplicate amount review, sensitive-looking values | Covered by `npm run verify` |
| Transaction list | `fixtures/parser/transaction-list.json` | `date`, `description`, `direction`, `amount`, `balance`, `source_line` | missing date, duplicate amount, sensitive-looking values | Covered by `npm run verify` |

## What to add next

- More Korean settlement variants: mixed spacing, names with initials, partial payment status, and fee memo lines.
- More transaction variants: card approvals, refunds, marketplace payouts, negative balances, and date ranges without years.
- More table variants: copied dashboard tables, receipt-style rows, merged header text, and numeric columns with commas.
- Expected CSV/XLSX snapshots for each fixture.

## Contribution rules

- Use synthetic data only.
- Do not include real names, phone numbers, account numbers, card numbers, bank statements, or KakaoTalk screenshots.
- Keep each fixture small enough for code review.
- Include the expected row count and expected validation issue codes.
- Prefer one fixture per parser edge case so regressions are easy to locate.
