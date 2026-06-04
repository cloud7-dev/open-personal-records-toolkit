import { Clipboard, FileImage, RotateCcw } from "lucide-react";
import type { PreprocessSettings, UiLanguage } from "../types";
import { uiCopy } from "../data/uiCopy";

type SourceWorkspaceProps = {
  activeMobileView: "setup" | "source" | "review";
  uiLanguage: UiLanguage;
  imageUrl: string;
  rawText: string;
  preprocess: PreprocessSettings;
  onRawTextChange: (text: string) => void;
  onParseText: () => void;
  onSetSample: () => void;
  onReset: () => void;
};

export function SourceWorkspace({
  activeMobileView,
  uiLanguage,
  imageUrl,
  rawText,
  preprocess,
  onRawTextChange,
  onParseText,
  onSetSample,
  onReset
}: SourceWorkspaceProps) {
  const copy = uiCopy[uiLanguage];

  return (
    <section className={`canvas-panel source-panel mobile-view ${activeMobileView === "source" ? "mobile-visible" : ""}`}>
      <div className="canvas-toolbar">
        <div>
          <h2>{copy.sourceWorkspace}</h2>
          <p>{copy.sourceText}</p>
        </div>
        <div className="toolbar-actions">
          <button type="button" onClick={onSetSample}>
            <Clipboard size={16} />
            {copy.loadSample}
          </button>
          <button type="button" onClick={onReset}>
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
          onChange={(event) => onRawTextChange(event.currentTarget.value)}
          spellCheck={false}
        />
        <button className="secondary-button" type="button" onClick={onParseText}>
          {copy.parseText}
        </button>
      </div>
    </section>
  );
}
