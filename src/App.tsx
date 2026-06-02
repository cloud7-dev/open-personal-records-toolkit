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
import type { DataGrid, ExtractionMode, GridCell, OcrResult, ValidationIssue } from "./types";
import { sampleTextByMode, seedGrid } from "./data/samples";
import { parseTextToGrid } from "./lib/parser";
import { validateGrid, maskSensitiveValue } from "./lib/validation";
import { exportCsv, exportXlsx } from "./lib/exporters";
import { runOcr } from "./lib/ocr";

const modes: Array<{ id: ExtractionMode; label: string; description: string }> = [
  { id: "table", label: "Table screenshot", description: "Rows, columns, copied grids" },
  { id: "settlement", label: "Kakao settlement", description: "Names, amounts, status" },
  { id: "transactions", label: "Transaction list", description: "Dates, direction, balances" }
];

const languageOptions = [
  { value: "eng+kor", label: "Korean + English" },
  { value: "kor", label: "Korean" },
  { value: "eng", label: "English" }
] as const;

const makeReviewRows = (issues: ValidationIssue[]) => [
  ["severity", "message", "row", "column"],
  ...issues.map((issue) => [
    issue.severity,
    issue.message,
    issue.row === undefined ? "" : String(issue.row + 1),
    issue.col === undefined ? "" : String(issue.col + 1)
  ])
];

