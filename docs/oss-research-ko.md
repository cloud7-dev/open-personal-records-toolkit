# Screenshot-to-Spreadsheet OSS 리서치

작성일: 2026-06-02

## 핵심 결론

`Screenshot-to-Spreadsheet`는 단순 OCR 프로젝트로 접근하면 경쟁이 어렵지만, **로컬 우선(local-first), 프라이버시 우선(privacy-first) 표 캡처 도구**로 포지셔닝하면 오픈소스 제품으로 충분히 가능성이 있습니다.

이미 OCR 엔진과 클라우드 변환 서비스는 많습니다. 하지만 사용자가 실제로 겪는 문제는 “OCR이 가능한가?”보다 “민감한 이미지를 업로드하지 않고, 캡처/카톡 정산/거래내역 이미지를 빠르게 표로 만들고, 틀린 셀만 검수해서 CSV/XLSX로 내보낼 수 있는가?”에 가깝습니다.

가장 강한 차별점은 다음입니다.

- 서버 업로드 없음
- 브라우저/로컬에서 처리
- 이미지 붙여넣기 -> 자르기 -> OCR -> 셀 검수 -> CSV/XLSX export
- 한국어와 숫자/금액/거래내역 혼합 데이터 지원
- 신뢰도 낮은 셀을 표시하고 사용자가 직접 고칠 수 있는 검수 UI
- 개발자가 직접 확인하고 self-host 할 수 있는 오픈소스 구조

라이선스는 초기에는 `Apache-2.0`을 추천합니다. OCR/model 관련 의존성과 특허 방어 조항을 고려하면 `MIT`보다 약간 더 안전합니다. 최대한 단순한 채택을 원하면 `MIT`도 후보가 될 수 있습니다.

## 경쟁 도구 비교

| 도구 | 유형 | 링크 | 강점 | 이 프로젝트가 노릴 빈틈 |
|---|---|---|---|---|
| Microsoft Excel Data from Picture | 상용/Excel 내장 기능 | https://support.microsoft.com/en-us/office/insert-data-from-picture-3c1bb58d-2c59-4bc0-b04a-a671a6868fd7 | 이미지나 스크린샷을 Excel 표로 변환하고 검수 흐름도 제공 | 오픈소스가 아니고 Excel/Microsoft 365에 묶여 있음. 공식 지원 문자 목록에 한국어가 보이지 않음 |
| Adobe Acrobat PDF to Excel | 상용 | https://www.adobe.com/acrobat/how-to/pdf-to-excel-xlsx-converter.html | PDF/스캔 PDF를 Excel로 변환하는 워크플로가 강함 | PDF 중심이라 클립보드 스크린샷, 카톡 이미지, 거래내역 캡처에는 과함 |
| Nanonets Image to Excel | 상용 SaaS | https://tools.nanonets.com/image-to-excel | 이미지 업로드 후 표 OCR과 Excel 출력 제공 | 클라우드 업로드 방식이라 금융/개인/업무용 캡처에는 심리적 장벽이 큼 |
| ScreenshotsTo Screenshot to CSV | 웹 서비스 | https://screenshotsto.com/screenshot-to-csv | 스크린샷을 CSV로 바꾸는 흐름이 직관적 | 로컬 처리와 오픈소스/프라이버시가 핵심 포지션은 아님 |
| JPG to Excel | 웹 서비스 | https://jpg2excel.app/ | 이미지에서 XLSX 변환, 미리보기, 배치 처리 제공 | 업로드 기반. 민감 문서는 사용자가 불안할 수 있음 |
| ImageToSpreadsheet / Lido | 상용 SaaS | https://www.imagetospreadsheet.com/ | 사진/스크린샷/스캔/손글씨를 Excel, Sheets, CSV, JSON으로 변환하는 포지션이 명확함 | SaaS 신뢰 모델. 민감한 이미지를 아예 업로드하지 않으려는 사용자를 잡기 어려움 |
| img2table | OSS 라이브러리 | https://github.com/xavctn/img2table | 이미지/PDF 표 감지, 여러 OCR 백엔드, DataFrame/Excel export 지원 | 라이브러리 중심이라 일반 사용자를 위한 로컬 웹앱 UX는 별도 필요 |
| image-table-ocr | OSS 프로젝트 | https://github.com/eihli/image-table-ocr | 표 이미지에서 CSV를 만드는 직접적인 OSS 선례 | 오래되고 범위가 좁음. 현대적인 브라우저/PWA 제품으로 보기 어려움 |
| PaddleOCR / PP-Structure | OSS OCR/문서 AI | https://github.com/PaddlePaddle/PaddleOCR | 강력한 다국어 OCR, 문서 구조 분석, 표 인식 생태계 | 무겁고 개발자 중심. 일반 사용자가 바로 쓰는 검수형 스프레드시트 앱은 아님 |
| Surya | OSS OCR/Layout/Table | https://github.com/datalab-to/surya | 90개 이상 언어의 OCR, 레이아웃, 표 인식 지원 | Python/model 중심. 제품화된 표 검수/내보내기 앱은 아님 |
| Tesseract.js | OSS 브라우저 OCR | https://github.com/naptha/tesseract.js | JavaScript/WebAssembly로 브라우저에서 OCR 가능, 100개 이상 언어 지원 | OCR 텍스트만으로는 표 구조, 셀 신뢰도, 스프레드시트 정리가 해결되지 않음 |
| Tabula | OSS PDF 도구 | https://github.com/tabulapdf/tabula | 로컬 PDF-to-CSV 추출, 프라이버시 관점이 명확함 | 텍스트 기반 PDF 중심. 스크린샷/스캔 이미지에는 맞지 않음 |
| Camelot | OSS PDF 라이브러리 | https://github.com/atlanhq/camelot | PDF 표를 DataFrame/CSV 등으로 추출 | 텍스트 기반 PDF 중심이며 GitHub repo가 2025-01-06 기준 archived 상태 |

