# Screenshot-to-Spreadsheet OSS Research

Date: 2026-06-02

## Executive take

`Screenshot-to-Spreadsheet` has a credible open-source angle if it is positioned as a local-first, privacy-first table capture tool rather than a generic OCR model project. The market already has strong OCR engines and cloud converters, but there is still a practical gap for users who want to paste a screenshot, KakaoTalk settlement message, receipt-like transaction table, or dashboard crop into a browser-local app, review uncertain cells, and export CSV/XLSX without uploading sensitive images.

The strongest wedge is not “highest OCR accuracy.” It is:

- no server upload by default
- paste/crop/review/export in one flow
- Korean and mixed-language everyday data as a first-class use case
- transparent confidence overlays and manual correction
- simple OSS stack that developers can inspect, self-host, and extend

Recommended initial license: Apache-2.0 if model/tooling patent clarity matters; MIT if the goal is maximum adoption simplicity. Given OCR/model-adjacent dependencies, Apache-2.0 is the safer default.

## Competitive landscape

| Tool | Type | Link | What it does well | Gap for this project |
|---|---|---|---|---|
| Microsoft Excel Data from Picture | Commercial built-in feature | https://support.microsoft.com/en-us/office/insert-data-from-picture-3c1bb58d-2c59-4bc0-b04a-a671a6868fd7 | Converts screenshots or image files into Excel tables and includes review/correction flow. | Not OSS, tied to Microsoft 365/Excel UX, and Microsoft’s support page lists supported character sets that exclude Korean. |
| Adobe Acrobat PDF to Excel | Commercial | https://www.adobe.com/acrobat/how-to/pdf-to-excel-xlsx-converter.html | Strong PDF/scanned-PDF workflow; automatic OCR for scanned text when exporting to Excel. | PDF-first, subscription/product-suite oriented, not optimized for quick clipboard screenshots or chat images. |
| Nanonets Image to Excel | Commercial SaaS | https://tools.nanonets.com/image-to-excel | Browser upload, table OCR, Excel output. | Cloud upload model creates friction for financial, personal, business, and chat screenshots. |
| ScreenshotsTo Screenshot to CSV | Commercial/free web tool | https://screenshotsto.com/screenshot-to-csv | Very direct screenshot-to-CSV UX with paste/upload/download. | Web-service positioning; privacy/local processing is not the main differentiator. |
| JPG to Excel | Commercial/free web tool | https://jpg2excel.app/ | Easy image-to-XLSX flow, preview, batch and cloud-file options. | Upload-based; even its own page tells users to avoid sensitive docs if unsure. |
| ImageToSpreadsheet / Lido | Commercial SaaS | https://www.imagetospreadsheet.com/ | Strong positioning for photos, screenshots, scans, handwriting, Excel/Sheets/CSV/JSON export, enterprise security claims. | SaaS trust model; OSS/local-first users may still reject upload and retention. |
| img2table | OSS library | https://github.com/xavctn/img2table | Image/PDF table detection, multiple OCR backends, DataFrame and Excel export, CPU-friendly OpenCV approach. | Library rather than polished local web app; browser/PWA and paste-review-export UX are not its primary product. |
| image-table-ocr | OSS project | https://github.com/eihli/image-table-ocr | Turns table images into CSV; simple, relevant proof of concept. | Older/narrower Python project; not a modern local web product. |
| PaddleOCR / PP-Structure | OSS OCR/document AI | https://github.com/PaddlePaddle/PaddleOCR | Very strong OCR/document parsing ecosystem, multilingual/table recognition, active model updates. | Heavyweight dependency; users still need an approachable UI and privacy-preserving workflow. |
| Surya | OSS OCR/layout/table recognition | https://github.com/datalab-to/surya | OCR, layout, reading order, and table recognition in 90+ languages. | Python/model-centric; not packaged as a focused spreadsheet capture app. |
| Tesseract.js | OSS browser OCR | https://github.com/naptha/tesseract.js | Runs OCR in browser/Node via JavaScript/WebAssembly; 100+ languages. | OCR text alone does not solve table structure, cell confidence, and spreadsheet cleanup. |
| Tabula | OSS PDF tool | https://github.com/tabulapdf/tabula | Local PDF-to-CSV extraction with clear privacy story. | Text-based PDFs only; not screenshot/scanned-image-first. |
| Camelot | OSS PDF library | https://github.com/atlanhq/camelot | PDF table extraction to DataFrame/CSV/Excel-like workflows. | Text-based PDF focus; GitHub repo is archived as of 2025-01-06. |

