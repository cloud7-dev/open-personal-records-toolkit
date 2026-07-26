export type ExtractionMode = "table" | "settlement" | "transactions";

export type UiLanguage = "ko" | "en";

export type CellConfidence = "high" | "medium" | "low";

export type RedactionPreset = "basic" | "finance" | "share";

export interface PreprocessSettings {
  crop: boolean;
  grayscale: boolean;
  rotation: 0 | 90 | 180 | 270;
  contrast: 100 | 130 | 160;
}

export interface GridCell {
  id: string;
  value: string;
  confidence: CellConfidence;
  source?: string;
}

export type DataGrid = GridCell[][];

export interface ValidationIssue {
  id: string;
  code:
    | "low_confidence"
    | "sensitive_value"
    | "amount_sum"
    | "missing_date"
    | "duplicate_row"
    | "duplicate_amount";
  severity: "warning" | "error";
  message: string;
  row?: number;
  col?: number;
}

export interface OcrToken {
  text: string;
  confidence: number;
  bbox: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  };
}

export interface OcrResult {
  text: string;
  tokens: OcrToken[];
  confidence: number;
}
