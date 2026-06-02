import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const read = (path) => readFileSync(join(root, path), "utf8");
const files = {
  html: read("index.html"),
  js: read("src/main.js"),
  css: read("src/styles.css"),
  readme: read("README.md")
};

const checks = [
  ["index mounts app", files.html.includes('<div id="app"></div>')],
  ["main script is loaded", files.html.includes("./src/main.js")],
  ["localStorage persistence exists", files.js.includes("localStorage") && files.js.includes("STORAGE_KEY")],
  ["seed data includes appliances", files.js.includes("Kitchen refrigerator") && files.js.includes("Heat pump")],
  ["seed data includes repair scenario", files.js.includes("Refrigerator compressor service") && files.js.includes("Bathroom tile replacement")],
  ["contractor directory exists", files.js.includes("CoolAir Service Co.") && files.js.includes("Stone & Seal Works")],
  ["document/photo handling exists", files.js.includes("fileToDataUrl") && files.js.includes("Document and photo appendix")],
  ["JSON import/export exists", files.js.includes("exportJson") && files.js.includes("importJson")],
  ["PDF print flow exists", files.js.includes("window.print") && files.css.includes("@media print")],
  ["filters exist", files.js.includes("Expiring warranties") && files.js.includes("Missing model/serial")],
  ["responsive CSS exists", files.css.includes("@media (max-width: 760px)")],
  ["README includes local-first positioning", files.readme.includes("local-first") && files.readme.includes("No account")],
  ["README includes GitHub topics", files.readme.includes("home-maintenance") && files.readme.includes("privacy-first")]
];

const failed = checks.filter(([, ok]) => !ok);
for (const [name, ok] of checks) {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
}

if (failed.length) {
  console.error(`\n${failed.length} validation checks failed.`);
  process.exit(1);
}

console.log(`\nAll ${checks.length} validation checks passed.`);