## User pain still under-served

- Sensitive screenshots: bank/settlement/order/inventory/chat screenshots often contain names, phone numbers, account numbers, or internal pricing. Users hesitate to upload them to random converters.
- Chat-native data: KakaoTalk settlement messages often mix names, amounts, Korean particles, emojis, timestamps, and informal delimiters rather than clean grid tables.
- Review burden: OCR tools produce output, but users need to know which cells are uncertain, what changed after correction, and whether totals still match.
- Korean/mixed-language support: Excel’s official Data from Picture support page lists many Latin-script character sets, but not Korean. This leaves a positioning gap for Korean-first everyday workflows.
- Non-table screenshots: many “tables” are cards, receipts, bank app lists, marketplace rows, or transaction feeds. Generic table OCR often flattens these into unusable text.
- Setup gap in OSS: existing OSS libraries are powerful but developer-oriented. Non-developers need paste/crop/review/export, while developers need a self-hostable, inspectable app.
- Provenance: users need to preserve the source image, crop region, OCR confidence, and correction history for accounting or reconciliation.

## 2-week MVP scope

Goal: a demoable local web app that converts screenshots and chat-like settlement text/images into CSV/XLSX with manual review. No accounts, no cloud backend, no implementation of custom OCR models.

### Week 1: local capture and extraction

- Build a local web app shell: drag-and-drop image, paste from clipboard, local sample images, no network upload.
- Add image preprocessing controls: crop, rotate, deskew hint, contrast toggle, grayscale/binarize preview.
- Integrate one browser-local OCR path first: Tesseract.js for text and bounding boxes, with Korean/English language pack support as a target.
- Add a simple table reconstruction layer: cluster OCR boxes into rows/columns, allow users to adjust split lines.
- Add a “message mode” for KakaoTalk-style settlement text: parse OCR/plain text into `person`, `item/memo`, `amount`, `status` candidates.
- Add editable grid preview with confidence highlighting and raw OCR side panel.

### Week 2: export, demo quality, OSS packaging

- Export CSV and XLSX.
- Add privacy indicators: “processed locally,” network-off demo note, and no telemetry by default.
- Add sample fixtures: clean table screenshot, KakaoTalk settlement mock image, bank/transaction-table mock image with synthetic data.
- Add validation helpers: sum column check, duplicate row warning, amount/date normalization warnings.
- Add README, screenshots/GIF, architecture diagram, roadmap, contribution guide, and issue templates.
- Add a browser-based demo path and a self-host/dev path.
- Optional stretch: local Python worker mode using img2table/PaddleOCR for users who want higher accuracy and accept local model setup.

Out of scope for MVP:

- cloud OCR
- server-side hosted uploads
- handwritten table guarantees
- arbitrary PDF batch processing
- perfect merged-cell reconstruction
- automated accounting/legal-grade validation

## README positioning

First paragraph draft:

> Screenshot-to-Spreadsheet is a local-first web app for turning screenshots, chat settlement messages, and transaction-table images into editable CSV/XLSX files without uploading your data to a server. Paste or drop an image, review OCR confidence cell by cell, fix uncertain values, and export a spreadsheet you can open in Excel, Google Sheets, or Numbers.

Suggested tagline:

> Private screenshot OCR for spreadsheet people.

README structure:

- Problem: “The table is visible, but the data is trapped in an image.”
- Privacy promise: local processing by default, no upload, no telemetry.
- Demo GIF: paste screenshot -> crop -> OCR -> review -> export XLSX.
- Modes: table screenshot, KakaoTalk settlement, transaction list.
- Accuracy expectations: best on sharp screenshots; always review financial values.
- Architecture: browser OCR path plus optional local worker path.
- Roadmap: PWA, more OCR backends, Korean presets, redaction, batch mode.

## Demo scenario

### Scenario A: capture image to spreadsheet

