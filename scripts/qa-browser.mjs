import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const appPort = process.env.APP_PORT ?? "5179";
const appUrl = process.env.APP_URL ?? `http://127.0.0.1:${appPort}/`;
const appOrigin = new URL(appUrl).origin;
const chromePath =
  process.env.CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const outputDir = new URL("../outputs/", import.meta.url).pathname;
const downloadDir = "/private/tmp/screenshot-to-spreadsheet-downloads";
const profileDir = "/private/tmp/screenshot-to-spreadsheet-chrome-profile";
const port =
  Number(process.env.CHROME_DEBUG_PORT) || 9300 + Math.floor(Math.random() * 500);
let appServer = null;

mkdirSync(outputDir, { recursive: true });
rmSync(downloadDir, { force: true, recursive: true });
rmSync(profileDir, { force: true, recursive: true });
mkdirSync(downloadDir, { recursive: true });

if (!existsSync(chromePath)) {
  throw new Error(`Chrome executable was not found at ${chromePath}`);
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const waitForHttp = async (url, label) => {
  for (let i = 0; i < 60; i += 1) {
    try {
      const response = await fetch(url, { method: "HEAD" });
      if (response.ok) return;
    } catch {
      // Retry until the process has finished starting.
    }
    await sleep(250);
  }
  throw new Error(`${label} did not become reachable at ${url}`);
};

const ensureAppServer = async () => {
  try {
    const response = await fetch(appUrl, { method: "HEAD" });
    if (response.ok) return;
  } catch {
    // Start a local Vite server below.
  }

  appServer = spawn("npm", ["run", "dev", "--", "--port", appPort, "--strictPort"], {
    cwd: new URL("../", import.meta.url).pathname,
    stdio: "ignore"
  });
  await waitForHttp(appUrl, "App server");
};

await ensureAppServer();

const chrome = spawn(
  chromePath,
  [
    "--headless=new",
    "--disable-gpu",
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    "about:blank"
  ],
  { stdio: "ignore" }
);

const getJson = async (url, options) => {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`${response.status} ${await response.text()}`);
  return response.json();
};

const waitForChrome = async () => {
  for (let i = 0; i < 50; i += 1) {
    try {
      await getJson(`http://127.0.0.1:${port}/json/version`);
      return;
    } catch {
      await sleep(200);
    }
  }
  throw new Error("Chrome did not start");
};

const connect = async () => {
  await waitForChrome();
  const page = await getJson(`http://127.0.0.1:${port}/json/new?${encodeURIComponent(appUrl)}`, {
    method: "PUT"
  });
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  const pending = new Map();
  const networkRequests = [];
  let id = 0;
  ws.onmessage = (event) => {
    const message = JSON.parse(event.data);
    if (message.method === "Network.requestWillBeSent") {
      networkRequests.push({
        url: message.params.request.url,
        method: message.params.request.method,
        type: message.params.type
      });
    }
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(JSON.stringify(message.error)));
      else resolve(message.result);
    }
  };
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const requestId = ++id;
      pending.set(requestId, { resolve, reject });
      ws.send(JSON.stringify({ id: requestId, method, params }));
    });
  return { ws, send, networkRequests };
};

const isAllowedNetworkRequest = (request) => {
  if (request.url.startsWith("data:") || request.url.startsWith("blob:")) return false;

  const url = new URL(request.url);
  const sameHostAndPort = url.hostname === "127.0.0.1" && url.port === appPort;
  if (url.origin === appOrigin || sameHostAndPort) return true;

  return false;
};

const ocrAssetPaths = [
  "/tesseract/worker.min.js",
  "/tesseract-core/tesseract-core.wasm.js",
  "/tesseract-core/tesseract-core.wasm",
  "/tesseract-core/tesseract-core-simd.wasm.js",
  "/tesseract-core/tesseract-core-simd.wasm",
  "/tesseract-core/tesseract-core-lstm.wasm.js",
  "/tesseract-core/tesseract-core-lstm.wasm",
  "/tesseract-core/tesseract-core-simd-lstm.wasm.js",
  "/tesseract-core/tesseract-core-simd-lstm.wasm",
  "/tessdata/eng.traineddata.gz",
  "/tessdata/kor.traineddata.gz"
];

