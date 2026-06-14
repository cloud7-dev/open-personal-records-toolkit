# ReadyBinder / Family Emergency Binder

ReadyBinder is a local-first encrypted emergency vault for families who need one offline place to organize emergency documents, medical notes, insurance references, contacts, account recovery hints, and small attachments without uploading private household data to a server.

ReadyBinder는 비상 문서, 의료 메모, 보험 참고 정보, 연락처, 계정 복구 힌트, 작은 첨부파일을 서버 업로드 없이 하나의 오프라인 암호화 vault로 정리하는 가족용 오픈소스 도구입니다. repo/package slug는 호환성을 위해 `family-emergency-binder`를 유지합니다.

## What It Does / 주요 기능

- Create or unlock a local encrypted vault / 로컬 암호화 vault 생성 또는 열기
- Import and download encrypted `.emergencyvault.json` files / 암호화된 `.emergencyvault.json` 파일 가져오기 및 다운로드
- Track readiness across documents, medical info, insurance, contacts, and recovery hints / 중요 문서, 의료, 보험, 비상 연락처, 복구 힌트 준비 상태 추적
- Use guided setup and readiness actions to fill missing, stale, duplicate, and backup gaps / guided setup과 readiness action으로 누락, 오래됨, 중복, 백업 빈틈 처리
- Add records with sensitivity levels: safe to print, trusted family, full vault only / 출력 가능, 신뢰 가족, 전체 vault 전용 민감도 지정
- Add structured category fields for documents, medical, insurance, contacts, and recovery records / 문서, 의료, 보험, 연락처, 복구 기록에 구조화 필드 입력
- Edit existing records and their structured fields inline / 기존 기록과 구조화 필드를 카드 안에서 수정
- Mark records reviewed and track stale or expired entries / 기록 검토 완료 표시와 오래되거나 만료된 항목 추적
- Attach small encrypted files to records: PDF, PNG, JPG, WebP, and TXT / PDF, PNG, JPG, WebP, TXT 소형 파일을 기록에 암호화 첨부
- Preview TXT, image, and PDF attachments while the vault is unlocked / vault가 열린 상태에서 TXT, 이미지, PDF 첨부파일 미리보기
- Download or remove attachments after unlocking the vault / vault를 연 뒤 첨부파일 다운로드 또는 제거
- Delete records and automatically prune unused attachments / 기록 삭제와 미사용 첨부파일 자동 정리
- Backup-before-import assistant to avoid replacing a vault without a current copy / 현재 사본 없이 vault를 교체하지 않도록 돕는 백업 우선 가져오기
- Verify an encrypted backup file without replacing the current vault / 현재 vault를 교체하지 않고 암호화 백업 파일 검증
- Preview, print, and download a redacted emergency packet / 가려진 비상 패킷 미리보기, 인쇄, 다운로드
- Download a recovery worksheet without exposing the passphrase / passphrase를 노출하지 않는 복구 안내서 다운로드
- Search and filter records by category and sensitivity / 카테고리와 민감도 기준으로 기록 검색 및 필터
- Switch UI language across eight locales / 8개 언어 UI 전환
- Install-ready PWA manifest and offline service worker / PWA manifest와 오프라인 service worker 포함

## Attachments and preview / 첨부파일과 미리보기

Schema v3 stores attachments inside the same encrypted vault JSON as base64 data with SHA-256 checksums. / schema v3는 첨부파일을 SHA-256 checksum과 함께 같은 암호화 vault JSON 안에 base64 데이터로 저장합니다.

