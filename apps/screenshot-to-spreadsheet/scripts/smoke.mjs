import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(new URL("../", import.meta.url).pathname);
const buildDir = join(tmpdir(), "screenshot-to-spreadsheet-fixture-build");
const fixtureDir = join(root, "fixtures/parser");

rmSync(buildDir, { recursive: true, force: true });
mkdirSync(buildDir, { recursive: true });

const tsc = spawnSync(
  join(root, "node_modules/.bin/tsc"),
  [
    "src/lib/parser.ts",
    "src/lib/validation.ts",
    "--target",
    "ES2022",
    "--module",
    "ES2022",
    "--moduleResolution",
    "Bundler",
    "--outDir",
    buildDir,
    "--skipLibCheck",
    "--strict",
    "--noEmit",
    "false"
  ],
  { cwd: root, encoding: "utf8" }
);

if (tsc.status !== 0) {
  throw new Error(`fixture build failed\n${tsc.stdout}\n${tsc.stderr}`);
}

const { parseTextToGrid, gridToRows } = await import(
  pathToFileURL(join(buildDir, "lib/parser.js")).href
);
const { validateGrid } = await import(pathToFileURL(join(buildDir, "lib/validation.js")).href);

const fixtureFiles = readdirSync(fixtureDir).filter((file) => file.endsWith(".json")).sort();

const assertDeepEqual = (actual, expected, label) => {
  const actualJson = JSON.stringify(actual);
  const expectedJson = JSON.stringify(expected);
  if (actualJson !== expectedJson) {
    throw new Error(`${label}\nexpected: ${expectedJson}\nactual:   ${actualJson}`);
  }
};

for (const fixtureFile of fixtureFiles) {
  const fixture = JSON.parse(readFileSync(join(fixtureDir, fixtureFile), "utf8"));
  const grid = parseTextToGrid(fixture.input, fixture.mode);
  const rows = gridToRows(grid);
  assertDeepEqual(rows, fixture.expectedRows, `${basename(fixtureFile)} rows`);

  if (fixture.expectedRowCount !== undefined && rows.length !== fixture.expectedRowCount) {
    throw new Error(
      `${basename(fixtureFile)} row count\nexpected: ${fixture.expectedRowCount}\nactual:   ${rows.length}`
    );
  }

  if (fixture.expectedCsvHeader !== undefined) {
    const header = rows[0]?.join(",") ?? "";
    assertDeepEqual(header, fixture.expectedCsvHeader, `${basename(fixtureFile)} CSV header`);
  }

  const issueCodes = [...new Set(validateGrid(grid).map((issue) => issue.code))].sort();
  const expectedIssueCodes = [...fixture.expectedIssueCodes].sort();
  assertDeepEqual(issueCodes, expectedIssueCodes, `${basename(fixtureFile)} validation issue codes`);
}

console.log(`smoke ok: ${fixtureFiles.length} parser fixtures passed`);