const collectOcrAssetProof = async () => {
  const assets = [];
  for (const path of ocrAssetPaths) {
    const url = new URL(path, appUrl).href;
    const response = await fetch(url, { method: "HEAD" });
    assets.push({
      path,
      url,
      origin: new URL(url).origin,
      ok: response.ok,
      status: response.status,
      bytes: Number(response.headers.get("content-length") ?? 0)
    });
  }
  const missingAssets = assets.filter((asset) => !asset.ok || asset.origin !== appOrigin);
  if (missingAssets.length > 0) {
    throw new Error(`OCR asset proof failed: ${JSON.stringify(missingAssets, null, 2)}`);
  }
  return {
    allSameOrigin: assets.every((asset) => asset.origin === appOrigin),
    assets
  };
};

const waitForFile = async (extension) => {
  for (let i = 0; i < 40; i += 1) {
    const file = readdirSync(downloadDir).find((name) => name.endsWith(extension));
    if (file && !file.endsWith(".crdownload")) return join(downloadDir, file);
    await sleep(250);
  }
  throw new Error(`Downloaded ${extension} file was not created`);
};

try {
  const { ws, send, networkRequests } = await connect();
  const ocrAssetProof = await collectOcrAssetProof();
  await send("Page.enable");
  await send("Runtime.enable");
  await send("Network.enable");
  await send("Browser.setDownloadBehavior", {
    behavior: "allow",
    downloadPath: downloadDir
  });

  await send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 960,
    deviceScaleFactor: 1,
    mobile: false
  });
  await send("Page.navigate", { url: appUrl });
  await sleep(600);

  const desktopState = await send("Runtime.evaluate", {
    returnByValue: true,
    expression: `(() => ({
      title: document.title,
      h1: document.querySelector('h1')?.textContent,
      gridInputs: document.querySelectorAll('.grid-cell').length,
      issues: document.querySelectorAll('.issue').length,
      buttons: [...document.querySelectorAll('button')].map((button) => button.textContent.trim()),
      pageOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth
    }))()`
  });

  const desktopShot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  writeFileSync(
    join(outputDir, "qa-desktop-1440x960.png"),
    Buffer.from(desktopShot.data, "base64")
  );

  const redactionBefore = await send("Runtime.evaluate", {
    returnByValue: true,
    expression: `(() => {
      const select = document.querySelector('#redaction-preset');
      return {
        exists: !!select,
        disabled: select?.disabled ?? true,
        options: select ? [...select.options].map((option) => option.value) : []
      };
    })()`
  });
  await send("Runtime.evaluate", {
    expression: `(() => {
      const select = document.querySelector('#redaction-preset');
      if (!select) return;
      select.value = 'share';
      select.dispatchEvent(new Event('change', { bubbles: true }));
    })()`
  });
  await sleep(150);
  const redactionAfter = await send("Runtime.evaluate", {
    returnByValue: true,
    expression: `(() => ({
      preset: document.querySelector('#redaction-preset')?.value,
      firstNameCell: document.querySelectorAll('.grid-cell')[4]?.value
    }))()`
  });
  if (!redactionBefore.result.value.exists) throw new Error("Redaction preset control is missing");
  if (!redactionBefore.result.value.options.includes("share")) {
    throw new Error("Redaction preset control is missing share option");
  }
  if (redactionAfter.result.value.firstNameCell === "민수") {
    throw new Error("Share sample redaction did not mask the first name cell");
  }

  await send("Runtime.evaluate", {
    expression: `document.querySelectorAll('.mode-button')[2].click()`
  });
  await sleep(150);
  await send("Runtime.evaluate", {
    expression: `[...document.querySelectorAll('button')].find((button) => /Parse text to grid|텍스트를 표로 변환/.test(button.textContent)).click()`
  });
  await sleep(150);

  const transactionState = await send("Runtime.evaluate", {
    returnByValue: true,
    expression: `(() => ({
      selectedMode: document.querySelector('.mode-button.selected')?.textContent,
      rowsText: document.querySelector('.review-count')?.textContent,
      firstCells: [...document.querySelectorAll('.grid-cell')].slice(0, 8).map((input) => input.value),
      issues: document.querySelectorAll('.issue').length
    }))()`
  });

  await send("Runtime.evaluate", {
    expression: `[...document.querySelectorAll('button')].find((button) => /Export CSV|CSV 내보내기/.test(button.textContent)).click()`
  });
  const csvPath = await waitForFile(".csv");
  await send("Runtime.evaluate", {
    expression: `[...document.querySelectorAll('button')].find((button) => /Export XLSX|XLSX 내보내기/.test(button.textContent)).click()`
  });
  const xlsxPath = await waitForFile(".xlsx");

  const csvText = readFileSync(csvPath, "utf8");
  const xlsxBytes = readFileSync(xlsxPath);
  if (!csvText.includes("date,description,direction,amount,balance,source_line")) {
    throw new Error("CSV header was not exported correctly");
  }
  if (xlsxBytes.readUInt32LE(0) !== 0x04034b50) {
    throw new Error("XLSX is not a ZIP/OpenXML file");
  }
  const xlsxText = xlsxBytes.toString("utf8");
  for (const expected of ["xl/workbook.xml", "xl/worksheets/sheet1.xml", "xl/worksheets/sheet2.xml"]) {
    if (!xlsxText.includes(expected)) throw new Error(`XLSX missing ${expected}`);
  }

  await send("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 840,
    deviceScaleFactor: 2,
    mobile: true
  });
  await send("Page.navigate", { url: appUrl });
  await sleep(600);
  await send("Runtime.evaluate", {
    expression: `[...document.querySelectorAll('.mobile-tab')].find((button) => /Review|검수/.test(button.textContent))?.click()`
  });
  await sleep(150);
  const mobileState = await send("Runtime.evaluate", {
    returnByValue: true,
    expression: `(() => ({
      width: window.innerWidth,
      height: window.innerHeight,
      pageOverflowX: document.documentElement.scrollWidth > document.documentElement.clientWidth,
      h1Visible: !!document.querySelector('h1'),
      activeMobileTab: document.querySelector('.mobile-tab.active')?.textContent?.trim(),
      exportVisible: [...document.querySelectorAll('button')].some((button) => /Export XLSX|XLSX 내보내기/.test(button.textContent))
    }))()`
  });
  const mobileShot = await send("Page.captureScreenshot", { format: "png", fromSurface: true });
  writeFileSync(join(outputDir, "qa-mobile-390x840.png"), Buffer.from(mobileShot.data, "base64"));

  if (desktopState.result.value.pageOverflowX) throw new Error("Desktop page has horizontal overflow");
  if (mobileState.result.value.pageOverflowX) throw new Error("Mobile page has horizontal overflow");

  const uniqueNetworkRequests = [
    ...new Map(networkRequests.map((request) => [`${request.method} ${request.url}`, request])).values()
  ];
  const disallowedNetworkRequests = uniqueNetworkRequests.filter((request) => !isAllowedNetworkRequest(request));
  if (disallowedNetworkRequests.length > 0) {
    throw new Error(`Disallowed network requests: ${JSON.stringify(disallowedNetworkRequests, null, 2)}`);
  }

  writeFileSync(
    join(outputDir, "qa-report.json"),
    JSON.stringify(
      {
        appUrl,
        desktopState: desktopState.result.value,
        transactionState: transactionState.result.value,
        mobileState: mobileState.result.value,
        redactionState: {
          before: redactionBefore.result.value,
          after: redactionAfter.result.value
        },
        csvPath,
        xlsxPath,
        networkProof: {
          totalRequests: uniqueNetworkRequests.length,
          disallowedRequests: disallowedNetworkRequests,
          blobOrDataRequests: uniqueNetworkRequests.filter(
            (request) => request.url.startsWith("blob:") || request.url.startsWith("data:")
          ),
          allowedRequestOrigins: [
            ...new Set(
              uniqueNetworkRequests.map((request) => {
                const url = new URL(request.url);
                return url.origin;
              })
            )
          ].sort()
        },
        ocrAssetProof,
        screenshots: ["qa-desktop-1440x960.png", "qa-mobile-390x840.png"]
      },
      null,
      2
    )
  );

  ws.close();
  chrome.kill("SIGTERM");
  appServer?.kill("SIGTERM");
  console.log("qa ok");
} catch (error) {
  chrome.kill("SIGTERM");
  appServer?.kill("SIGTERM");
  console.error(error);
  process.exit(1);
}
