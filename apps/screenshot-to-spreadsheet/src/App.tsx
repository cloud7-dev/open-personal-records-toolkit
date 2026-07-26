import { useEffect, useMemo, useRef, useState } from "react";
import {
  Github,
  Grid3X3,
  ShieldCheck,
} from "lucide-react";
import type {
  DataGrid,
  ExtractionMode,
  OcrResult,
  PreprocessSettings,
  RedactionPreset,
  UiLanguage,
  ValidationIssue
} from "./types";
import { sampleTextByMode, seedGrid } from "./data/samples";
import { type OcrLanguage, uiCopy } from "./data/uiCopy";
import { CaptureSetupPanel } from "./components/CaptureSetupPanel";
import { SourceWorkspace } from "./components/SourceWorkspace";
import { ReviewWorkspace } from "./components/ReviewWorkspace";
import { parseTextToGrid } from "./lib/parser";
import { validateGrid } from "./lib/validation";
import { exportCsv, exportXlsx } from "./lib/exporters";
import { runOcr } from "./lib/ocr";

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
  const [redactionPreset, setRedactionPreset] = useState<RedactionPreset>("basic");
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

  const changeMode = (nextMode: ExtractionMode) => {
    setMode(nextMode);
    setRawText(sampleTextByMode[nextMode]);
    setGrid(parseTextToGrid(sampleTextByMode[nextMode], nextMode));
  };

  const reset = () => {
    setImageFile(null);
    setImageUrl("");
    setRawText(sampleTextByMode.settlement);
    setGrid(seedGrid);
    setOcrResult(null);
    setOcrStatus(copy.idle);
    setOcrProgress(0);
    setRedactionPreset("basic");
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
        <CaptureSetupPanel
          activeMobileView={activeMobileView}
          uiLanguage={uiLanguage}
          mode={mode}
          language={language}
          inputRef={inputRef}
          isRunningOcr={isRunningOcr}
          ocrProgress={ocrProgress}
          ocrStatus={ocrStatus}
          maskSensitive={maskSensitive}
          redactionPreset={redactionPreset}
          preprocess={preprocess}
          onDrop={handleDrop}
          onFile={loadImage}
          onModeChange={changeMode}
          onLanguageChange={setLanguage}
          onRunOcr={runImageOcr}
          onMaskSensitiveChange={setMaskSensitive}
          onRedactionPresetChange={setRedactionPreset}
          onPreprocessChange={setPreprocess}
        />
        <SourceWorkspace
          activeMobileView={activeMobileView}
          uiLanguage={uiLanguage}
          imageUrl={imageUrl}
          rawText={rawText}
          preprocess={preprocess}
          onRawTextChange={setRawText}
          onParseText={() => runExtractionFromText()}
          onSetSample={setSample}
          onReset={reset}
        />
        <ReviewWorkspace
          activeMobileView={activeMobileView}
          uiLanguage={uiLanguage}
          grid={grid}
          issues={issues}
          reviewQueue={reviewQueue}
          focusedCell={focusedCell}
          focusedCellText={focusedCellText}
          rowCountText={rowCountText}
          lowConfidenceCount={lowConfidenceCount}
          reviewCursor={reviewCursor}
          maskSensitive={maskSensitive}
          redactionPreset={redactionPreset}
          ocrResult={ocrResult}
          onReviewCursorChange={setReviewCursor}
          onUpdateCell={updateCell}
          onExportCsv={() => exportCsv(grid)}
          onExportXlsx={() => exportXlsx(grid, makeReviewRows(issues))}
        />
      </main>
    </div>
  );
}