- Allowed types: PDF, PNG, JPG/JPEG, WebP, TXT / 허용 타입: PDF, PNG, JPG/JPEG, WebP, TXT
- Limit: 5MB per file, 20MB total attachment data per vault / 제한: 파일당 5MB, vault 전체 첨부 20MB
- Preview support: TXT escaped text, PNG/JPG/WebP thumbnails, PDF browser preview when supported / 미리보기 지원: TXT escaped text, PNG/JPG/WebP 썸네일, 브라우저가 지원하는 PDF 미리보기
- TXT previews are capped at 64KB / TXT 미리보기는 64KB까지만 표시됩니다
- Trusted and full-vault attachment previews require an explicit reveal click / 신뢰 가족 및 전체 vault 첨부파일은 명시적으로 열어야 미리보기가 표시됩니다
- Redacted emergency packets show attachment names and sizes only. Raw attachment data is never included in the printable packet. / 가려진 비상 패킷에는 첨부 파일명과 크기만 표시되며 원문 데이터는 포함되지 않습니다.
- Attachment downloads are available only while the vault is unlocked. / 첨부파일 다운로드는 vault가 열린 상태에서만 가능합니다.
- v1/v2 vault imports are migrated in memory and exported as v3 on the next save or download. / v1/v2 vault는 메모리에서 v3로 변환되고 다음 저장 또는 다운로드부터 v3로 내보냅니다.

## Schema v3 / Schema v3

Schema v3 keeps the v2 record and attachment fields, then adds structured record foundations:

- `records[].fields` for category details such as document location, medical provider, insurance type, contact priority, and recovery location.
- `records[].fields.lastReviewedAt` for the v0.6 review workflow.
- `vault.backup.lastVerifiedAt` for backup verification.
- `attachments[].checksumSha256` computed from decoded attachment bytes.

## Structured records and readiness / 구조화 기록과 준비도

ReadyBinder uses structured fields to calculate readiness instead of relying only on manual checklist status. / ReadyBinder는 수동 체크리스트 상태만 보지 않고 구조화 필드를 기준으로 준비도를 계산합니다.

- Documents need a title plus a detail or location.
- Medical records need a provider or emergency note.
- Insurance records need provider and policy type.
- Contacts need name, relationship, and contact hint.
- Recovery records need service and recovery location.
- Records older than 90 days without review are marked as needs review, and expired document or insurance dates are marked stale.

## Supported Languages / 지원 언어

`ko`, `en`, `ja`, `zh-Hans`, `de`, `fr`, `it`, `hi`

## Quick Start / 빠른 시작

Open the app directly:

```sh
open index.html
```

Or run a local static server:

```sh
npm run serve
```

Then open `http://127.0.0.1:8765/`.

## Development / 개발

The first MVP is dependency-free. / 첫 MVP는 의존성 없이 동작합니다.

```sh
npm test
```

Optional browser QA on macOS with Google Chrome:

```sh
npm run qa:browser
node scripts/qa-headless.js --mobile
npm run security:test
```

## v1.2 supported flows / v1.2 지원 흐름

- Start an empty vault with category quick actions for documents, medical, insurance, contacts, and recovery records.
- Create or unlock a local vault, seed demo data, add TXT attachment, save encrypted locally, lock, and import again.
- Add structured category fields, search by those fields, and mark a record reviewed.
- Edit a structured record, cancel without saving, and change category-specific fields safely.
- Preview a TXT attachment and keep preview data out of redacted packets.
- Download an unlocked attachment and verify restored file contents.
- Remove an attachment from a record, delete a record, and prune unreferenced attachments.
- Show backup-before-import guidance before replacing an existing vault.
- Verify a downloaded encrypted backup without replacing the current vault.
- Reject wrong-passphrase import without replacing the current vault.
- Search records, filter by category, filter by sensitivity, and use sidebar category navigation.
- Reset filters when a search/filter combination has no matching records.
- Mark review reminder dates and show stale reminder alerts.
- Detect duplicate attachment groups by checksum and show warnings in dashboard/recovery views.
- Show readiness actions for missing categories, stale or expired records, duplicate attachments, and backup follow-up.
- Show the next backup action in the backup check panel.
- Render offline app shell from service worker cache `family-emergency-binder-v12`.
- Keep redacted packet output free of attachment raw data and `dataBase64`.

## v1.2 limitations / v1.2 제한

- This v1.2 release has not had an external security audit.
- Attachments are stored as base64 inside one encrypted vault JSON, so this is not designed for large files.
- Cloud sync, OCR, ZIP export, Argon2id, external audit, large-file vaults, drag-and-drop, and repo rename are unsupported in v1.2.
- PDF preview depends on browser support and can fall back to download/open behavior.
- Browser local storage and downloads are still the user's backup responsibility.

