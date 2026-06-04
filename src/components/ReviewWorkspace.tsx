import { AlertTriangle, Download, Grid3X3, ScanLine } from "lucide-react";
import type { DataGrid, GridCell, OcrResult, RedactionPreset, UiLanguage, ValidationIssue } from "../types";
import { uiCopy } from "../data/uiCopy";
import { maskSensitiveValue } from "../lib/validation";

type FocusedCell = ValidationIssue & { row: number; col: number };

type ReviewWorkspaceProps = {
  activeMobileView: "setup" | "source" | "review";
  uiLanguage: UiLanguage;
  grid: DataGrid;
  issues: ValidationIssue[];
  reviewQueue: FocusedCell[];
  focusedCell?: FocusedCell;
  focusedCellText: string;
  rowCountText: string;
  lowConfidenceCount: number;
  reviewCursor: number;
  maskSensitive: boolean;
  redactionPreset: RedactionPreset;
  ocrResult: OcrResult | null;
  onReviewCursorChange: (cursor: number) => void;
  onUpdateCell: (rowIndex: number, colIndex: number, value: string) => void;
  onExportCsv: () => void;
  onExportXlsx: () => void;
};

export function ReviewWorkspace({
  activeMobileView,
  uiLanguage,
  grid,
  issues,
  reviewQueue,
  focusedCell,
  focusedCellText,
  rowCountText,
  lowConfidenceCount,
  reviewCursor,
  maskSensitive,
  redactionPreset,
  ocrResult,
  onReviewCursorChange,
  onUpdateCell,
  onExportCsv,
  onExportXlsx
}: ReviewWorkspaceProps) {
  const copy = uiCopy[uiLanguage];

  return (
    <aside className={`side-panel right-panel review-panel mobile-view ${activeMobileView === "review" ? "mobile-visible" : ""}`}>
      <section className="review-workspace">
        <div className="review-toolbar">
          <div>
            <div className="section-title">
              <Grid3X3 size={16} />
              <span>{copy.reviewWorkspace}</span>
            </div>
            <p>{copy.reviewHint}</p>
          </div>
          <div className="review-export-actions">
            <button className="primary-button" type="button" onClick={onExportCsv}>
              <Download size={17} />
              {copy.exportCsv}
            </button>
            <button className="secondary-button" type="button" onClick={onExportXlsx}>
              <Download size={17} />
              {copy.exportXlsx}
            </button>
          </div>
        </div>

        <div className="review-summary">
          <div className="summary-card">
            <strong>{grid.length}</strong>
            <span className="review-count">{rowCountText}</span>
          </div>
          <div className="summary-card warn">
            <strong>{lowConfidenceCount}</strong>
            <span>{copy.needsReview}</span>
          </div>
          <div className="summary-card">
            <strong>{issues.length}</strong>
            <span>{copy.warnings}</span>
          </div>
        </div>

        <div className="review-focus-bar">
          <div>
            <div className="section-title compact-title">
              <AlertTriangle size={16} />
              <span>{copy.reviewSummary}</span>
            </div>
            <p className={focusedCell ? "muted-text" : "ok-text"}>{focusedCellText}</p>
          </div>
          {focusedCell ? (
            <div className="queue-actions">
              <button
                className="secondary-button"
                type="button"
                onClick={() => onReviewCursorChange((reviewCursor + reviewQueue.length - 1) % reviewQueue.length)}
              >
                {copy.previousIssue}
              </button>
              <button
                className="secondary-button"
                type="button"
                onClick={() => onReviewCursorChange((reviewCursor + 1) % reviewQueue.length)}
              >
                {copy.nextIssue}
              </button>
            </div>
          ) : null}
        </div>

        <div className="grid-section review-grid-section">
          <EditableGrid
            grid={grid}
            onUpdate={onUpdateCell}
            maskSensitive={maskSensitive}
            redactionPreset={redactionPreset}
            focusedCell={focusedCell}
          />
        </div>

        <div className="validation-inline">
          <div className="section-title">
            <AlertTriangle size={16} />
            <span>{copy.validation}</span>
          </div>
          <div className="issue-list">
            {issues.length === 0 ? (
              <p className="ok-text">{copy.noWarnings}</p>
            ) : (
              issues.slice(0, 5).map((issue) => (
                <div className={`issue ${issue.severity}`} key={issue.id}>
                  {issue.message}
                </div>
              ))
            )}
          </div>
        </div>

        {ocrResult ? (
          <div className="token-panel">
            <div className="section-title">
              <ScanLine size={16} />
              <span>{copy.ocrTokens}</span>
            </div>
            <p>
              {uiLanguage === "ko"
                ? `${ocrResult.tokens.length}${copy.tokensCaptured}`
                : `${ocrResult.tokens.length} ${copy.tokensCaptured}`}
            </p>
          </div>
        ) : null}
      </section>
    </aside>
  );
}

function EditableGrid({
  grid,
  onUpdate,
  maskSensitive,
  redactionPreset,
  focusedCell
}: {
  grid: DataGrid;
  onUpdate: (rowIndex: number, colIndex: number, value: string) => void;
  maskSensitive: boolean;
  redactionPreset: RedactionPreset;
  focusedCell?: { row: number; col: number };
}) {
  const headers = grid[0]?.map((cell) => cell.value) ?? [];

  return (
    <div className="data-grid" role="table">
      {grid.map((row, rowIndex) => (
        <div className={`grid-row ${rowIndex === 0 ? "header-row" : ""}`} role="row" key={rowIndex}>
          {row.map((cell: GridCell, colIndex) => (
            <input
              aria-label={`Row ${rowIndex + 1} column ${colIndex + 1}`}
              className={`grid-cell ${cell.confidence} ${
                focusedCell?.row === rowIndex && focusedCell.col === colIndex ? "review-focus" : ""
              }`}
              key={cell.id + colIndex}
              value={
                maskSensitive && rowIndex > 0
                  ? maskSensitiveValue(cell.value, redactionPreset, headers[colIndex])
                  : cell.value
              }
              onChange={(event) => onUpdate(rowIndex, colIndex, event.currentTarget.value)}
              title={`Confidence: ${cell.confidence}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
