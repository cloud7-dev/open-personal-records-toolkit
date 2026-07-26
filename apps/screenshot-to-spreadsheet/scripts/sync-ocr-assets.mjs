import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const publicDir = join(root, "public");
const tesseractDir = join(publicDir, "tesseract");
const coreDir = join(publicDir, "tesseract-core");
const tessdataDir = join(publicDir, "tessdata");
const checkOnly = process.argv.includes("--check");

const languageAssets = ["eng", "kor"].map((lang) => ({
  lang,
  filename: `${lang}.traineddata.gz`,
  url: `https://cdn.jsdelivr.net/npm/@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`
}));

const ensureDir = (path) => {
  if (!checkOnly) mkdirSync(path, { recursive: true });
};

const requireFile = (path, label) => {
  if (!existsSync(path)) throw new Error(`${label} missing at ${path}`);
  const size = statSync(path).size;
  if (size === 0) throw new Error(`${label} is empty at ${path}`);
  return size;
};

const copyAsset = (source, target, label) => {
  requireFile(source, label);
  if (!checkOnly) copyFileSync(source, target);
  return requireFile(checkOnly ? target : source, label);
};

const downloadAsset = async ({ url, filename, lang }) => {
  const target = join(tessdataDir, filename);
  if (checkOnly) return requireFile(target, `${lang} OCR language asset`);
  if (existsSync(target) && statSync(target).size > 0) return statSync(target).size;

  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to download ${url}: ${response.status}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength === 0) throw new Error(`Downloaded empty OCR language asset from ${url}`);
  writeFileSync(target, bytes);
  return bytes.byteLength;
};

ensureDir(tesseractDir);
ensureDir(coreDir);
ensureDir(tessdataDir);

const workerSource = join(root, "node_modules/tesseract.js/dist/worker.min.js");
const workerTarget = join(tesseractDir, "worker.min.js");
const copied = [
  {
    name: "worker.min.js",
    bytes: checkOnly
      ? requireFile(workerTarget, "Tesseract worker")
      : copyAsset(workerSource, workerTarget, "Tesseract worker")
  }
];

const coreSourceDir = join(root, "node_modules/tesseract.js-core");
const coreFiles = readdirSync(coreSourceDir).filter((file) =>
  /^tesseract-core.*\.(wasm|wasm\.js)$/.test(file)
);

for (const file of coreFiles) {
  const source = join(coreSourceDir, file);
  const target = join(coreDir, basename(file));
  copied.push({
    name: file,
    bytes: checkOnly ? requireFile(target, `Tesseract core ${file}`) : copyAsset(source, target, `Tesseract core ${file}`)
  });
}

for (const asset of languageAssets) {
  copied.push({
    name: asset.filename,
    bytes: await downloadAsset(asset)
  });
}

console.log(
  `${checkOnly ? "ocr assets ok" : "ocr assets synced"}: ${copied
    .map((item) => `${item.name} (${Math.round(item.bytes / 1024)} KiB)`)
    .join(", ")}`
);
