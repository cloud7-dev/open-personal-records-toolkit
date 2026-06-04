# Publish Checklist

The repository has been published publicly.

- GitHub: https://github.com/cloud7-dev/screenshot-to-spreadsheet
- Visibility: public
- Default branch: `main`
- Initial published commit: `2a3c323 Build local-first screenshot spreadsheet MVP`
- Current release target: `v0.2.2`

## Verified locally

```bash
npm run verify
npm run qa:browser
```

The browser QA writes evidence to `docs/qa-report.json`, `docs/qa-desktop-1440x960.png`, and `docs/qa-mobile-390x840.png`.

## v0.2.0 public signals

Before or during release:

- Apache-2.0 license is recognized by GitHub.
- Discussions are enabled.
- Labels exist for `good first issue`, `help wanted`, `privacy`, `parser`, `ocr`, `roadmap`, and `release`.
- Roadmap issues exist for weeks 1-8.
- `CHANGELOG.md` contains v0.2.0 notes.
- README links demo script, privacy proof, and local worker backend plan.
- CI runs `npm run verify`.

## v0.2.1 release evidence draft

- Unified review workspace evidence is captured in `docs/qa-desktop-1440x960.png` and `docs/qa-mobile-390x840.png`.
- Browser QA records runtime network proof in `docs/qa-report.json`.
- `npm run verify` includes build, parser fixture smoke tests, and static privacy checks.
- Parser fixtures cover 6 synthetic scenarios, including partial settlement, fee memo, refund, missing-year date, and merged-header table cases.
- Redaction presets support Basic, Finance, and Share sample display modes without changing CSV/XLSX export data.
- PWA shell files are included in production builds: `manifest.webmanifest`, `pwa-icon.svg`, and `sw.js`.
- CI uses `actions/checkout@v6` and `actions/setup-node@v6`.

## v0.2.2 release evidence draft

- OCR runtime uses same-origin asset paths for `worker.min.js`, Tesseract core WASM files, and English/Korean traineddata.
- `npm run ocr:assets` syncs the public OCR asset pack from installed packages and language data sources.
- `npm run verify` starts with `npm run ocr:assets:check`.
- Browser QA records `ocrAssetProof` in `docs/qa-report.json`.
- Runtime network proof rejects CDN, blob, and data requests during the demo flow.
- Roadmap issues for preprocessing and redaction presets are closed as implemented.

## Publish notes

The first `gh repo create` created the public repository, but the initial push was rejected because the active GitHub CLI token did not have `workflow` scope for `.github/workflows/ci.yml`. After refreshing the token with `workflow` scope, `main` was pushed successfully:

```bash
git push -u origin main
```

Recommended GitHub topics:

```text
ocr, spreadsheet, csv, xlsx, table-extraction, screenshot, local-first, privacy-first, pwa, image-to-table, korean
```