## Security test scope / 보안 테스트 범위

`npm run security:test` loads the app in headless Chrome and checks corrupt attachment base64 rejection, decoded size mismatch rejection, checksum mismatch rejection, negative and excessive metadata rejection, decoded 20MB total limit enforcement, unsafe filename normalization, encrypted invalid-vault import rejection, v2-to-v3 migration, structured field rendering, and XSS payloads rendered as text in records, fields, and TXT previews.

Backup verification decrypts a selected encrypted vault with the current passphrase, reports the decoded vault summary, and never replaces the current unlocked vault. / 백업 검증은 선택한 암호화 vault를 현재 passphrase로 복호화해 요약을 표시하며 현재 열려 있는 vault를 교체하지 않습니다.

## Translation contributions / 번역 기여

The app keeps UI strings in `app.js` and currently supports `ko`, `en`, `ja`, `zh-Hans`, `de`, `fr`, `it`, and `hi`. New UI strings should be added to English first, then mirrored across supported locales before release. / 앱 UI 문자열은 `app.js`에 있으며 현재 `ko`, `en`, `ja`, `zh-Hans`, `de`, `fr`, `it`, `hi`를 지원합니다. 새 UI 문자열은 영어에 먼저 추가한 뒤 릴리즈 전에 지원 언어 전체에 반영해야 합니다.

## Security Model / 보안 모델

This is a stable local-first v1.2 release, but not a security-audited vault. Avoid catastrophic secrets. / 이 버전은 local-first v1.2 안정 릴리즈이지만 보안 감사를 마친 vault는 아닙니다. 치명적인 원문 secret 저장은 피하세요.

Current defaults:

- No server upload / 서버 업로드 없음
- Browser WebCrypto / 브라우저 WebCrypto 사용
- PBKDF2-SHA256 with 250,000 iterations / PBKDF2-SHA256 250,000회 반복
- AES-GCM-256 vault encryption / AES-GCM-256 vault 암호화
- Decrypted data kept in memory while unlocked / 열린 상태의 복호화 데이터는 메모리 중심 유지

Avoid storing raw passwords, seed phrases, private keys, or full national ID numbers. / 원문 비밀번호, seed phrase, private key, 전체 식별번호 저장은 피하세요.

Attachments can contain more sensitive data than text hints. Keep scans small, redacted where possible, and backed up separately before relying on this MVP. / 첨부파일은 텍스트 힌트보다 더 민감한 정보를 담을 수 있습니다. 이 MVP에 의존하기 전 스캔본은 작게 유지하고 가능하면 가린 뒤 별도 백업하세요.

Structured fields can also contain sensitive household metadata. Keep policy numbers, account identifiers, contact details, and recovery locations as hints unless the full vault audience is intentionally trusted. / 구조화 필드도 민감한 가정 메타데이터가 될 수 있습니다. 증권번호, 계정 식별자, 연락처, 복구 위치는 전체 vault 열람자를 신뢰할 때가 아니라면 힌트 형태로 유지하세요.

See [SECURITY.md](./SECURITY.md), [docs/en/security.md](./docs/en/security.md), and [docs/ko/security.md](./docs/ko/security.md).

## Roadmap / 로드맵

- Argon2id support where practical / 가능한 환경에서 Argon2id 지원
- Optional backup-before-migrate export copy / 선택형 migration 전 백업 사본
- Translation contribution files and glossary / 번역 기여 파일과 용어집
- Accessibility refinements for all supported languages / 지원 언어 전체 접근성 개선
- External security review / 외부 보안 리뷰

## GitHub Topics / 추천 토픽

`readybinder`, `emergency-binder`, `emergency-vault`, `family-emergency-binder`, `digital-vault`, `encrypted-vault`, `encrypted-attachments`, `attachment-preview`, `offline-vault`, `structured-vault`, `emergency-preparedness`, `local-first`, `privacy-first`, `offline-first`, `pwa`, `personal-data`, `preparedness`, `secure-notes`, `document-management`, `password-recovery`, `open-source`

## License / 라이선스

Apache-2.0
