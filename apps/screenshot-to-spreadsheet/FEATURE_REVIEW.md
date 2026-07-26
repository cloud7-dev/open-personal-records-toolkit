# Feature Review

## Code complexity audit

- `src/App.tsx` now owns state and workflow orchestration while capture setup, source workspace, and review/export workspace live in focused components.
- `src/lib/parser.ts` is intentionally simple. It uses regex and line heuristics for screenshot tables, Kakao settlement text, and transaction lists. This is not over-engineered, but it needs fixture tests before adding more parsing modes.
- `src/lib/exporters.ts` is the most complex file. The complexity is deliberate: it creates a minimal XLSX file without the vulnerable `xlsx` package. Keep it isolated and tested rather than spreading XLSX logic through the app.
- The docs are now meant to serve different audiences: `README.md` for users, `docs/oss-research*.md` for positioning research, this file for feature/code review, and `PUBLISH.md` for release evidence. Avoid adding more top-level docs unless a new audience truly needs one.

## 한국어 메모

- 현재 구조에서 가장 복잡해 보이는 부분은 XLSX 내보내기입니다. 외부 `xlsx` 패키지의 보안 리스크를 피하려고 직접 최소 OpenXML/ZIP 파일을 만드는 방식이라 복잡하지만 이유가 있는 복잡성입니다.
- 반대로 파서와 검수 로직은 아직 MVP 수준의 단순한 구조입니다. 지금 당장 큰 추상화를 넣기보다, 샘플 이미지와 기대 CSV 결과를 늘려 회귀 테스트를 먼저 만드는 편이 낫습니다.
- 앱 설명은 README 첫 화면과 GitHub repo description에서 해결하고, 커밋 히스토리는 후속 커밋 제목을 의미 있게 쌓는 방식이 안전합니다.

## Good additions for the next milestone

- Offline OCR asset pack is implemented for English/Korean. The next improvement is measuring first-run OCR startup time with local assets.
- Table line editor: draggable row/column guides so users can fix broken structure before parsing.
- Redaction presets are implemented for display masking. The next improvement is a dedicated "copy redacted sample" command for issue reports.
- Optional local worker: connect img2table/PaddleOCR/Surya for users who need stronger extraction and accept local setup.
- PWA install: file-handling shortcuts and stricter OCR asset caching.
- Export templates: CSV/XLSX profiles for Excel, Google Sheets, Numbers, and accounting import formats.

## Implemented in v0.2.0

- Basic image preprocessing controls: center crop, rotate, grayscale, and contrast.
- Confidence review queue for low-confidence cells.
- Validation presets for amount totals, missing dates, duplicate rows, duplicate amounts, and sensitive-looking values.
- Parser fixture suite for table screenshots, Kakao-style settlement, and transaction lists.
- Public docs for demo script, privacy proof, and optional local worker backend planning.

## Implemented in v0.2.1

- Runtime browser QA network proof with disallowed-request failure.
- Six synthetic parser fixtures with expected rows, row counts, CSV headers, and validation issue codes.
- Redaction presets for Basic, Finance, and Share sample display modes.
- Component split for capture setup, source workspace, and review/export workspace.
- PWA app shell and static privacy checks carried forward as public release evidence.

## Implemented in v0.2.2

- Same-origin OCR worker/core/language asset pack.
- OCR runtime configured with local `workerPath`, `corePath`, and `langPath`.
- Asset existence check added to `npm run verify`.
- Browser QA same-origin network proof and OCR asset proof.

## Not recommended for the first release

- Cloud OCR by default.
- User accounts.
- Storage sync.
- Real financial-data sample images.
- Broad PDF batch extraction before screenshot/chat workflows are solid.
