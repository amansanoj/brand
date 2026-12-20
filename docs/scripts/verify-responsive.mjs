import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";

const DIST = path.resolve(process.cwd(), "docs/dist");
const SHOTS_DIR = process.env.SHOTS_DIR || "";
function findChromium() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const cacheDir = path.join(process.env.HOME || "", "Library/Caches/ms-playwright");
  if (fs.existsSync(cacheDir)) {
    const shells = fs
      .readdirSync(cacheDir)
      .filter((d) => d.startsWith("chromium_headless_shell-"))
      .sort()
      .reverse();
    for (const dir of shells) {
      const candidate = path.join(
        cacheDir,
        dir,
        "chrome-headless-shell-mac-arm64/chrome-headless-shell",
      );
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return "/usr/bin/chromium";
}

const CHROMIUM = findChromium();

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".woff2": "font/woff2",
};

const ROUTES = [
  "/",
  "/getting-started/design-philosophy/",
  "/getting-started/installation/",
  "/getting-started/theming/",
  "/integrations/html-css/",
  "/integrations/react-vite/",
  "/integrations/astro/",
  "/integrations/tailwind/",
  "/integrations/typescript-json/",
  "/foundations/colors/",
  "/foundations/typography/",
  "/foundations/spacing/",
  "/foundations/radius-borders/",
  "/foundations/surfaces-elevation/",
  "/foundations/motion/",
  "/foundations/breakpoints-layering/",
  "/identity/logo/",
  "/identity/application-icons/",
  "/identity/favicons-assets/",
  "/patterns/buttons-actions/",
  "/patterns/navigation-search/",
  "/patterns/forms-validation/",
  "/patterns/cards-overlays/",
  "/patterns/feedback-states/",
  "/guidelines/accessibility/",
  "/guidelines/consistency-mistakes/",
  "/guidelines/documentation-design/",
  "/engineering/token-architecture/",
  "/engineering/standards-testing/",
  "/agents/instructions/",
  "/agents/workflow/",
  "/agents/review-checklist/",
  "/agents/machine-readable/",
  "/reference/tokens/",
  "/reference/contrast/",
  "/reference/exports-changelog/",
];

const VIEWPORTS = [
  { w: 320, h: 568, mobile: true },
  { w: 375, h: 812, mobile: true },
  { w: 390, h: 844, mobile: true },
  { w: 430, h: 932, mobile: true },
  { w: 768, h: 1024, mobile: true },
  { w: 1024, h: 768, mobile: false },
  { w: 1440, h: 900, mobile: false },
  { w: 1920, h: 1080, mobile: false },
];

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  let rel = urlPath || "/";
  if (rel.endsWith("/")) rel += "index.html";
  let filePath = path.join(DIST, rel);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST, rel, "index.html");
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404).end("Not found");
    return;
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const port = server.address().port;
const baseUrl = `http://127.0.0.1:${port}`;

const userDataDir = fs.mkdtempSync("/tmp/qa-resp-");
const chrome = spawn(CHROMIUM, [
  "--headless=new",
  "--remote-debugging-port=0",
  `--user-data-dir=${userDataDir}`,
  "--no-sandbox",
  "--disable-gpu",
]);

const wsUrl = await new Promise((resolve, reject) => {
  let stderr = "";
  const timer = setTimeout(() => reject(new Error("Chrome timeout: " + stderr)), 10000);
  chrome.stderr.on("data", (chunk) => {
    stderr += chunk.toString();
    const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (m) {
      clearTimeout(timer);
      resolve(m[1]);
    }
  });
});

const httpBase = wsUrl.replace("ws://", "http://").split("/devtools/")[0];
const target = await fetch(`${httpBase}/json/new?about:blank`, { method: "PUT" }).then((r) =>
  r.json(),
);
const ws = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve) => ws.addEventListener("open", resolve));

let nextId = 1;
const pending = new Map();
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const { resolve, reject } = pending.get(msg.id);
    pending.delete(msg.id);
    if (msg.error) reject(new Error(msg.error.message));
    else resolve(msg.result);
  }
});

