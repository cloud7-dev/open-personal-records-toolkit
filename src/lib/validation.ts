import type { DataGrid, ValidationIssue } from "../types";

const longDigitPattern = /\d{4,}[-\s]?\d{4,}/;
const phoneLikePattern = /01\d[-\s]?\d{3,4}[-\s]?\d{4}/;

export const validateGrid = (grid: DataGrid): ValidationIssue[] => {
  const issues: ValidationIssue[] = [];

  grid.forEach((row, rowIndex) => {
    row.forEach((cell, colIndex) => {
      if (rowIndex > 0 && cell.confidence === "low") {
        issues.push({
          id: `low-${rowIndex}-${colIndex}`,
          severity: "warning",
          row: rowIndex,
          col: colIndex,
          message: `Low confidence cell at R${rowIndex + 1} C${colIndex + 1}`
        });
      }

      if (longDigitPattern.test(cell.value) || phoneLikePattern.test(cell.value)) {
        issues.push({
          id: `sensitive-${rowIndex}-${colIndex}`,
          severity: "warning",
          row: rowIndex,
          col: colIndex,
          message: `Possible sensitive number at R${rowIndex + 1} C${colIndex + 1}`
        });
      }
    });
  });

  const header = grid[0]?.map((cell) => cell.value.toLowerCase()) ?? [];
  const amountIndex = header.findIndex((value) => /amount|금액|total|합계/.test(value));
  if (amountIndex >= 0) {
    const total = grid
      .slice(1)
      .reduce((sum, row) => sum + Number(row[amountIndex]?.value.replace(/,/g, "") || 0), 0);
    if (Number.isFinite(total) && total > 0) {
      issues.push({
        id: "sum",
        severity: "warning",
        message: `Amount column sum: ${new Intl.NumberFormat().format(total)}`
      });
    }
  }

  return issues;
};

export const maskSensitiveValue = (value: string): string => {
  if (phoneLikePattern.test(value)) return value.replace(/\d(?=\d{4})/g, "*");
  if (longDigitPattern.test(value)) return value.replace(/\d(?=\d{4})/g, "*");
  return value;
};
