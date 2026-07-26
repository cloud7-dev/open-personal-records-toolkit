import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../", import.meta.url).pathname;
const scannedRoots = ["src", "public", "index.html"];
const ignoredPrefixes = ["public/tesseract/", "public/tesseract-core/", "public/tessdata/"];

const forbiddenPatterns = [
  { name: "sendBeacon", pattern: /\bnavigator\.sendBeacon\b|\bsendBeacon\s*\(/ },
  { name: "XMLHttpRequest", pattern: /\bXMLHttpRequest\b/ },
  { name: "WebSocket", pattern: /\bWebSocket\b/ },
  { name: "EventSource", pattern: /\bEventSource\b/ },
  { name: "axios", pattern: /\baxios\b/ },
  { name: "FormData", pattern: /\bFormData\b/ },
  { name: "localStorage", pattern: /\blocalStorage\b/ },
  { name: "sessionStorage", pattern: /\bsessionStorage\b/ }
];

const allowedFetchFiles = new Set(["public/sw.js"]);
const allowedExternalUrlPrefixes = [
  "https://github.com/cloud7-dev/screenshot-to-spreadsheet",
  "http://schemas.openxmlformats.org/"
];

const walk = (relativePath) => {
  const absolutePath = join(root, relativePath);
  if (!existsSync(absolutePath)) return [];
  const stats = statSync(absolutePath);
  if (stats.isFile()) return [relativePath];
  return readdirSync(absolutePath).flatMap((name) => walk(join(relativePath, name)));
};

const sourceFiles = scannedRoots
  .flatMap(walk)
  .filter((file) => !ignoredPrefixes.some((prefix) => file.startsWith(prefix)))
  .filter((file) => /\.(tsx?|jsx?|html|mjs)$/.test(file));

const findings = [];

for (const file of sourceFiles) {
  const text = readFileSync(join(root, file), "utf8");
  for (const { name, pattern } of forbiddenPatterns) {
    if (pattern.test(text)) findings.push(`${file}: forbidden browser network/storage API: ${name}`);
  }

  if (!allowedFetchFiles.has(file) && /\bfetch\s*\(/.test(text)) {
    findings.push(`${file}: fetch() is not allowed in app code`);
  }

  const externalUrls = [...text.matchAll(/https?:\/\/[^"'\s)]+/g)].map((match) => match[0]);
  for (const url of externalUrls) {
    if (!allowedExternalUrlPrefixes.some((prefix) => url.startsWith(prefix))) {
      findings.push(`${file}: unexpected external URL ${url}`);
    }
  }
}

const serviceWorker = sourceFiles.includes("public/sw.js")
  ? readFileSync(join(root, "public/sw.js"), "utf8")
  : "";

if (serviceWorker && !/event\.request\.method !== "GET"/.test(serviceWorker)) {
  findings.push("public/sw.js: service worker must ignore non-GET requests");
}

if (findings.length > 0) {
  console.error("privacy check failed");
  for (const finding of findings) console.error(`- ${finding}`);
  process.exit(1);
}

console.log(`privacy ok: scanned ${sourceFiles.length} files`);
