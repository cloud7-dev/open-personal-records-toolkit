import type { CellConfidence, DataGrid, ExtractionMode } from "../types";

const amountPattern = /[-+]?\d[\d,]*(?:\.\d+)?\s*(?:원|krw)?/i;
const datePattern = /\d{4}[.-]\d{1,2}[.-]\d{1,2}|\d{1,2}[/-]\d{1,2}/;
const phoneLikePattern = /01\d[-\s]?\d{3,4}[-\s]?\d{4}/g;

const confidenceFor = (value: string): CellConfidence => {
  if (!value.trim()) return "low";
  if (/[�□]/.test(value)) return "low";
  if (/[0O]{2,}/.test(value) && /\d/.test(value)) return "medium";
  return "high";
};

const cell = (row: number, col: number, value: string, confidence?: CellConfidence) => ({
  id: `${row}-${col}-${value.slice(0, 8)}`,
  value: value.trim(),
  confidence: confidence ?? confidenceFor(value)
});

export const parseTextToGrid = (text: string, mode: ExtractionMode): DataGrid => {
  const normalized = text
    .replace(/\r/g, "")
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

  if (normalized.length === 0) {
    return [[cell(0, 0, "No text detected", "low")]];
  }

  if (mode === "settlement") return parseSettlement(normalized);
  if (mode === "transactions") return parseTransactions(normalized);
  return parseTableLike(normalized);
};

const parseTableLike = (lines: string[]): DataGrid => {
  const delimiter = lines.some((line) => line.includes("\t")) ? "\t" : undefined;
  return lines.map((line, rowIndex) => {
    const parts = delimiter
      ? line.split(delimiter)
      : line.split(/\s{2,}|[|,]/).filter(Boolean);
    const safeParts = parts.length > 1 ? parts : line.split(/\s+/);
    return safeParts.map((part, colIndex) => cell(rowIndex, colIndex, part));
  });
};

const parseSettlement = (lines: string[]): DataGrid => {
  const rows: DataGrid = [
    ["name", "amount", "memo", "status", "source_line"].map((value, col) =>
      cell(0, col, value, "high")
    )
  ];

  lines.forEach((line, index) => {
    const amount = line.match(amountPattern)?.[0] ?? "";
    const status = /(부분\s*입금|partial)/i.test(line)
      ? "부분입금"
      : /(완료|입금|보냄|paid)/i.test(line)
      ? "완료"
      : /(미납|대기|요청|unpaid|pending)/i.test(line)
        ? "미납"
        : "";
    const withoutAmount = line
      .replace(amountPattern, "")
      .replace(/카톡\s*정산/g, "")
      .replace(/부분\s*입금|완료|입금|보냄|paid|partial|미납|대기|요청|unpaid|pending/gi, "")
      .trim();
    const pieces = withoutAmount.split(/\s+/).filter(Boolean);
    const name = pieces[0] ?? "";
    const memo = pieces.slice(1).join(" ");

    if (!amount && !name) return;

    rows.push([
      cell(index + 1, 0, name, name ? "medium" : "low"),
      cell(index + 1, 1, normalizeAmount(amount), amount ? "medium" : "low"),
      cell(index + 1, 2, memo, memo ? "medium" : "low"),
      cell(index + 1, 3, status, status ? "high" : "low"),
      cell(index + 1, 4, line, "high")
    ]);
  });

  return rows.length > 1 ? rows : parseTableLike(lines);
};

const parseTransactions = (lines: string[]): DataGrid => {
  const rows: DataGrid = [
    ["date", "description", "direction", "amount", "balance", "source_line"].map((value, col) =>
      cell(0, col, value, "high")
    )
  ];

  lines.forEach((line, index) => {
    const date = line.match(datePattern)?.[0] ?? "";
    const amountSource = line.replace(datePattern, " ").replace(phoneLikePattern, " ");
    const amounts = [...amountSource.matchAll(new RegExp(amountPattern, "gi"))].map((match) =>
      normalizeAmount(match[0])
    );
    const direction = /(환불|refund)/i.test(line)
      ? "환불"
      : /(입금|credit|deposit)/i.test(line)
      ? "입금"
      : /(출금|debit|withdrawal|결제)/i.test(line)
        ? "출금"
        : "";
    const description = line
      .replace(datePattern, "")
      .replace(phoneLikePattern, "")
      .replace(new RegExp(amountPattern, "gi"), "")
      .replace(/입금|출금|결제|환불|잔액|credit|debit|deposit|withdrawal|refund/gi, "")
      .trim();

    rows.push([
      cell(index + 1, 0, date, date ? "high" : "low"),
      cell(index + 1, 1, description, description ? "medium" : "low"),
      cell(index + 1, 2, direction, direction ? "high" : "low"),
      cell(index + 1, 3, amounts[0] ?? "", amounts[0] ? "medium" : "low"),
      cell(index + 1, 4, amounts[1] ?? "", amounts[1] ? "medium" : "low"),
      cell(index + 1, 5, line, "high")
    ]);
  });

  return rows.length > 1 ? rows : parseTableLike(lines);
};

export const normalizeAmount = (value: string): string =>
  value.replace(/[^\d.+-]/g, "");

export const gridToRows = (grid: DataGrid): string[][] =>
  grid.map((row) => row.map((item) => item.value));