## 아직 해결이 덜 된 사용자 불편함

민감한 이미지를 업로드하기 어렵습니다. 은행, 정산, 주문, 재고, 거래처, 카톡 캡처에는 이름, 전화번호, 계좌번호, 금액, 내부 가격이 들어갑니다. 사용자는 “무료 변환 사이트”에 올리는 순간 불안해집니다.

카톡 정산 메시지는 표가 아닙니다. 이름, 금액, 메모, 이체 여부, 날짜, 이모지, 줄바꿈이 섞여 있어 일반 OCR로 텍스트만 뽑아도 바로 엑셀 표가 되지 않습니다.

검수 UX가 약합니다. OCR 결과가 틀릴 수 있다는 것은 모두 알지만, 어떤 셀이 불확실한지, 금액 합계가 맞는지, 사용자가 무엇을 수정했는지 보여주는 도구는 부족합니다.

한국어/혼합 언어 지원이 빈틈입니다. 특히 한국어 이름, 원화 금액, 날짜, 거래 상태, 카톡 문장처럼 한국 실사용 데이터에 맞춘 후처리와 프리셋이 부족합니다.

비정형 표가 많습니다. 실제 이미지는 깔끔한 표보다 카드형 거래내역, 앱 화면 리스트, 영수증, 채팅 메시지, 쇼핑몰 주문 목록에 가깝습니다.

OSS는 엔진은 많은데 제품이 부족합니다. `img2table`, `PaddleOCR`, `Surya`, `Tesseract.js` 같은 기반 기술은 있지만, 사용자가 바로 붙여넣고 고쳐서 XLSX로 내보내는 로컬 웹앱은 빈 공간이 있습니다.

## 2주 MVP 범위

목표는 “완벽한 OCR”이 아니라 **데모 가능한 로컬 웹앱**입니다. 사용자가 이미지를 붙여넣고, 표 후보를 확인하고, 셀을 고친 뒤 CSV/XLSX로 내보내는 흐름을 완성합니다.

### 1주차: 로컬 캡처와 추출