export default function App() {
  const [mode, setMode] = useState<ExtractionMode>("settlement");
  const [language, setLanguage] = useState<(typeof languageOptions)[number]["value"]>("eng+kor");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState(sampleTextByMode.settlement);
  const [grid, setGrid] = useState<DataGrid>(seedGrid);
  const [ocrResult, setOcrResult] = useState<OcrResult | null>(null);
  const [ocrStatus, setOcrStatus] = useState("Idle");
  const [ocrProgress, setOcrProgress] = useState(0);
  const [isRunningOcr, setIsRunningOcr] = useState(false);
  const [maskSensitive, setMaskSensitive] = useState(true);
  const inputRef = useRef<HTMLInputElement>(null);

  const issues = useMemo(() => validateGrid(grid), [grid]);
  const lowConfidenceCount = useMemo(
    () => grid.flat().filter((cell) => cell.confidence === "low").length,
    [grid]
  );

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
    setOcrStatus("Image loaded locally");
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
      setOcrStatus("Load or paste an image first");
      return;
    }

    setIsRunningOcr(true);
    setOcrStatus("Starting OCR");
    setOcrProgress(0);
    try {
      const result = await runOcr(imageFile, language, (message, progress) => {
        setOcrStatus(message);
        setOcrProgress(progress);
      });
      setOcrResult(result);
      setRawText(result.text);
      setGrid(parseTextToGrid(result.text, mode));
      setOcrStatus(`OCR complete (${Math.round(result.confidence)} confidence)`);
      setOcrProgress(100);
    } catch (error) {
      setOcrStatus(error instanceof Error ? error.message : "OCR failed");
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
    setOcrStatus("Synthetic sample loaded");
  };

  const reset = () => {
    setImageFile(null);
    setImageUrl("");
    setRawText(sampleTextByMode.settlement);
    setGrid(seedGrid);
    setOcrResult(null);
    setOcrStatus("Idle");
    setOcrProgress(0);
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
            <p>Local-first OCR review desk</p>
          </div>
        </div>
        <div className="topbar-actions">
          <span className="status-pill">
            <ShieldCheck size={16} />
            No image upload
          </span>
          <a className="icon-button" href="https://github.com/" target="_blank" rel="noreferrer">
            <Github size={18} />
            <span>GitHub</span>
          </a>
        </div>
      </header>

      <main className="workspace">
        <aside className="side-panel left-panel">
          <section className="panel-section">
            <div className="section-title">
              <FileImage size={16} />
              <span>Input</span>
            </div>
            <div
              className="dropzone"
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={24} />
              <strong>Drop image or click to browse</strong>
              <span>Paste screenshots with Cmd/Ctrl+V</span>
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
              <span>Mode</span>
            </div>
            <div className="mode-list">
              {modes.map((item) => (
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
              <span>OCR</span>
            </div>
            <label className="field-label" htmlFor="language">
              Language preset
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
              {isRunningOcr ? "Running OCR" : "Extract from image"}
            </button>
            <div className="progress-track" aria-label="OCR progress">
              <span style={{ width: `${ocrProgress}%` }} />
            </div>
            <p className="muted-text">{ocrStatus}</p>
          </section>

          <section className="panel-section privacy-box">
            <div className="section-title">
              <Lock size={16} />
              <span>Privacy</span>
            </div>
            <p>Images stay in this browser session. Export files are generated locally.</p>
            <label className="check-row">
              <input
                type="checkbox"
                checked={maskSensitive}
                onChange={(event) => setMaskSensitive(event.currentTarget.checked)}
              />
              Mask sensitive-looking numbers
            </label>
          </section>
        </aside>

        <section className="canvas-panel">
          <div className="canvas-toolbar">
            <div>
              <h2>Source workspace</h2>
              <p>Paste an image, OCR it locally, or parse sample/plain text.</p>
            </div>
            <div className="toolbar-actions">
              <button type="button" onClick={setSample}>
                <Clipboard size={16} />
                Load sample
              </button>
              <button type="button" onClick={reset}>
                <RotateCcw size={16} />
                Reset
              </button>
            </div>
          </div>

          <div className="preview-area">
            {imageUrl ? (
              <div className="image-stage">
                <img src={imageUrl} alt="Local source preview" />
                <div className="crop-frame" />
                <div className="guide-line horizontal h1" />
                <div className="guide-line horizontal h2" />
                <div className="guide-line vertical v1" />
                <div className="guide-line vertical v2" />
                <span className="overlay-label">local preview</span>
              </div>
            ) : (
              <div className="empty-stage">
                <FileImage size={42} />
                <h3>No image loaded</h3>
                <p>Use a synthetic sample, paste text, or drop a screenshot here.</p>
              </div>
            )}
          </div>

          <div className="text-parser">
            <label htmlFor="raw-text">OCR / pasted text</label>
            <textarea
              id="raw-text"
              value={rawText}
              onChange={(event) => setRawText(event.currentTarget.value)}
              spellCheck={false}
            />
            <button className="secondary-button" type="button" onClick={() => runExtractionFromText()}>
              Parse text to grid
            </button>
          </div>
        </section>

        <aside className="side-panel right-panel">
          <section className="panel-section result-header">
            <div>
              <div className="section-title">
                <Grid3X3 size={16} />
                <span>Review grid</span>
              </div>
              <p>{grid.length} rows detected</p>
            </div>
            <div className="metric-stack">
              <strong>{lowConfidenceCount}</strong>
              <span>low confidence</span>
            </div>
          </section>

          <section className="grid-section">
            <EditableGrid grid={grid} onUpdate={updateCell} maskSensitive={maskSensitive} />
          </section>

          <section className="panel-section validation-panel">
            <div className="section-title">
              <AlertTriangle size={16} />
              <span>Validation</span>
            </div>
            <div className="issue-list">
              {issues.length === 0 ? (
                <p className="ok-text">No review warnings.</p>
              ) : (
                issues.slice(0, 5).map((issue) => (
                  <div className={`issue ${issue.severity}`} key={issue.id}>
                    {issue.message}
                  </div>
                ))
              )}
            </div>
          </section>

          <section className="panel-section export-panel">
            <button className="primary-button" type="button" onClick={() => exportCsv(grid)}>
              <Download size={17} />
              Export CSV
            </button>
            <button
              className="secondary-button"
              type="button"
              onClick={() => exportXlsx(grid, makeReviewRows(issues))}
            >
              <Download size={17} />
              Export XLSX
            </button>
          </section>

          {ocrResult ? (
            <section className="panel-section token-panel">
              <div className="section-title">
                <ScanLine size={16} />
                <span>OCR tokens</span>
              </div>
              <p>{ocrResult.tokens.length} tokens captured from local image.</p>
            </section>
          ) : null}
        </aside>
      </main>
    </div>
  );
}

function EditableGrid({
  grid,
  onUpdate,
  maskSensitive
}: {
  grid: DataGrid;
  onUpdate: (rowIndex: number, colIndex: number, value: string) => void;
  maskSensitive: boolean;
}) {
  return (
    <div className="data-grid" role="table">
      {grid.map((row, rowIndex) => (
        <div className={`grid-row ${rowIndex === 0 ? "header-row" : ""}`} role="row" key={rowIndex}>
          {row.map((cell: GridCell, colIndex) => (
            <input
              aria-label={`Row ${rowIndex + 1} column ${colIndex + 1}`}
              className={`grid-cell ${cell.confidence}`}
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
