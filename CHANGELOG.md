# Changelog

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
