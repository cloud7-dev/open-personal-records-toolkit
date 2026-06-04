# Codex for OSS Fit

Screenshot-to-Spreadsheet is a strong fit for OpenAI Codex for OSS because the project has a clear public-good surface: it helps people convert private screenshots, settlement messages, and transaction tables into spreadsheets without uploading sensitive images to a server.

## Why Codex helps this project

- Parser coverage needs many small, reviewable pull requests across Korean and English data shapes.
- Synthetic fixtures must be generated, checked, and kept free of real personal data.
- OCR and preprocessing changes need careful regression review because accuracy gains can create privacy or trust regressions.
- CSV/XLSX export needs release QA across spreadsheet apps.
- Security review matters because the project handles screenshots that can contain names, phone-like values, account-like numbers, private prices, and transaction history.

## Current OSS signals

- Apache-2.0 license.
- Public roadmap with an 8-week product direction.
- CI runs build, smoke tests, fixture regression, and browser QA.
- Synthetic parser fixtures cover table screenshots, Kakao-style settlement text, and transaction lists.
- QA evidence includes desktop and mobile screenshots plus CSV/XLSX export checks.
- `npm run verify` includes a privacy check that blocks upload/telemetry-style browser APIs from app code.
- `npm run qa:browser` records runtime network proof and fails on disallowed upload-like requests.
- OCR worker, core WASM, and English/Korean language data are served from same-origin app assets.
- Parser benchmark coverage includes 6 synthetic scenarios with expected rows, row counts, CSV headers, and validation issue codes.
- A production web app manifest and service worker provide the first offline/PWA app-shell path.
- GitHub issues, labels, release notes, contribution guide, security policy, and Discussions are prepared for public participation.

## High-leverage Codex tasks

- Review parser pull requests for edge cases and fixture quality.
- Generate additional synthetic fixtures for settlement, receipts, statements, invoices, marketplace sales, and dashboard tables.
- Check that new OCR/preprocessing code does not introduce network upload paths or telemetry.
- Expand privacy checks into browser-level network assertions for release QA.
- Draft release QA checklists and summarize browser QA evidence.
- Help maintain issue triage by classifying reports into OCR, parser, export, privacy, docs, or roadmap work.

## Boundaries

The project should keep the core app local-first and privacy-first. Cloud OCR, hosted file upload, accounts, real bank screenshots, and real KakaoTalk screenshots are intentionally out of scope for the default product.
