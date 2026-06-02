import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Clipboard,
  Download,
  FileImage,
  Github,
  Grid3X3,
  Lock,
  RotateCcw,
  ScanLine,
  ShieldCheck,
  Sparkles,
  Upload
} from "lucide-react";
import type {
  DataGrid,
  ExtractionMode,
  GridCell,
  OcrResult,
  UiLanguage,
  ValidationIssue
} from "./types";
import { sampleTextByMode, seedGrid } from "./data/samples";
import { languageOptions, modes, type OcrLanguage, uiCopy } from "./data/uiCopy";
import { parseTextToGrid } from "./lib/parser";
import { validateGrid, maskSensitiveValue } from "./lib/validation";
import { exportCsv, exportXlsx } from "./lib/exporters";
import { runOcr } from "./lib/ocr";

type PreprocessSettings = {
  crop: boolean;
  grayscale: boolean;
  rotation: 0 | 90 | 180 | 270;
  contrast: 100 | 130 | 160;
};

const makeReviewRows = (issues: ValidationIssue[]) => [
  ["code", "severity", "message", "row", "column"],
  ...issues.map((issue) => [
    issue.code,
    issue.severity,
    issue.message,
    issue.row === undefined ? "" : String(issue.row + 1),
    issue.col === undefined ? "" : String(issue.col + 1)
  ])
];

const defaultPreprocess: PreprocessSettings = {
  crop: true,
  grayscale: false,
  rotation: 0,
  contrast: 100
};

const preprocessImageForOcr = async (file: File, settings: PreprocessSettings) => {
  if (!settings.crop && !settings.grayscale && settings.rotation === 0 && settings.contrast === 100) {
    return file;
  }

  const bitmap = await createImageBitmap(file);
  const cropX = settings.crop ? Math.round(bitmap.width * 0.12) : 0;
  const cropY = settings.crop ? Math.round(bitmap.height * 0.12) : 0;
  const cropWidth = settings.crop ? Math.round(bitmap.width * 0.76) : bitmap.width;
  const cropHeight = settings.crop ? Math.round(bitmap.height * 0.76) : bitmap.height;
  const rotated = settings.rotation === 90 || settings.rotation === 270;
  const canvas = document.createElement("canvas");
  canvas.width = rotated ? cropHeight : cropWidth;
  canvas.height = rotated ? cropWidth : cropHeight;
  const context = canvas.getContext("2d");
  if (!context) return file;

  context.filter = `${settings.grayscale ? "grayscale(1)" : ""} contrast(${settings.contrast}%)`.trim();
  context.translate(canvas.width / 2, canvas.height / 2);
  context.rotate((settings.rotation * Math.PI) / 180);
  context.drawImage(bitmap, cropX, cropY, cropWidth, cropHeight, -cropWidth / 2, -cropHeight / 2, cropWidth, cropHeight);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
  return blob ?? file;
};

