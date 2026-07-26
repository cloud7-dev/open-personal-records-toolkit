import type { DataGrid, ExtractionMode } from "../types";

export const sampleTextByMode: Record<ExtractionMode, string> = {
  table: [
    "Item\tQty\tUnit Price\tTotal",
    "USB-C Cable\t12\t8900\t106800",
    "Monitor Stand\t4\t32000\t128000",
    "Keyboard\t3\t76000\t228000"
  ].join("\n"),
  settlement: [
    "카톡 정산",
    "민수 점심 18,000원 완료",
    "지연 커피 6,500원 미납",
    "현우 택시비 12,400원 완료"
  ].join("\n"),
  transactions: [
    "2026-06-01 스타상사 출금 128,000 잔액 1,830,000",
    "2026-06-01 카드매출 입금 450,000 잔액 2,280,000",
    "2026-06-02 택배비 출금 36,500 잔액 2,243,500"
  ].join("\n")
};

export const seedGrid: DataGrid = [
  [
    { id: "h-0", value: "Name", confidence: "high" },
    { id: "h-1", value: "Amount", confidence: "high" },
    { id: "h-2", value: "Memo", confidence: "high" },
    { id: "h-3", value: "Status", confidence: "high" }
  ],
  [
    { id: "r1-0", value: "민수", confidence: "high" },
    { id: "r1-1", value: "18000", confidence: "medium" },
    { id: "r1-2", value: "점심", confidence: "medium" },
    { id: "r1-3", value: "완료", confidence: "high" }
  ],
  [
    { id: "r2-0", value: "지연", confidence: "medium" },
    { id: "r2-1", value: "6500", confidence: "low" },
    { id: "r2-2", value: "커피", confidence: "medium" },
    { id: "r2-3", value: "미납", confidence: "low" }
  ]
];
