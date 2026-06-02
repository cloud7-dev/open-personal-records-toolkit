# Contributing

Thanks for helping improve Screenshot-to-Spreadsheet.

## Local setup

```bash
npm install
npm run dev
```

## Checks

Run these before opening a pull request:

```bash
npm run build
npm run smoke
```

For browser export and responsive QA on macOS with Chrome installed:

```bash
node scripts/qa-browser.mjs
```

## Sample data policy

Do not commit real screenshots from bank apps, KakaoTalk chats, customer lists, order dashboards, account pages, or private business systems.

Use synthetic fixtures only. If a real-world shape is needed, recreate the structure with fake names, dates, amounts, accounts, and messages.

## Parser contributions

Good parser PRs should include:

- the mode affected
- synthetic input text or image shape
- expected rows/columns
- validation behavior for ambiguous values
- screenshots only when they are synthetic

## Privacy expectations

Features should preserve the local-first default. Avoid server upload paths, telemetry, or third-party model calls unless they are clearly optional and disabled by default.