- 로컬 웹앱 기본 화면 구성
- 이미지 드래그앤드롭
- 클립보드 이미지 붙여넣기
- 샘플 이미지 로딩
- 서버 업로드 없는 처리 구조
- 이미지 자르기, 회전, 대비 조정, 흑백/이진화 미리보기
- Tesseract.js 기반 브라우저 OCR 1차 연동
- 한국어/영어 OCR preset 목표
- OCR bounding box를 행/열로 클러스터링하는 단순 표 재구성
- 사용자가 행/열 구분선을 조정할 수 있는 기본 UI
- 카톡 정산 메시지 모드 추가
- OCR/plain text에서 `이름`, `금액`, `메모`, `상태` 후보 추출
- 신뢰도 낮은 셀을 표시하는 editable grid

### 2주차: export와 오픈소스 출시 품질

- CSV export
- XLSX export
- “로컬 처리 중”, “업로드 없음”, “텔레메트리 없음” 표시
- 샘플 fixture 추가: 일반 표 캡처, 카톡 정산 mock 이미지, 거래내역 mock 이미지
- 합계 검증
- 중복 행 경고
- 금액/날짜 정규화 경고
- README, 스크린샷/GIF, 아키텍처 다이어그램, 로드맵, 기여 가이드 작성
- 브라우저 데모 경로와 self-host/dev 경로 분리
- 선택적 stretch: 로컬 Python worker로 img2table/PaddleOCR/Surya 백엔드 연결

MVP에서 제외할 것:

- 클라우드 OCR
- 서버 업로드
- 손글씨 표 보장
- 대량 PDF batch 처리
- 병합 셀 완벽 복원
- 회계/법무 수준 자동 검증

## README 포지셔닝

첫 문단 초안:

> Screenshot-to-Spreadsheet는 스크린샷, 카톡 정산 메시지, 거래내역 이미지를 서버에 업로드하지 않고 편집 가능한 CSV/XLSX로 바꾸는 local-first 웹앱입니다. 이미지를 붙여넣거나 드롭하고, OCR 신뢰도가 낮은 셀을 직접 확인한 뒤, Excel, Google Sheets, Numbers에서 열 수 있는 스프레드시트로 내보낼 수 있습니다.

영문 tagline 후보:

> Private screenshot OCR for spreadsheet people.

한국어 tagline 후보:

> 민감한 스크린샷을 업로드 없이 엑셀 표로.

README 구성 제안:

- 문제 정의: “표는 보이는데 데이터는 이미지 안에 갇혀 있다”
- 프라이버시 약속: 기본값은 로컬 처리, 업로드 없음, 텔레메트리 없음
- 데모 GIF: 붙여넣기 -> 자르기 -> OCR -> 셀 검수 -> XLSX export
- 모드: 표 스크린샷, 카톡 정산, 거래내역 리스트
- 정확도 안내: 선명한 스크린샷에 강하고, 금액/날짜는 반드시 검수
- 아키텍처: 브라우저 OCR 경로 + 선택적 로컬 worker 경로
- 로드맵: PWA, 추가 OCR 백엔드, 한국어 프리셋, redaction, batch mode

## 데모 시나리오

### A. 캡처 이미지 -> 표 변환

1. 사용자가 상품 비교표, 재고표, 대시보드 표를 캡처합니다.
2. 로컬 앱 또는 PWA를 엽니다.
3. `Cmd/Ctrl+V`로 이미지를 붙여넣습니다.
4. 앱이 이미지를 로컬에서 표시하고 crop 영역과 행/열 후보를 보여줍니다.
5. 사용자가 “Extract”를 누릅니다.
6. 앱이 editable grid를 보여주고 신뢰도 낮은 셀을 강조합니다.
7. 사용자가 잘못 읽힌 헤더나 숫자 한두 개를 고칩니다.
8. CSV 또는 XLSX로 내보냅니다.

데모에서 보여줄 증거:

> Network panel에서 이미지 업로드가 없고, 결과 파일이 실제 스프레드시트 셀로 열립니다.

### B. 카톡 정산 메시지 -> 정산표

입력은 카톡 정산 메시지 스크린샷 또는 OCR된 텍스트입니다. 실제 카톡 캡처는 공개 repo에 넣지 말고 반드시 합성 mock 데이터를 사용합니다.

흐름:

1. 사용자가 “Settlement message” 모드를 선택합니다.
2. 앱이 스크린샷을 OCR하거나 붙여넣은 텍스트를 받습니다.
3. 파서가 이름, 금액, 납부/미납 상태, 메모 줄을 감지합니다.
4. 앱이 `name`, `amount`, `memo`, `status`, `source_line` 컬럼을 제안합니다.
5. 사용자가 이름/금액을 확인하고, `0/O`, 쉼표, 원화 표기 오류를 고칩니다.
6. 앱이 합계 금액을 검증합니다.
7. `settlement.csv` 또는 `settlement.xlsx`로 내보냅니다.

### C. 거래표 이미지 -> 거래내역 스프레드시트

입력은 은행, 커머스, 마켓플레이스의 거래내역 이미지입니다. 컬럼은 날짜, 거래처/상품명, 입금/출금, 잔액/상태 등이 될 수 있습니다.

흐름:

1. 사용자가 잘라낸 거래내역 이미지를 드롭합니다.
2. 앱이 긴 숫자열, 전화번호처럼 보이는 값, 계좌번호처럼 보이는 값을 preview에서 기본 마스킹합니다.
3. OCR로 행/열을 추출합니다.
4. 날짜와 금액을 정규화합니다.
5. 앱이 낮은 신뢰도, 음수/양수 혼동, 날짜 누락, 중복 금액을 표시합니다.
6. 사용자가 수정합니다.
7. XLSX로 내보내며 `data` 시트와 `review_log` 시트를 함께 생성합니다.

## 추천 GitHub topics

우선순위가 높은 topics:

`ocr`, `spreadsheet`, `csv`, `xlsx`, `table-extraction`, `screenshot`, `local-first`, `privacy-first`, `pwa`, `image-to-table`, `korean`

추가 후보:

`tesseract`, `tesseract-js`, `webassembly`, `data-entry`, `document-ai`, `excel`, `react`, `typescript`

## 스타를 받을 만한 커뮤니티/런치 채널

- Hacker News Show HN: https://news.ycombinator.com/show
- GitHub Trending/topics: https://github.com/trending
- Reddit r/selfhosted: https://www.reddit.com/r/selfhosted/
- Reddit r/opensource: https://www.reddit.com/r/opensource/
- Reddit r/dataengineering: https://www.reddit.com/r/dataengineering/
- Reddit r/excel: https://www.reddit.com/r/excel/
- Product Hunt: https://www.producthunt.com/
- AlternativeTo: https://alternativeto.net/
- Awesome Selfhosted
- Awesome OCR
- OpenAlternative
- LibHunt
- 한국 채널: Disquiet https://disquiet.io/
- 한국 개발자 커뮤니티: OKKY https://okky.kr/

런치 문구는 짧게 가는 편이 좋습니다.

> Paste a screenshot. Fix highlighted cells. Export XLSX. No upload.

한국어 런치 문구 후보:

> 스크린샷을 붙여넣고, 틀린 셀만 고친 뒤, XLSX로 내보내세요. 업로드는 없습니다.

## OpenAI Codex for OSS 신청 적합성 평가

현재 바로 신청한다면 적합성은 낮음~중간입니다.

이유는 OpenAI Codex for Open Source 신청 페이지가 “활발한 오픈소스 프로젝트의 maintainer”를 지원하는 형태이고, 사용량, 생태계 중요도, 유지보수 활동 같은 신호를 본다고 설명하기 때문입니다. 새 repo에 사용자, star, issue, release, 외부 adoption이 없다면 근거가 약합니다.

하지만 MVP 출시 후 실제 사용자가 붙고, issue/PR이 생기면 적합성은 중간~높음으로 올라갈 수 있습니다.

신청 근거가 강해지는 조건:

- 공개 repo에 star, issue, release가 쌓임
- OCR/language/backend 관련 커뮤니티 피드백이 발생
- 파서, OCR 백엔드, 샘플 fixture에 대한 PR이 생김
- 브라우저 앱/PWA/로컬 worker release가 운영됨
- 민감한 스크린샷을 로컬에서 처리한다는 OSS 공익성이 분명함
- Codex 사용 목적이 PR review, fixture 생성, OCR parser regression test, release note, security review로 명확함