export default function App() {
  const [uiLanguage, setUiLanguage] = useState<UiLanguage>("ko");
  const [mode, setMode] = useState<ExtractionMode>("settlement");
  const [language, setLanguage] = useState<OcrLanguage>("eng+kor");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState(sampleTextByMode.settlement);
  const [grid, setGrid] = useState<DataGrid>(seedGrid);
  const [ocrResult, setOcrResult] = useState<OcrResult | null>(null);
  const [ocrStatus, setOcrStatus] = useState<string>(uiCopy.ko.idle);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [isRunningOcr, setIsRunningOcr] = useState(false);
  const [maskSensitive, setMaskSensitive] = useState(true);
  const [preprocess, setPreprocess] = useState<PreprocessSettings>(defaultPreprocess);
  const [reviewCursor, setReviewCursor] = useState(0);
  const [activeMobileView, setActiveMobileView] = useState<"setup" | "source" | "review">("setup");
  const inputRef = useRef<HTMLInputElement>(null);
  const copy = uiCopy[uiLanguage];

  const issues = useMemo(() => validateGrid(grid), [grid]);
  const reviewQueue = useMemo(
    () =>
      issues.filter(
        (issue): issue is ValidationIssue & { row: number; col: number } =>
          issue.code === "low_confidence" && issue.row !== undefined && issue.col !== undefined
      ),
    [issues]
  );
  const focusedCell = reviewQueue[reviewCursor % Math.max(reviewQueue.length, 1)];
  const lowConfidenceCount = useMemo(
    () => grid.flat().filter((cell) => cell.confidence === "low").length,
    [grid]
  );
  const rowCountText = uiLanguage === "ko" ? `${grid.length}${copy.rowsDetected}` : `${grid.length} ${copy.rowsDetected}`;
  const focusedCellText = focusedCell
    ? `R${focusedCell.row + 1} C${focusedCell.col + 1}: ${focusedCell.message}`
    : copy.noReviewQueue;

  useEffect(() => {
    setReviewCursor(0);
  }, [grid]);

  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const file = [...(event.clipboardData?.files ?? [])].find((item) =>
        item.type.startsWith("image/")
      );
      const text = event.clipboardData?.getData("text/plain");
      if (file) {
        event.preventDefault();
        loadImage(file);
      } else if (text?.trim()) {
        setRawText(text);
        setGrid(parseTextToGrid(text, mode));
      }
    };

    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [mode]);

  const loadImage = (file: File) => {
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
    setOcrResult(null);
    setOcrStatus(copy.imageLoaded);
    setOcrProgress(0);
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const file = [...event.dataTransfer.files].find((item) => item.type.startsWith("image/"));
    if (file) loadImage(file);
  };

  const runExtractionFromText = (text = rawText) => {
    const parsed = parseTextToGrid(text, mode);
    setGrid(parsed);
  };

  const runImageOcr = async () => {
    if (!imageFile) {
      setOcrStatus(copy.imageRequired);
      return;
    }

    setIsRunningOcr(true);
    setOcrStatus(copy.startingOcr);
    setOcrProgress(0);
    try {
      const ocrSource = await preprocessImageForOcr(imageFile, preprocess);
      const result = await runOcr(ocrSource, language, (message, progress) => {
        setOcrStatus(message);
        setOcrProgress(progress);
      });
      setOcrResult(result);
      setRawText(result.text);
      setGrid(parseTextToGrid(result.text, mode));
      setOcrStatus(`${copy.ocrComplete} (${Math.round(result.confidence)} confidence)`);
      setOcrProgress(100);
    } catch (error) {
      setOcrStatus(error instanceof Error ? error.message : copy.ocrFailed);
    } finally {
      setIsRunningOcr(false);
    }
  };

  const updateCell = (rowIndex: number, colIndex: number, value: string) => {
    setGrid((current) =>
      current.map((row, r) =>
        r === rowIndex
          ? row.map((cell, c) =>
              c === colIndex ? { ...cell, value, confidence: "high" as const } : cell
            )
          : row
      )
    );
  };

  const setSample = () => {
    const sample = sampleTextByMode[mode];
    setRawText(sample);
    setGrid(parseTextToGrid(sample, mode));
    setOcrStatus(copy.sampleLoaded);
  };

  const reset = () => {
    setImageFile(null);
    setImageUrl("");
    setRawText(sampleTextByMode.settlement);
    setGrid(seedGrid);
    setOcrResult(null);
    setOcrStatus(copy.idle);
    setOcrProgress(0);
    setPreprocess(defaultPreprocess);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark">
            <Grid3X3 size={18} />
          </div>
          <div>
            <h1>Screenshot-to-Spreadsheet</h1>
            <p>{copy.subtitle}</p>
          </div>
        </div>
        <div className="topbar-actions">
          <button
            className="icon-button"
            type="button"
            onClick={() => setUiLanguage((current) => (current === "ko" ? "en" : "ko"))}
          >
            {copy.languageToggle}
          </button>
          <span className="status-pill">
            <ShieldCheck size={16} />
            {copy.noUpload}
          </span>
          <a
            className="icon-button"
            href="https://github.com/cloud7-dev/screenshot-to-spreadsheet"
            target="_blank"
            rel="noreferrer"
          >
            <Github size={18} />
            <span>GitHub</span>
          </a>
        </div>
      </header>

      <nav className="mobile-tabs" aria-label={copy.mobileSections}>
        {[
          ["setup", copy.setupTab],
          ["source", copy.sourceTab],
          ["review", copy.reviewTab]
        ].map(([id, label]) => (
          <button
            className={`mobile-tab ${activeMobileView === id ? "active" : ""}`}
            key={id}
            type="button"
            onClick={() => setActiveMobileView(id as "setup" | "source" | "review")}
          >
            {label}
          </button>
        ))}
      </nav>

      <main className="workspace">
        <aside className={`side-panel left-panel setup-panel mobile-view ${activeMobileView === "setup" ? "mobile-visible" : ""}`}>
          <section className="panel-section">
            <div className="section-title">
              <FileImage size={16} />
              <span>{copy.input}</span>
            </div>
            <div
              className="dropzone"
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={24} />
              <strong>{copy.dropStrong}</strong>
              <span>{copy.dropHint}</span>
            </div>
            <input
              ref={inputRef}
              className="hidden-input"
              type="file"
              accept="image/*"
              onChange={(event) => {
                const file = event.currentTarget.files?.[0];
                if (file) loadImage(file);
              }}
            />
          </section>

          <section className="panel-section">
            <div className="section-title">
              <ScanLine size={16} />
              <span>{copy.mode}</span>
            </div>
            <div className="mode-list">
              {modes[uiLanguage].map((item) => (
                <button
                  className={`mode-button ${mode === item.id ? "selected" : ""}`}
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMode(item.id);
                    setRawText(sampleTextByMode[item.id]);
                    setGrid(parseTextToGrid(sampleTextByMode[item.id], item.id));
                  }}
                >
                  <span>{item.label}</span>
                  <small>{item.description}</small>
                </button>
              ))}
            </div>
          </section>

          <section className="panel-section">
            <div className="section-title">
              <Sparkles size={16} />
              <span>{copy.ocr}</span>
            </div>
            <label className="field-label" htmlFor="language">
              {copy.languagePreset}
            </label>
            <select
              id="language"
              value={language}
              onChange={(event) => setLanguage(event.target.value as typeof language)}
            >
              {languageOptions.map((item) => (
                <option value={item.value} key={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
            <button className="primary-button" type="button" onClick={runImageOcr} disabled={isRunningOcr}>
              <ScanLine size={17} />
              {isRunningOcr ? copy.runningOcr : copy.extractFromImage}
            </button>
            <div className="progress-track" aria-label="OCR progress">
              <span style={{ width: `${ocrProgress}%` }} />
            </div>
            <p className="muted-text">{ocrStatus}</p>
          </section>

          <section className="panel-section preprocess-box">
            <div className="section-title">
              <ScanLine size={16} />
              <span>{copy.preprocessing}</span>
            </div>
            <div className="control-grid">
              <label className="field-label" htmlFor="rotation">
                {copy.rotate}
              </label>
              <select
                id="rotation"
                value={preprocess.rotation}
                onChange={(event) =>
                  setPreprocess((current) => ({
                    ...current,
                    rotation: Number(event.currentTarget.value) as PreprocessSettings["rotation"]
                  }))
                }
              >
                <option value={0}>0</option>
                <option value={90}>90</option>
                <option value={180}>180</option>
                <option value={270}>270</option>
              </select>
              <label className="field-label" htmlFor="contrast">
                {copy.contrast}
              </label>
              <select
                id="contrast"
                value={preprocess.contrast}
                onChange={(event) =>
                  setPreprocess((current) => ({
                    ...current,
                    contrast: Number(event.currentTarget.value) as PreprocessSettings["contrast"]
                  }))
                }
              >
                <option value={100}>100%</option>
                <option value={130}>130%</option>
                <option value={160}>160%</option>
              </select>
            </div>
            <label className="check-row">
              <input
                type="checkbox"
                checked={preprocess.grayscale}
                onChange={(event) =>
                  setPreprocess((current) => ({ ...current, grayscale: event.currentTarget.checked }))
                }
              />
              {copy.grayscale}
            </label>
            <label className="check-row">
              <input
                type="checkbox"
                checked={preprocess.crop}
                onChange={(event) =>
                  setPreprocess((current) => ({ ...current, crop: event.currentTarget.checked }))
                }
              />
              {copy.cropPreview}
            </label>
          </section>

          <section className="panel-section privacy-box">
            <div className="section-title">
              <Lock size={16} />
              <span>{copy.privacy}</span>
            </div>
            <p>{copy.privacyText}</p>
            <label className="check-row">
              <input
                type="checkbox"
                checked={maskSensitive}
                onChange={(event) => setMaskSensitive(event.currentTarget.checked)}
              />
              {copy.maskSensitive}
            </label>
          </section>
        </aside>

        <section className={`canvas-panel source-panel mobile-view ${activeMobileView === "source" ? "mobile-visible" : ""}`}>
          <div className="canvas-toolbar">
            <div>
              <h2>{copy.sourceWorkspace}</h2>
              <p>{copy.sourceText}</p>
            </div>
            <div className="toolbar-actions">
              <button type="button" onClick={setSample}>
                <Clipboard size={16} />
                {copy.loadSample}
              </button>
              <button type="button" onClick={reset}>
                <RotateCcw size={16} />
                {copy.reset}
              </button>
            </div>
          </div>

          <div className="preview-area">
            {imageUrl ? (
              <div className="image-stage">
                <img
                  src={imageUrl}
                  alt="Local source preview"
                  style={{
                    filter: `${preprocess.grayscale ? "grayscale(1)" : ""} contrast(${preprocess.contrast}%)`.trim(),
                    transform: `rotate(${preprocess.rotation}deg)`
                  }}
                />
                {preprocess.crop ? <div className="crop-frame" /> : null}
                <div className="guide-line horizontal h1" />
                <div className="guide-line horizontal h2" />
                <div className="guide-line vertical v1" />
                <div className="guide-line vertical v2" />
                <span className="overlay-label">{copy.localPreview}</span>
              </div>
            ) : (
              <div className="empty-stage">
                <FileImage size={42} />
                <h3>{copy.noImage}</h3>
                <p>{copy.noImageHint}</p>
              </div>
            )}
          </div>

          <div className="text-parser">
            <label htmlFor="raw-text">{copy.rawText}</label>
            <textarea
              id="raw-text"
              value={rawText}
              onChange={(event) => setRawText(event.currentTarget.value)}
              spellCheck={false}
            />
            <button className="secondary-button" type="button" onClick={() => runExtractionFromText()}>
              {copy.parseText}
            </button>
          </div>
        </section>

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
                <button className="primary-button" type="button" onClick={() => exportCsv(grid)}>
                  <Download size={17} />
                  {copy.exportCsv}
                </button>
                <button
                  className="secondary-button"
                  type="button"
                  onClick={() => exportXlsx(grid, makeReviewRows(issues))}
                >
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
                    onClick={() =>
                      setReviewCursor((current) => (current + reviewQueue.length - 1) % reviewQueue.length)
                    }
                  >
                    {copy.previousIssue}
                  </button>
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => setReviewCursor((current) => (current + 1) % reviewQueue.length)}
                  >
                    {copy.nextIssue}
                  </button>
                </div>
              ) : null}
            </div>

            <div className="grid-section review-grid-section">
              <EditableGrid
                grid={grid}
                onUpdate={updateCell}
                maskSensitive={maskSensitive}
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
      </main>
    </div>
  );
}

function EditableGrid({
  grid,
  onUpdate,
  maskSensitive,
  focusedCell
}: {
  grid: DataGrid;
  onUpdate: (rowIndex: number, colIndex: number, value: string) => void;
  maskSensitive: boolean;
  focusedCell?: { row: number; col: number };
}) {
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
              value={maskSensitive ? maskSensitiveValue(cell.value) : cell.value}
              onChange={(event) => onUpdate(rowIndex, colIndex, event.currentTarget.value)}
              title={`Confidence: ${cell.confidence}`}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
