# Feature Review

## Good additions for the next milestone

- Offline OCR asset pack: bundle Korean and English assets so the privacy promise is stronger and demos work without network.
- Crop and preprocessing tools: crop, rotate, contrast, grayscale, binarize, and deskew before OCR.
- Table line editor: draggable row/column guides so users can fix broken structure before parsing.
- Confidence review queue: jump through only low-confidence cells instead of scanning the whole grid.
- Validation presets: settlement total, transaction balance continuity, duplicate amount/date detection, and required column checks.
- Redaction mode: mask phone/account/order/customer identifiers before screenshots are shared in issues.
- Parser fixture suite: synthetic Korean settlement and transaction screenshots with expected CSV outputs.
- Optional local worker: connect img2table/PaddleOCR/Surya for users who need stronger extraction and accept local setup.
- PWA install: offline app shell, local cache, and file-handling shortcuts.
- Export templates: CSV/XLSX profiles for Excel, Google Sheets, Numbers, and accounting import formats.

## Not recommended for the first release

- Cloud OCR by default.
- User accounts.
- Storage sync.
- Real financial-data sample images.
- Broad PDF batch extraction before screenshot/chat workflows are solid.
