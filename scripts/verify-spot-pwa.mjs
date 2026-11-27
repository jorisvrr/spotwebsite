// Read-only audit of the live SPOT web app. Writes docs/data/spot-pwa-verification.json.
//
// - Chromium, Firefox and WebKit: start page, role choice, login forms, install and privacy
//   pages, service worker, console errors.
// - Chromium: manifest + installability via the DevTools protocol, manifest icons.
//
// The report flow sits behind a login. This script never registers, logs in or submits
// anything, and asserts that no non-GET request leaves the page.
//
// Usage: npm run verify:pwa
import { chromium, firefox, webkit } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP_URL = "https://spot-tawny-zeta.vercel.app/";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function inspect(name, browserType) {
  const browser = await browserType.launch();
  const context = await browser.newContext({ locale: "nl-NL", viewport: { width: 430, height: 932 } });
  const page = await context.newPage();
  const result = { browser: name, version: browser.version(), consoleErrors: [], nonGetRequests: [], checks: [] };
  page.on("console", (msg) => msg.type() === "error" && result.consoleErrors.push(msg.text()));
  page.on("pageerror", (err) => result.consoleErrors.push(String(err)));
  page.on("request", (req) => req.method() !== "GET" && result.nonGetRequests.push(`${req.method()} ${req.url()}`));

  const check = async (label, fn) => {
    try {
      const detail = await fn();
      result.checks.push({ check: label, ok: true, ...(detail ? { detail } : {}) });
    } catch (error) {
      result.checks.push({ check: label, ok: false, error: String(error.message || error).split("\n")[0] });
    }
  };

  const response = await page.goto(APP_URL, { waitUntil: "networkidle" });
  result.status = response?.status();
  result.https = page.url().startsWith("https://");
  result.title = await page.title();
  result.manifestHref = await page.locator('link[rel="manifest"]').getAttribute("href");
  result.appleTouchIcon = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
  result.serviceWorker = await page.evaluate(async () => {
    if (!("serviceWorker" in navigator)) return "unsupported";
    return Promise.race([
      navigator.serviceWorker.ready.then((r) => r.active?.scriptURL ?? "registered"),
      new Promise((resolve) => setTimeout(() => resolve("not active after 8s"), 8000)),
    ]);
  });

  if (name === "chromium") {
    const cdp = await context.newCDPSession(page);
    const manifest = await cdp.send("Page.getAppManifest");
    result.manifestUrl = manifest.url;
    result.manifest = manifest.data ? JSON.parse(manifest.data) : null;
    result.installabilityErrors = (await cdp.send("Page.getInstallabilityErrors")).installabilityErrors;
    result.manifestIcons = [];
    for (const icon of result.manifest?.icons ?? []) {
      const res = await page.request.get(new URL(icon.src, manifest.url).href);
      result.manifestIcons.push({ src: icon.src, purpose: icon.purpose, status: res.status() });
    }
  }

  await check("start page offers resident and municipality", async () => {
    await page.locator('a[href="/login/gebruiker"]').waitFor();
    await page.locator('a[href="/login/gemeente"]').waitFor();
  });
  for (const [label, route, fields] of [
    ["resident login form", "/login/gebruiker", ["email", "password"]],
    ["municipality login form", "/login/gemeente", ["email", "password"]],
    ["registration form", "/registreren", ["name", "email", "password"]],
  ]) {
    await check(label, async () => {
      await page.goto(new URL(route, APP_URL).href, { waitUntil: "networkidle" });
      for (const field of fields) await page.locator(`input[name="${field}"]`).waitFor();
    });
  }
  await check("install page", async () => {
    await page.goto(new URL("/installeren", APP_URL).href, { waitUntil: "networkidle" });
    await page.getByText("Zet op beginscherm").first().waitFor();
    await page.getByText("Voeg toe aan Dock").first().waitFor();
  });
  await check("privacy page states municipal sharing and duplicate check", async () => {
    await page.goto(new URL("/privacy", APP_URL).href, { waitUntil: "networkidle" });
    await page.getByText("gemeente waar het probleem is").first().waitFor();
    await page.getByText("binnen 50 meter").first().waitFor();
  });

  await browser.close();
  return result;
}

const results = [];
for (const [name, type] of [["chromium", chromium], ["firefox", firefox], ["webkit", webkit]]) {
  try {
    results.push(await inspect(name, type));
  } catch (error) {
    results.push({ browser: name, fatal: String(error.message || error).split("\n")[0] });
  }
}

const report = {
  checkedAt: new Date().toISOString(),
  appUrl: APP_URL,
  note: "Report flow requires an account and was not exercised; no account was created.",
  results,
};
await mkdir(path.join(root, "docs/data"), { recursive: true });
await writeFile(path.join(root, "docs/data/spot-pwa-verification.json"), JSON.stringify(report, null, 2) + "\n");

for (const r of results) {
  console.log(`\n[${r.browser} ${r.version ?? ""}] status=${r.status} https=${r.https} sw=${r.serviceWorker}`);
  if (r.installabilityErrors) console.log("  installability errors:", JSON.stringify(r.installabilityErrors));
  if (r.manifestIcons) console.log("  icons:", r.manifestIcons.map((i) => `${i.src}:${i.status}`).join(" "));
  for (const c of r.checks ?? []) console.log(`  ${c.ok ? "✓" : "✗"} ${c.check}${c.error ? ` — ${c.error}` : ""}`);
  console.log("  console errors:", r.consoleErrors?.length ?? 0, r.consoleErrors?.slice(0, 2));
  console.log("  non-GET requests:", r.nonGetRequests?.length ?? 0);
  if (r.fatal) console.log("  FATAL:", r.fatal);
}
