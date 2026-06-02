# Publish Checklist

The repository has been published publicly.

- GitHub: https://github.com/cloud7-dev/screenshot-to-spreadsheet
- Visibility: public
- Default branch: `main`
- Initial published commit: `2a3c323 Build local-first screenshot spreadsheet MVP`

## Verified locally

```bash
npm run verify
npm run qa:browser
```

The browser QA writes evidence to `docs/qa-report.json`, `docs/qa-desktop-1440x960.png`, and `docs/qa-mobile-390x840.png`.

## Publish notes

The first `gh repo create` created the public repository, but the initial push was rejected because the active GitHub CLI token did not have `workflow` scope for `.github/workflows/ci.yml`. After refreshing the token with `workflow` scope, `main` was pushed successfully:

```bash
git push -u origin main
```

Recommended GitHub topics:

```text
ocr, spreadsheet, csv, xlsx, table-extraction, screenshot, local-first, privacy-first, pwa, image-to-table, korean
```
