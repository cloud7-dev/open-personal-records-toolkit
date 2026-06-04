# Changelog

## v0.2.1

### Trust and demo hardening

- Added runtime network proof to browser QA so disallowed external/blob/data requests fail the demo check.
- Expanded parser benchmark coverage from 3 to 6 synthetic fixtures, including partial Kakao payments, fee memo rows, refunds, missing-year dates, and merged-header table text.
- Added fixture metadata checks for expected row count and CSV header.
- Added redaction presets for Basic, Finance, and Share sample display modes while keeping CSV/XLSX exports based on the original reviewed grid.
- Split the main React screen into capture setup, source workspace, and review/export workspace components.

### Release evidence

- Updated v0.2.1 release evidence around unified review workspace, PWA app shell, privacy checks, CI action updates, browser QA screenshots, and benchmark fixtures.

## v0.2.0

### Product

- Added browser-local image preprocessing controls: center crop, rotation, grayscale, and contrast.
- Added a low-confidence review queue for faster manual correction.
- Strengthened validation warnings for amount totals, missing dates, duplicate rows, duplicate amounts, and sensitive-looking numbers.
- Improved transaction parsing so date and phone-like numbers are not treated as transaction amounts.
- Kept Korean/English UI switching separate from OCR language selection.

### OSS and QA

- Added synthetic parser fixtures for table screenshots, Kakao-style settlement messages, and transaction lists.
- Reworked `npm run smoke` into parser/validation regression coverage using the real source modules.
- Updated CI to run the official `npm run verify` path.
- Added public demo, privacy proof, and optional local worker backend documentation.
- Standardized the Apache-2.0 license text for GitHub license detection.

### Privacy

- Public fixtures remain synthetic.
- No application server upload path, telemetry, account system, or cloud OCR path is implemented.
- Tesseract.js OCR assets may still be fetched by the browser depending on cache/deployment state; offline/PWA asset caching remains on the roadmap.