신청 문구 방향:

> Screenshot-to-Spreadsheet is an active local-first OCR/spreadsheet OSS project that helps users convert sensitive screenshots and chat/transaction images into CSV/XLSX without server upload. Codex credits would support maintainer automation, parser regression tests, PR review, fixture anonymization checks, and release workflows across browser and local-worker backends.

## OCR 정확도 리스크와 대응

리스크:

- 금액, 날짜, 이름, 계좌번호, 주문번호를 잘못 읽으면 사용자 피해가 큼
- 병합 셀, 줄바꿈, 흐린 이미지, 앱 화면 캡처에서 표 구조가 깨질 수 있음
- 브라우저 로컬 OCR은 클라우드 대형 모델보다 느리거나 부정확할 수 있음

대응:

- “완전 자동 회계 처리”라고 주장하지 않기
- 낮은 신뢰도 셀을 강조하고 검수를 제품 핵심 흐름으로 만들기
- 합계 검증, 중복 행, 날짜/금액 형식 오류를 자동 표시
- synthetic fixture와 regression test를 repo에 포함
- Tesseract.js를 기본 zero-install 경로로 두고, 고성능 사용자를 위해 img2table/PaddleOCR/Surya 같은 로컬 worker 백엔드를 선택적으로 제공

차별화 전략:

- OCR 정확도 1등이 아니라 “검수 가능한 OCR”을 내세움
- confidence overlay, correction log, review sheet를 핵심 기능으로 만듦

## 민감정보 리스크와 대응

리스크:

- 이미지에 이름, 전화번호, 계좌번호, 주소, 거래처명, 내부 가격, 개인 대화가 포함될 수 있음
- public repo에 실사용 샘플 이미지가 들어가면 위험
- CDN이나 외부 language pack 로딩이 있으면 “로컬 처리” 주장에 흠집이 생김

대응:

- 기본값은 업로드 없음
- 텔레메트리 없음
- OCR asset을 로컬 번들 또는 PWA cache로 제공
- repo 샘플은 100% 합성 데이터만 사용
- 긴 숫자열, 전화번호 패턴, 계좌번호처럼 보이는 값은 preview에서 마스킹 옵션 제공
- 앱에 “현재 네트워크 업로드 없음” 상태를 명확히 표시
- README에 어떤 데이터가 기기 밖으로 나가는지 명확히 문서화

차별화 전략:

- 많은 변환기는 “업로드 후 보안”을 말하지만, 이 프로젝트는 “처음부터 업로드하지 않음”을 말할 수 있음

## 언어 지원 리스크와 대응

리스크:

- 한국어 OCR 품질은 엔진과 이미지 상태에 따라 편차가 큼
- 한국어/영어/숫자/원화/날짜가 섞이면 후처리가 어려움
- 브라우저에서 여러 language pack을 포함하면 번들 크기가 커짐

대응:

- 초기에는 Korean + English preset으로 범위를 좁힘
- 원화 금액, 한국식 날짜, 입금/출금/완료/미납 같은 도메인 단어 후처리
- language pack은 필요 시 다운로드하거나 PWA cache로 관리
- 고정밀이 필요한 사용자를 위해 선택적 로컬 worker 백엔드 제공

차별화 전략:

- “한국어 일상 캡처를 로컬에서 엑셀로”라는 메시지가 강함
- Excel Data from Picture의 공식 지원 문자 목록에 한국어가 보이지 않는 점은 포지셔닝 기회가 될 수 있음

## 최종 추천

MVP를 진행한다면 제품 약속을 좁게 잡아야 합니다.

> local-first screenshot/chat/table image to reviewed CSV/XLSX

광범위한 OCR 플랫폼을 만들지 말고, 기존 OCR 엔진을 활용하면서 **붙여넣기, 검수, 수정, export**에 집중하는 것이 좋습니다. GitHub star를 받을 만한 지점도 여기에 있습니다. 개발자는 코드를 신뢰할 수 있고, 일반 사용자는 민감한 이미지를 업로드하지 않아도 되며, 결과는 바로 Excel/Google Sheets에서 쓸 수 있습니다.

## 참고 링크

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