1. User copies a screenshot of a product comparison, inventory grid, or dashboard table.
2. Opens local app at `localhost` or installed PWA.
3. Presses `Cmd/Ctrl+V` to paste the image.
4. App shows the image locally with crop handles and detected row/column lines.
5. User clicks “Extract.”
6. App shows editable grid with low-confidence cells highlighted.
7. User fixes one header and one misread number.
8. User exports CSV/XLSX.

Demo proof line:

> Network panel shows no image upload; output opens as real spreadsheet cells.

### Scenario B: KakaoTalk settlement message to table

Input: screenshot or pasted OCR text from a KakaoTalk 정산 message containing participant names, item descriptions, and amounts.

Flow:

1. User selects “Settlement message” mode.
2. App OCRs the screenshot or accepts pasted text.
3. Parser detects names, amounts, paid/unpaid markers, and memo lines.
4. App proposes columns: `name`, `amount`, `memo`, `status`, `source_line`.
5. User reviews names/amounts, fixes ambiguous `0/O` or comma issues.
6. App validates total amount and exports `settlement.csv` / `settlement.xlsx`.

Important: use synthetic demo data only. Do not include real KakaoTalk screenshots in the public repo.

### Scenario C: transaction-table image to spreadsheet

Input: bank/commerce/marketplace transaction image with date, merchant/item, debit/credit, balance/status.

Flow:

1. User drops a cropped transaction-list image.
2. App masks likely sensitive tokens in preview by default, such as long account-like digit runs.
3. OCR extracts rows and columns.
4. App normalizes dates and currency amounts.
5. App flags suspicious cells: low confidence, negative/positive ambiguity, missing date, duplicated amount.
6. User exports XLSX with two sheets: `data` and `review_log`.

## Recommended GitHub topics

`ocr`, `spreadsheet`, `csv`, `xlsx`, `table-extraction`, `screenshot`, `local-first`, `privacy-first`, `pwa`, `tesseract`, `tesseract-js`, `webassembly`, `korean`, `data-entry`, `document-ai`, `image-to-table`, `excel`, `react`, `typescript`

Keep topics under GitHub’s limit and prioritize:

`ocr`, `spreadsheet`, `csv`, `xlsx`, `table-extraction`, `screenshot`, `local-first`, `privacy-first`, `pwa`, `image-to-table`, `korean`

## Launch and community channels

- Hacker News Show HN: https://news.ycombinator.com/show
- GitHub Trending/topics via strong README and GIF: https://github.com/trending
- Reddit r/selfhosted: https://www.reddit.com/r/selfhosted/ - privacy/local-first angle.
- Reddit r/opensource: https://www.reddit.com/r/opensource/ - OSS launch and contributor feedback.
- Reddit r/dataengineering: https://www.reddit.com/r/dataengineering/ - table extraction pain, but avoid overclaiming.
- Reddit r/excel: https://www.reddit.com/r/excel/ - practical “screenshots to workbook” workflow; follow self-promo rules.
- Reddit r/Korean or Korean developer/data communities only if Korean OCR support is real, not just planned.
- Product Hunt: https://www.producthunt.com/ - works if there is a polished demo GIF and hosted static app.
- AlternativeTo: https://alternativeto.net/ - list as local/open-source alternative to image-to-Excel tools.
- OSS directories/newsletters: Awesome Selfhosted, Awesome OCR, OpenAlternative, LibHunt.
- Korean launch: Disquiet https://disquiet.io/ and OKKY https://okky.kr/ once Korean samples are strong.

Launch copy should lead with privacy and immediacy:

> Paste a screenshot. Fix highlighted cells. Export XLSX. No upload.

## OpenAI Codex for OSS fit

Current fit: low to medium if submitted immediately as a brand-new repo.

Reasoning: the current OpenAI Codex for Open Source form says it supports maintainers behind active open-source projects and reviews signals like repository usage, ecosystem importance, and active maintenance. A new project without users, stars, issues, releases, or downstream adoption will not yet have strong evidence.

Fit after traction: medium to high if the repo gains real usage and maintainer workload.

What would make the application credible:

- public repo with meaningful stars/downloads or visible usage by finance/admin/data-entry users
- active issue triage around OCR/language/backends
- PR review burden from community-contributed parsers or OCR backends
- release workflow for browser app, PWA, and optional local worker
- security-sensitive OSS value: local-first processing for sensitive screenshots
- Codex use case: PR review, fixture generation, regression tests for OCR parsers, release notes, security review, parser improvements

