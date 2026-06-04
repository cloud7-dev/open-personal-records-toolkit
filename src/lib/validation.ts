import type { DataGrid, RedactionPreset, ValidationIssue } from "../types";

const longDigitPattern = /\d{4,}[-\s]?\d{4,}/;
const phoneLikePattern = /01\d[-\s]?\d{3,4}[-\s]?\d{4}/;
const dateLikePattern = /\d{4}[.-]\d{1,2}[.-]\d{1,2}|\d{1,2}[/-]\d{1,2}/;
const financeDigitPattern = /\d{2,6}[-\s]\d{2,6}[-\s]\d{2,8}|\d{12,19}/;

const normalizeRow = (row: DataGrid[number]) =>
  row.map((cell) => cell.value.trim().toLowerCase()).join("|");

export const validateGrid = (grid: DataGrid): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];
  const header = grid[0]?.map((cell) => cell.value.toLowerCase()) ?? [];
  const amountIndex = header.findIndex((value) => /amount|금액|total|합계/.test(value));
  const dateIndex = header.findIndex((value) => /date|날짜|일자/.test(value));
  const seenRows = new Map<string, number>();
  const seenAmounts = new Map<string, number>();

  grid.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (rowIndex > 0 && cell.confidence === "low") {
        issues.push({
          id: `low-${rowIndex}-${colIndex}`,
          code: "low_confidence",
          severity: "warning",
          row: rowIndex,
          col: colIndex,
          message: `Low confidence cell at R${rowIndex + 1} C${colIndex + 1}`
        });
      }

      if (longDigitPattern.test(cell.value) || phoneLikePattern.test(cell.value)) {
        issues.push({
          id: `sensitive-${rowIndex}-${colIndex}`,
          code: "sensitive_value",
          severity: "warning",
          row: rowIndex,
          col: colIndex,
          message: `Possible sensitive number at R${rowIndex + 1} C${colIndex + 1}`
        });
      }
    });

    if (rowIndex === 0) return;

    const rowKey = normalizeRow(row);
    const firstSeenRow = seenRows.get(rowKey);
    if (firstSeenRow !== undefined) {
      issues.push({
        id: `duplicate-row-${rowIndex}`,
        code: "duplicate_row",
        severity: "warning",
        row: rowIndex,
        message: `Duplicate row matches R${firstSeenRow + 1}`
      });
    } else {
      seenRows.set(rowKey, rowIndex);
    }

    if (dateIndex >= 0) {
      const dateValue = row[dateIndex]?.value ?? "";
      if (!dateLikePattern.test(dateValue)) {
        issues.push({
          id: `missing-date-${rowIndex}`,
          code: "missing_date",
          severity: "warning",
          row: rowIndex,
          col: dateIndex,
          message: `Missing or unclear date at R${rowIndex + 1}`
        });
      }
    }

    if (amountIndex >= 0) {
      const amountValue = row[amountIndex]?.value.replace(/[^\d.+-]/g, "") ?? "";
      if (amountValue) {
        const firstSeenAmount = seenAmounts.get(amountValue);
        if (firstSeenAmount !== undefined) {
          issues.push({
            id: `duplicate-amount-${rowIndex}`,
            code: "duplicate_amount",
            severity: "warning",
            row: rowIndex,
            col: amountIndex,
            message: `Duplicate amount matches R${firstSeenAmount + 1}`
          });
        } else {
          seenAmounts.set(amountValue, rowIndex);
        }
      }
    }
  });

  if (amountIndex >= 0) {
    const total = grid
      .slice(1)
      .reduce((sum, row) => sum + Number(row[amountIndex]?.value.replace(/[^\d.+-]/g, "") || 0), 0);
    if (Number.isFinite(total) && total > 0) {
      issues.push({
        id: "sum",
        code: "amount_sum",
        severity: "warning",
        message: `Amount column sum: ${new Intl.NumberFormat().format(total)}`
      });
    }
  }

  return issues;
};

const maskDigitsExceptLast4 = (value: string) => value.replace(/\d(?=\D*\d{4})/g, "*");

const maskNameLikeValue = (value: string) => {
  const trimmed = value.trim();
  if (/^[가-힣]{2,4}$/.test(trimmed)) return `${trimmed[0]}${"*".repeat(trimmed.length - 1)}`;
  if (/^[A-Za-z]{2,24}$/.test(trimmed)) return `${trimmed[0]}${"*".repeat(Math.max(trimmed.length - 1, 1))}`;
  return value;
};

export const maskSensitiveValue = (
  value: string,
  preset: RedactionPreset = "basic",
  columnName = ""
): string => {
  if (phoneLikePattern.test(value)) return value.replace(/\d(?=\d{4})/g, "*");
  if (longDigitPattern.test(value)) return maskDigitsExceptLast4(value);
  if (preset === "finance" || preset === "share") {
    if (financeDigitPattern.test(value)) return maskDigitsExceptLast4(value);
  }
  if (preset === "share" && /name|이름/i.test(columnName)) return maskNameLikeValue(value);
  return value;
};
