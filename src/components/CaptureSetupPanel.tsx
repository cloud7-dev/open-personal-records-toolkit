import { FileImage, Lock, ScanLine, Sparkles, Upload } from "lucide-react";
import type { DragEvent, RefObject } from "react";
import type { ExtractionMode, PreprocessSettings, RedactionPreset, UiLanguage } from "../types";
import { languageOptions, modes, type OcrLanguage, uiCopy } from "../data/uiCopy";

type CaptureSetupPanelProps = {
  activeMobileView: "setup" | "source" | "review";
  uiLanguage: UiLanguage;
  mode: ExtractionMode;
  language: OcrLanguage;
  inputRef: RefObject<HTMLInputElement | null>;
  isRunningOcr: boolean;
  ocrProgress: number;
  ocrStatus: string;
  maskSensitive: boolean;
  redactionPreset: RedactionPreset;
  preprocess: PreprocessSettings;
  onDrop: (event: DragEvent<HTMLDivElement>) => void;
  onFile: (file: File) => void;
  onModeChange: (mode: ExtractionMode) => void;
  onLanguageChange: (language: OcrLanguage) => void;
  onRunOcr: () => void;
  onMaskSensitiveChange: (enabled: boolean) => void;
  onRedactionPresetChange: (preset: RedactionPreset) => void;
  onPreprocessChange: (settings: PreprocessSettings) => void;
};

export function CaptureSetupPanel({
  activeMobileView,
  uiLanguage,
  mode,
  language,
  inputRef,
  isRunningOcr,
  ocrProgress,
  ocrStatus,
  maskSensitive,
  redactionPreset,
  preprocess,
  onDrop,
  onFile,
  onModeChange,
  onLanguageChange,
  onRunOcr,
  onMaskSensitiveChange,
  onRedactionPresetChange,
  onPreprocessChange
}: CaptureSetupPanelProps) {
  const copy = uiCopy[uiLanguage];

  return (
    <aside className={`side-panel left-panel setup-panel mobile-view ${activeMobileView === "setup" ? "mobile-visible" : ""}`}>
      <section className="panel-section">
        <div className="section-title">
          <FileImage size={16} />
          <span>{copy.input}</span>
        </div>
        <div
          className="dropzone"
          onDragOver={(event) => event.preventDefault()}
          onDrop={onDrop}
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
            if (file) onFile(file);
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
              onClick={() => onModeChange(item.id)}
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
        <select id="language" value={language} onChange={(event) => onLanguageChange(event.target.value as OcrLanguage)}>
          {languageOptions.map((item) => (
            <option value={item.value} key={item.value}>
              {item.label}
            </option>
          ))}
        </select>
        <button className="primary-button" type="button" onClick={onRunOcr} disabled={isRunningOcr}>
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
              onPreprocessChange({
                ...preprocess,
                rotation: Number(event.currentTarget.value) as PreprocessSettings["rotation"]
              })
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
              onPreprocessChange({
                ...preprocess,
                contrast: Number(event.currentTarget.value) as PreprocessSettings["contrast"]
              })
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
            onChange={(event) => onPreprocessChange({ ...preprocess, grayscale: event.currentTarget.checked })}
          />
          {copy.grayscale}
        </label>
        <label className="check-row">
          <input
            type="checkbox"
            checked={preprocess.crop}
            onChange={(event) => onPreprocessChange({ ...preprocess, crop: event.currentTarget.checked })}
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
            onChange={(event) => onMaskSensitiveChange(event.currentTarget.checked)}
          />
          {copy.maskSensitive}
        </label>
        <label className="field-label" htmlFor="redaction-preset">
          {copy.redactionPreset}
        </label>
        <select
          id="redaction-preset"
          value={redactionPreset}
          onChange={(event) => onRedactionPresetChange(event.currentTarget.value as RedactionPreset)}
          disabled={!maskSensitive}
        >
          <option value="basic">{copy.redactionBasic}</option>
          <option value="finance">{copy.redactionFinance}</option>
          <option value="share">{copy.redactionShare}</option>
        </select>
      </section>
    </aside>
  );
}
