import type { ExtractionMode, UiLanguage } from "../types";

export const modes: Record<UiLanguage, Array<{ id: ExtractionMode; label: string; description: string }>> = {
  en: [
    { id: "table", label: "Table screenshot", description: "Rows, columns, copied grids" },
    { id: "settlement", label: "Kakao settlement", description: "Names, amounts, status" },
    { id: "transactions", label: "Transaction list", description: "Dates, direction, balances" }
  ],
  ko: [
    { id: "table", label: "표 캡처", description: "행, 열, 복사된 표 구조" },
    { id: "settlement", label: "카톡 정산", description: "이름, 금액, 입금 상태" },
    { id: "transactions", label: "거래 내역", description: "날짜, 입출금, 잔액" }
  ]
};

export const languageOptions = [
  { value: "eng+kor", label: "Korean + English" },
  { value: "kor", label: "Korean" },
  { value: "eng", label: "English" }
] as const;

export type OcrLanguage = (typeof languageOptions)[number]["value"];

export const uiCopy = {
  en: {
    subtitle: "Local-first OCR review desk",
    noUpload: "No image upload",
    languageToggle: "한국어",
    input: "Input",
    dropStrong: "Drop image or click to browse",
    dropHint: "Paste screenshots with Cmd/Ctrl+V",
    mode: "Mode",
    ocr: "OCR",
    languagePreset: "Language preset",
    preprocessing: "Image preprocessing",
    rotate: "Rotate",
    grayscale: "Grayscale",
    cropPreview: "Use center crop",
    contrast: "Contrast",
    runningOcr: "Running OCR",
    extractFromImage: "Extract from image",
    privacy: "Privacy",
    privacyText: "Images stay in this browser session. Export files are generated locally.",
    maskSensitive: "Mask sensitive-looking numbers",
    sourceWorkspace: "Source workspace",
    sourceText: "Paste an image, OCR it locally, or parse sample/plain text.",
    loadSample: "Load sample",
    reset: "Reset",
    localPreview: "local preview",
    noImage: "No image loaded",
    noImageHint: "Use a synthetic sample, paste text, or drop a screenshot here.",
    rawText: "OCR / pasted text",
    parseText: "Parse text to grid",
    reviewGrid: "Review grid",
    rowsDetected: "rows detected",
    lowConfidence: "low confidence",
    reviewQueue: "Review queue",
    previousIssue: "Previous",
    nextIssue: "Next",
    noReviewQueue: "No low-confidence cells",
    validation: "Validation",
    noWarnings: "No review warnings.",
    exportCsv: "Export CSV",
    exportXlsx: "Export XLSX",
    ocrTokens: "OCR tokens",
    tokensCaptured: "tokens captured from local image.",
    explanationTitle: "What this app does",
    explanationItems: [
      "Turn screenshots, Kakao settlement text, and transaction images into editable tables.",
      "Keep image processing in the browser session instead of uploading files to an app server.",
      "Export reviewed results to CSV or XLSX for Excel, Google Sheets, and Numbers."
    ],
    imageLoaded: "Image loaded locally",
    imageRequired: "Load or paste an image first",
    startingOcr: "Starting OCR",
    ocrComplete: "OCR complete",
    ocrFailed: "OCR failed",
    sampleLoaded: "Synthetic sample loaded",
    idle: "Idle"
  },
  ko: {
    subtitle: "로컬 우선 OCR 검수 도구",
    noUpload: "이미지 업로드 없음",
    languageToggle: "English",
    input: "입력",
    dropStrong: "이미지를 놓거나 클릭해서 선택",
    dropHint: "스크린샷은 Cmd/Ctrl+V로 붙여넣기",
    mode: "변환 유형",
    ocr: "OCR",
    languagePreset: "OCR 언어",
    preprocessing: "이미지 전처리",
    rotate: "회전",
    grayscale: "흑백",
    cropPreview: "중앙 crop 사용",
    contrast: "대비",
    runningOcr: "OCR 실행 중",
    extractFromImage: "이미지에서 추출",
    privacy: "개인정보 보호",
    privacyText: "이미지는 현재 브라우저 세션에만 머물고, 내보내기 파일도 로컬에서 생성됩니다.",
    maskSensitive: "민감해 보이는 숫자 마스킹",
    sourceWorkspace: "원본 작업 영역",
    sourceText: "이미지를 붙여넣거나, 로컬 OCR을 실행하거나, 샘플/텍스트를 표로 변환합니다.",
    loadSample: "샘플 불러오기",
    reset: "초기화",
    localPreview: "로컬 미리보기",
    noImage: "이미지 없음",
    noImageHint: "샘플을 불러오거나 텍스트를 붙여넣거나 스크린샷을 놓으세요.",
    rawText: "OCR / 붙여넣은 텍스트",
    parseText: "텍스트를 표로 변환",
    reviewGrid: "검수 표",
    rowsDetected: "개 행 감지",
    lowConfidence: "확인 필요",
    reviewQueue: "검수 큐",
    previousIssue: "이전",
    nextIssue: "다음",
    noReviewQueue: "확인 필요한 셀이 없습니다",
    validation: "검수 알림",
    noWarnings: "검토 경고가 없습니다.",
    exportCsv: "CSV 내보내기",
    exportXlsx: "XLSX 내보내기",
    ocrTokens: "OCR 토큰",
    tokensCaptured: "개의 토큰을 로컬 이미지에서 추출했습니다.",
    explanationTitle: "무엇을 하는 도구인가요?",
    explanationItems: [
      "캡처 이미지, 카톡 정산 메시지, 거래표 이미지를 편집 가능한 표로 바꿉니다.",
      "앱 서버로 이미지를 올리지 않고 현재 브라우저 세션에서 처리합니다.",
      "검수한 결과를 Excel, Google Sheets, Numbers에서 열 수 있는 CSV/XLSX로 내보냅니다."
    ],
    imageLoaded: "이미지를 로컬로 불러왔습니다",
    imageRequired: "먼저 이미지를 불러오거나 붙여넣으세요",
    startingOcr: "OCR 시작 중",
    ocrComplete: "OCR 완료",
    ocrFailed: "OCR 실패",
    sampleLoaded: "샘플을 불러왔습니다",
    idle: "대기 중"
  }
} as const;
