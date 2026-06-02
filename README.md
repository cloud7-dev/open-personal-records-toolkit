# Screenshot-to-Spreadsheet

Screenshot-to-Spreadsheet is a local-first web app for turning screenshots, chat settlement messages, and transaction-table images into editable CSV/XLSX files without uploading your data to a server. Paste or drop an image, review OCR confidence cell by cell, fix uncertain values, and export a spreadsheet you can open in Excel, Google Sheets, or Numbers.

한국어 요약: Screenshot-to-Spreadsheet는 캡처 이미지, 카톡 정산 메시지, 거래표 이미지를 브라우저 안에서 OCR로 읽고 검수 가능한 표로 바꾼 뒤 CSV/XLSX로 내보내는 로컬 우선 웹앱입니다. 앱 서버로 이미지를 업로드하지 않는 것을 기본 원칙으로 삼고, 사용자는 낮은 신뢰도 셀과 민감해 보이는 숫자를 확인한 뒤 Excel, Google Sheets, Numbers에서 열 수 있는 파일로 저장할 수 있습니다.

![Desktop QA screenshot](docs/qa-desktop-1440x960.png)

## Current MVP

- Paste or drag-drop an image into the browser.
- Run browser OCR with Tesseract.js.
- Parse plain/OCR text in three modes: table screenshot, Kakao-style settlement, and transaction list.
- Review extracted data in an editable grid.
- Highlight low-confidence and sensitive-looking cells.
- Export CSV and XLSX, including a `review_log` sheet for XLSX.
- Use synthetic sample data only; no real chat, bank, or account screenshots are included.
- Switch the app UI between Korean and English.

## Privacy model

The app is designed around local-first processing. Images are kept in the current browser session and export files are generated locally. The MVP does not send image data to an application server.

Note: Tesseract.js may fetch OCR engine/language assets depending on browser cache and deployment configuration. The image itself is not uploaded by this app. A future release should bundle/cache language assets for stricter offline PWA use.

## Design notes

The MVP intentionally keeps the architecture small: one React screen, focused parser utilities, local OCR, local validation, and local CSV/XLSX export. The only unusually low-level part is XLSX generation. It writes a minimal OpenXML workbook and ZIP container directly so the project can avoid adding a vulnerable spreadsheet dependency while still supporting Excel-compatible export.

Korean mode is a UI language switch, not just an OCR setting. OCR language remains selectable separately because a Korean user may still need English-only screenshots or mixed Korean/English data.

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
