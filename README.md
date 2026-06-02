# Screenshot-to-Spreadsheet

Screenshot-to-Spreadsheet is a local-first web app for turning screenshots, chat settlement messages, and transaction-table images into editable CSV/XLSX files without uploading your data to a server. Paste or drop an image, review OCR confidence cell by cell, fix uncertain values, and export a spreadsheet you can open in Excel, Google Sheets, or Numbers.

![Desktop QA screenshot](docs/qa-desktop-1440x960.png)

## Current MVP

- Paste or drag-drop an image into the browser.
- Run browser OCR with Tesseract.js.
- Parse plain/OCR text in three modes: table screenshot, Kakao-style settlement, and transaction list.
- Review extracted data in an editable grid.
- Highlight low-confidence and sensitive-looking cells.
- Export CSV and XLSX, including a `review_log` sheet for XLSX.
- Use synthetic sample data only; no real chat, bank, or account screenshots are included.

## Privacy model

The app is designed around local-first processing. Images are kept in the current browser session and export files are generated locally. The MVP does not send image data to an application server.

Note: Tesseract.js may fetch OCR engine/language assets depending on browser cache and deployment configuration. The image itself is not uploaded by this app. A future release should bundle/cache language assets for stricter offline PWA use.

## Development

```bash
npm install
npm run dev
```

Build and smoke test:

```bash
npm run verify
```

Browser QA on macOS with Chrome installed:

```bash
npm run qa:browser
```

## Roadmap

- Bundle Korean/English OCR assets for offline PWA mode.
- Add crop handles, deskew, and image preprocessing controls.
- Add pluggable local backends for img2table, PaddleOCR, or Surya.
- Add parser regression fixtures for Korean settlement and transaction screenshots.
- Add redaction presets for phone, account, order, and customer identifiers.
- Add batch mode for multiple screenshots.

## Research and QA

- [OSS positioning research](docs/oss-research.md)
- [한국어 리서치](docs/oss-research-ko.md)
- [Desktop QA screenshot](docs/qa-desktop-1440x960.png)
- [Mobile QA screenshot](docs/qa-mobile-390x840.png)
- [Automated QA report](docs/qa-report.json)
- [Feature review](FEATURE_REVIEW.md)
- [Publish checklist](PUBLISH.md)

## Contributing and security

- [Contributing guide](CONTRIBUTING.md)
- [Security policy](SECURITY.md)
- [Code of conduct](CODE_OF_CONDUCT.md)

## Recommended GitHub topics

`ocr`, `spreadsheet`, `csv`, `xlsx`, `table-extraction`, `screenshot`, `local-first`, `privacy-first`, `pwa`, `image-to-table`, `korean`

## License

Apache-2.0
