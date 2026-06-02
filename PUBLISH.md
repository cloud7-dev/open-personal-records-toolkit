# Publish Checklist

The local repository is ready to publish, but GitHub upload requires a valid authenticated `gh` session and explicit approval to make the repository public.

## Verified locally

```bash
npm run build
npm run smoke
node scripts/qa-browser.mjs
```

The browser QA writes evidence to `docs/qa-report.json`, `docs/qa-desktop-1440x960.png`, and `docs/qa-mobile-390x840.png`.

## Publish command

After `gh auth status` reports a valid account, publish with:

```bash
gh repo create screenshot-to-spreadsheet --public --source=. --remote=origin --push
```

Recommended GitHub topics:

```text
ocr, spreadsheet, csv, xlsx, table-extraction, screenshot, local-first, privacy-first, pwa, image-to-table, korean
```

## Current blocker

`gh auth status` reported invalid tokens for the configured GitHub accounts. Re-authenticate first:

```bash
gh auth login -h github.com
```