function cdp(method, params = {}) {
  const id = nextId++;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

await cdp("Page.enable");
await cdp("Runtime.enable");
await cdp("Network.enable");

const consoleErrors = [];
const failedRequests = [];
ws.addEventListener("message", (ev) => {
  const msg = JSON.parse(ev.data);
  if (msg.method === "Runtime.exceptionThrown") {
    consoleErrors.push(msg.params.exceptionDetails.text);
  }
  if (msg.method === "Network.responseReceived" && msg.params.response.status >= 400) {
    failedRequests.push(`${msg.params.response.status} ${msg.params.response.url}`);
  }
});

async function goto(route) {
  await cdp("Page.navigate", { url: `${baseUrl}${route}` });
  await new Promise((r) => setTimeout(r, 320));
}

async function evalJs(expression) {
  const res = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (res.exceptionDetails) throw new Error(res.exceptionDetails.text);
  return res.result?.value;
}

async function screenshot(name) {
  if (!SHOTS_DIR) return;
  const { data } = await cdp("Page.captureScreenshot", { format: "png" });
  fs.writeFileSync(path.join(SHOTS_DIR, name), Buffer.from(data, "base64"));
}

const failures = [];
let checks = 0;

for (const route of ROUTES) {
  await goto(route);
  for (const vp of VIEWPORTS) {
    await cdp("Emulation.setDeviceMetricsOverride", {
      width: vp.w,
      height: vp.h,
      deviceScaleFactor: 2,
      mobile: vp.mobile,
    });
    await new Promise((r) => setTimeout(r, 60));
    checks++;
    const res = await evalJs(`(() => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
      const lucide = document.querySelectorAll('svg.lucide').length;
      return { overflow, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, lucide };
    })()`);
    if (res.overflow) {
      failures.push(`OVERFLOW ${route} ${vp.w}x${vp.h}: ${res.scrollW} > ${res.innerW}`);
    }
    if (res.lucide > 0) {
      failures.push(`LUCIDE ${route} ${vp.w}x${vp.h}: ${res.lucide}`);
    }
  }
}

// Verify modal keyboard focus containment on /patterns/cards-overlays/
async function verifyModalFocus() {
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 2, mobile: false });
  await goto("/patterns/cards-overlays/");
  await new Promise((r) => setTimeout(r, 250));

  const pressKey = async (key, code, keyCode, modifiers = 0) => {
    await cdp("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, modifiers });
    await cdp("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode, modifiers });
    await new Promise((r) => setTimeout(r, 80));
  };
  const activeInfo = () => evalJs(`(() => {
    const el = document.activeElement;
    const d = document.querySelector('dialog');
    return {
      dialogOpen: !!d?.open,
      tag: el?.tagName,
      label: (el?.getAttribute('aria-label') || el?.textContent || '').trim(),
      insideDialog: !!(d && el && d.contains(el)),
      labelledby: d?.getAttribute('aria-labelledby') || '',
      describedby: d?.getAttribute('aria-describedby') || '',
    };
  })()`);

  // Open via trigger button
  await evalJs(`Array.from(document.querySelectorAll('button')).find(b => b.textContent?.includes('Open confirmation dialog'))?.click()`);
  await new Promise((r) => setTimeout(r, 120));
  const seq = [];
  seq.push(await activeInfo());
  for (let i = 0; i < 4; i++) {
    await pressKey("Tab", "Tab", 9, 0);
    seq.push(await activeInfo());
  }
  await pressKey("Tab", "Tab", 9, 8); // Shift+Tab from first -> last
  const reverseWrap = await activeInfo();

  if (!seq[0].dialogOpen || !seq[0].labelledby || !seq[0].describedby) {
    failures.push(`MODAL_ATTRS: ${JSON.stringify(seq[0])}`);
  }
  const expectedLabels = ["Close dialog", "Cancel", "Reset", "Close dialog", "Cancel"];
  const actualLabels = seq.map((s) => s.label);
  if (actualLabels.join("|") !== expectedLabels.join("|") || seq.some((s) => !s.insideDialog)) {
    failures.push(`MODAL_FORWARD_TRAP: got ${JSON.stringify(actualLabels)}, expected ${JSON.stringify(expectedLabels)}`);
  }
  if (!reverseWrap.insideDialog || reverseWrap.label !== "Close dialog") {
    failures.push(`MODAL_REVERSE_CHECK_1: got ${JSON.stringify(reverseWrap)}`);
  }
  await pressKey("Tab", "Tab", 9, 8); // Shift+Tab from Close dialog -> Reset
  const reverseToLast = await activeInfo();
  if (!reverseToLast.insideDialog || reverseToLast.label !== "Reset") {
    failures.push(`MODAL_REVERSE_WRAP: got ${JSON.stringify(reverseToLast)}`);
  }

  // Escape dismissal & focus restoration
  await pressKey("Escape", "Escape", 27, 0);
  await new Promise((r) => setTimeout(r, 120));
  const afterEsc = await activeInfo();
  if (afterEsc.dialogOpen || afterEsc.label !== "Open confirmation dialog") {
    failures.push(`MODAL_ESCAPE_RESTORE: got ${JSON.stringify(afterEsc)}`);
  }
  return { forward: actualLabels, reverseFromFirst: reverseToLast.label, afterEsc };
}

const modalFocus = await verifyModalFocus();

// Capture key mobile screenshots (dark mode, 390x844 iPhone 15)
if (SHOTS_DIR) {
  await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 2, mobile: true });
  for (const [route, file] of [
    ["/agents/machine-readable/", "mobile-machine-readable-dark.png"],
    ["/foundations/colors/", "mobile-colors-dark.png"],
    ["/reference/tokens/", "mobile-tokens-dark.png"],
    ["/patterns/buttons-actions/", "mobile-buttons-dark.png"],
  ]) {
    await goto(route);
    await evalJs(`document.documentElement.classList.add('dark')`);
    await new Promise((r) => setTimeout(r, 180));
    await screenshot(file);
  }
}

console.log(JSON.stringify({ routes: ROUTES.length, viewports: VIEWPORTS.length, checks, modalFocus, failures, consoleErrors, failedRequests }, null, 2));

ws.close();
chrome.kill();
server.close();
try {
  fs.rmSync(userDataDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 150 });
} catch {}
if (failures.length || consoleErrors.length || failedRequests.length) {
  process.exit(1);
}
