# Demo Script

This public demo uses synthetic data only. Do not record real KakaoTalk, bank, customer, or account screenshots.

## 60-second flow

1. Open the local app or hosted static build.
2. Point out the privacy indicator: no image upload, no telemetry, local export.
3. Load the synthetic sample for each mode.
4. Parse text to grid.
5. Use the unified review workspace to step through low-confidence cells and warnings.
6. Toggle sensitive-number masking.
7. Export CSV and XLSX.
8. Open the XLSX and show both `data` and `review_log`.

## Scenario A: Screenshot table to spreadsheet

Input shape: a synthetic table screenshot or text fixture with headers, quantities, and amounts.

Expected demo outcome:

- rows and columns appear in the editable grid
- amount total validation appears
- review summary, warnings, grid editing, and export actions stay in one workspace
- CSV export contains normal spreadsheet rows
- XLSX export contains a `review_log` sheet

## Scenario B: Kakao-style settlement to settlement sheet

Input shape:

```text
카톡 정산
민수 점심 18,000원 완료
지연 커피 6,500원 미납
현우 택시비 12,400원 완료
```

Expected demo outcome:

- columns: `name`, `amount`, `memo`, `status`, `source_line`
- total validation appears
- low-confidence names and amounts remain editable
- exported file can be opened in Excel, Google Sheets, or Numbers

## Scenario C: Transaction list to XLSX

Input shape: a synthetic bank/marketplace transaction list with dates, descriptions, direction, amount, balance, and one phone-like value.

Expected demo outcome:

- dates and amounts are normalized
- missing dates and duplicate amounts are flagged
- sensitive-looking values are masked in the grid when masking is enabled
- XLSX `review_log` records validation warnings

## Evidence to capture

- Desktop screenshot at 1440x960
- Mobile screenshot at 390x840
- `npm run verify`
- `npm run qa:browser`
- Network panel or documentation showing no image upload path in the app
