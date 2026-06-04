import { createWorker } from "tesseract.js";
import type { OcrResult, OcrToken } from "../types";

const localOcrOptions = {
  workerPath: "/tesseract/worker.min.js",
  corePath: "/tesseract-core",
  langPath: "/tessdata",
  gzip: true,
  workerBlobURL: false
};

type TesseractWord = {
  text: string;
  confidence: number;
  bbox: {
    x0: number;
    y0: number;
    x1: number;
    y1: number;
  };
};

type TesseractPageWithBlocks = {
  text: string;
  confidence: number;
  blocks: Array<{
    paragraphs: Array<{
      lines: Array<{
        words: TesseractWord[];
      }>;
    }>;
  }> | null;
};

export const runOcr = async (
  image: File | Blob | string,
  language: "eng" | "kor" | "eng+kor",
  onProgress: (message: string, progress: number) => void
): Promise<OcrResult> => {
  let worker: Awaited<ReturnType<typeof createWorker>>;
  try {
    worker = await createWorker(language, 1, {
      ...localOcrOptions,
      logger: (event) => {
        onProgress(event.status, Math.round((event.progress ?? 0) * 100));
      }
    });
  } catch (error) {
    throw new Error(
      `Local OCR assets could not be loaded. Run npm run ocr:assets and rebuild. ${
        error instanceof Error ? error.message : ""
      }`.trim()
    );
  }

  try {
    const result = await worker.recognize(image);
    const page = result.data as TesseractPageWithBlocks;
    const sourceWords =
      page.blocks?.flatMap((block) =>
        block.paragraphs.flatMap((paragraph) => paragraph.lines.flatMap((line) => line.words))
      ) ?? [];
    const words = sourceWords.map<OcrToken>((word) => ({
      text: word.text,
      confidence: word.confidence,
      bbox: word.bbox
    }));

    return {
      text: page.text,
      tokens: words,
      confidence: page.confidence
    };
  } finally {
    await worker.terminate();
  }
};