Suggested application framing after traction:

> Screenshot-to-Spreadsheet is an active local-first OCR/spreadsheet OSS project that helps users convert sensitive screenshots and chat/transaction images into CSV/XLSX without server upload. Codex credits would support maintainer automation, parser regression tests, PR review, fixture anonymization checks, and release workflows across browser and local-worker backends.

## Risks and differentiation strategy

### OCR accuracy risk

Risks:

- OCR errors on financial amounts, dates, IDs, Korean names, and compressed chat screenshots.
- Table reconstruction breaks on merged cells, card layouts, wrapped text, and missing grid lines.
- Browser-local OCR may be slower or less accurate than cloud models.

Mitigation:

- Do not claim “accounting-ready” output.
- Highlight uncertain cells and require review for amounts/dates/IDs.
- Add validation rules: totals, duplicate rows, currency/date normalization, missing columns.
- Ship synthetic benchmark fixtures and regression snapshots.
- Support pluggable backends: Tesseract.js for zero-install local browser path; optional local worker for img2table/PaddleOCR/Surya later.

Differentiation:

- “Trustworthy review UX” instead of black-box extraction.
- Confidence overlays and correction log as product features.

### Sensitive information risk

Risks:

- Screenshots may include account numbers, phone numbers, customer names, addresses, internal prices, or personal chat data.
- Public demo data could accidentally include real sensitive content.
- Browser dependencies/CDNs can undermine privacy claims.

Mitigation:

- No upload by default; no telemetry by default.
- Bundle OCR assets locally for offline/PWA mode.
- Add sample-data policy: only synthetic screenshots in repo.
- Add optional redaction preview for long digit strings, phone-like patterns, and account-like tokens.
- Add visible “network status / local mode” indicator.
- Document exactly what leaves the device. Ideally: nothing after initial app load.

Differentiation:

- Many converters sell security after upload; this project avoids upload as the default architecture.

### Language support risk

Risks:

- Korean OCR quality varies by engine and screenshot style.
- Mixed Korean/English/numbers/currency is harder than clean Latin tables.
- Browser bundle size grows with language packs.

Mitigation:

- Start with Korean+English presets and document limitations.
- Cache language packs for PWA/offline use.
- Use domain-specific post-processing: KRW amounts, Korean date formats, common settlement words, bank/commerce status words.
- Add opt-in local worker backends for higher-quality Korean/table recognition.

Differentiation:

- Microsoft’s Data from Picture language list does not include Korean on its support page, so “Korean everyday screenshots, locally” is a real wedge if the implementation proves it.

## Build/no-build recommendation

Proceed to MVP only if the project commits to a narrow product promise:

> local-first screenshot/chat/table image to reviewed CSV/XLSX

Do not start by building a broad OCR platform. Use existing OCR engines, focus on the review grid, local privacy, sample demos, and clear documentation. That is the part most likely to earn GitHub stars because developers can immediately understand, run, and trust it.

## Source links

- OpenAI Codex for Open Source: https://openai.com/form/codex-for-oss/
- Microsoft Excel Data from Picture: https://support.microsoft.com/en-us/office/insert-data-from-picture-3c1bb58d-2c59-4bc0-b04a-a671a6868fd7
- Adobe Acrobat PDF to Excel: https://www.adobe.com/acrobat/how-to/pdf-to-excel-xlsx-converter.html
- Nanonets Image to Excel: https://tools.nanonets.com/image-to-excel
- ScreenshotsTo Screenshot to CSV: https://screenshotsto.com/screenshot-to-csv
- JPG to Excel: https://jpg2excel.app/
- ImageToSpreadsheet / Lido: https://www.imagetospreadsheet.com/
- img2table: https://github.com/xavctn/img2table
- image-table-ocr: https://github.com/eihli/image-table-ocr
- PaddleOCR: https://github.com/PaddlePaddle/PaddleOCR
- Surya: https://github.com/datalab-to/surya
- Tesseract.js: https://github.com/naptha/tesseract.js
- Tabula: https://github.com/tabulapdf/tabula
- Camelot: https://github.com/atlanhq/camelot
