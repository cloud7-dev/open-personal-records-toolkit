import { createWorker } from "tesseract.js";
import type { OcrResult, OcrToken } from "../types";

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
  const worker = await createWorker(language, 1, {
    logger: (event) => {
      onProgress(event.status, Math.round((event.progress ?? 0) * 100));
    }
  });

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
