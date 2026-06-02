# Security Policy

## Supported versions

The project is pre-1.0. Security fixes target the latest `main` branch.

## Reporting a vulnerability

Until a dedicated security contact is available, open a GitHub issue with a high-level description only. Do not include private screenshots, account numbers, phone numbers, access tokens, customer lists, or other sensitive data.

If the issue requires examples, use synthetic data that preserves the layout shape without exposing real values.

## Privacy model

The app is local-first by default:

- image files are loaded into the browser session
- CSV/XLSX files are generated locally
- no application server upload path is implemented
- telemetry is not implemented

OCR engine and language assets may be fetched by Tesseract.js depending on deployment and cache state. The image itself is not uploaded by this app. A stricter offline PWA asset strategy is planned.

## Sensitive data handling

Please do not upload or attach real:

- bank or card transaction screenshots
- KakaoTalk/private chat screenshots
- account numbers or phone numbers
- customer/order dashboards
- business pricing sheets
- IDs, passwords, API keys, or tokens

