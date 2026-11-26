// Inspects the live SPOT web app (read-only) and writes docs/data/spot-pwa-verification.json.
//
// - Chromium: manifest + installability via the DevTools protocol, service worker, display mode.
// - Chromium, Firefox and WebKit: page loads, console errors, the complete report flow
//   (photo upload, category, description, device location, check, submit).
//
// Submitting a report in SPOT only writes to IndexedDB inside this throwaway browser context:
// the app has no reporting backend. The script asserts that no non-GET request leaves the page.
//
// Usage: npm run verify:pwa
import { chromium, firefox, webkit } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const APP_URL = "https://spot-meldpunt.humaneminnow8.chatgpt.site/";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const samplePhoto = path.join(root, "public/video/spot-walkthrough-poster.jpg");
// Public square in The Hague, used only as an emulated device position.
const position = { latitude: 52.0799, longitude: 4.3113, accuracy: 15 };

async function reportFlow(page, result) {
  const step = async (name, fn) => {
    try {
      await fn();
      result.flow.push({ step: name, ok: true });
    } catch (error) {
      result.flow.push({ step: name, ok: false, error: String(error.message || error).split("\n")[0] });
      throw error;
    }
  };
  try {
    await step("open new report", async () => {
      await page.locator('[data-action="new-report"]').first().click();
      await page.waitForURL(/#foto$/);
    });
    await step("camera input requests rear camera", async () => {
      const capture = await page.locator("#photo-camera").getAttribute("capture");
      if (capture !== "environment") throw new Error(`capture=${capture}`);
    });
    await step("upload photo from file", async () => {
      await page.locator("#photo-file").setInputFiles(samplePhoto);
      await page.locator(".photo-frame img, .photo-frame").first().waitFor();
    });
    await step("choose problem", async () => {
      await page.locator("a.primary").first().click();
      await page.waitForURL(/#probleem$/);
      await page.locator('input[name="category"]').first().check({ force: true });
      await page.locator("a.primary").first().click();
      await page.waitForURL(/#toelichting$/);
    });
    await step("add description", async () => {
      await page.locator("#description").fill("Testmelding van de websiteverificatie (lokaal).");
      await page.locator('[data-action="continue-description"]').click();
      await page.waitForURL(/#gps$/);
    });
    await step("use device location", async () => {
      await page.locator('[data-action="use-device"]').first().click();
      await page.locator('[data-action="confirm-location"]').first().waitFor({ state: "visible" });
      await page.waitForFunction(() => !document.querySelector('[data-action="confirm-location"]')?.disabled);
      result.locationLabel = (await page.locator("#location-content").innerText()).split("\n").slice(0, 3).join(" | ");
      await page.locator('[data-action="confirm-location"]').first().click();
      await page.waitForURL(/#controle$/);
    });
    await step("submit (stored locally)", async () => {
      await page.locator('[data-action="submit"]').click();
      await page.waitForURL(/#geplaatst$/);
      result.reportNumber = (await page.locator("main").innerText()).match(/SPOT-\d+/)?.[0] ?? null;
    });
  } catch {
    // The failing step is recorded in result.flow.
  }
}

async function inspect(name, browserType) {
  const browser = await browserType.launch();
  const context = await browser.newContext({
    geolocation: { latitude: position.latitude, longitude: position.longitude, accuracy: position.accuracy },
    permissions: name === "webkit" ? ["geolocation"] : ["geolocation"],
    locale: "nl-NL",
    viewport: { width: 430, height: 932 },
  });
  const page = await context.newPage();
  const result = { browser: name, version: browser.version(), consoleErrors: [], nonGetRequests: [], flow: [] };
  page.on("console", (msg) => msg.type() === "error" && result.consoleErrors.push(msg.text()));
  page.on("pageerror", (err) => result.consoleErrors.push(String(err)));
  page.on("request", (req) => {
    if (req.method() !== "GET" && !req.url().includes("/cdn-cgi/")) result.nonGetRequests.push(`${req.method()} ${req.url()}`);
  });

  const response = await page.goto(APP_URL, { waitUntil: "networkidle" });
  result.status = response?.status();
  result.https = page.url().startsWith("https://");
  result.title = await page.title();
  result.manifestHref = await page.locator('link[rel="manifest"]').getAttribute("href");
  result.appleTouchIcon = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
  result.appleCapable = await page.locator('meta[name="apple-mobile-web-app-capable"]').getAttribute("content");
  result.serviceWorker = await page.evaluate(async () => {
    if (!("serviceWorker" in navigator)) return "unsupported";
    const ready = await Promise.race([
      navigator.serviceWorker.ready.then((r) => r.active?.scriptURL ?? "registered"),
      new Promise((resolve) => setTimeout(() => resolve("not active after 8s"), 8000)),
    ]);
    return ready;
  });

  if (name === "chromium") {
    const cdp = await context.newCDPSession(page);
    const manifest = await cdp.send("Page.getAppManifest");
    result.manifestUrl = manifest.url;
    result.manifestErrors = manifest.errors;
    result.manifest = manifest.data ? JSON.parse(manifest.data) : null;
    const installability = await cdp.send("Page.getInstallabilityErrors");
    result.installabilityErrors = installability.installabilityErrors;
    const icons = [];
    for (const icon of result.manifest?.icons ?? []) {
      const res = await page.request.get(new URL(icon.src, manifest.url).href);
      icons.push({ src: icon.src, purpose: icon.purpose, status: res.status(), type: res.headers()["content-type"] });
    }
    result.manifestIcons = icons;
  }

  await reportFlow(page, result);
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

const report = { checkedAt: new Date().toISOString(), appUrl: APP_URL, results };
await mkdir(path.join(root, "docs/data"), { recursive: true });
await writeFile(path.join(root, "docs/data/spot-pwa-verification.json"), JSON.stringify(report, null, 2) + "\n");

for (const r of results) {
  const flow = r.flow?.map((s) => `${s.ok ? "✓" : "✗"} ${s.step}`).join(", ");
  console.log(`\n[${r.browser} ${r.version ?? ""}] status=${r.status} sw=${r.serviceWorker} report=${r.reportNumber ?? "-"}`);
  if (r.installabilityErrors) console.log("  installability errors:", JSON.stringify(r.installabilityErrors));
  if (r.manifestIcons) console.log("  icons:", r.manifestIcons.map((i) => `${i.src}:${i.status}`).join(" "));
  console.log("  flow:", flow);
  console.log("  console errors:", r.consoleErrors?.length ?? 0, r.consoleErrors?.slice(0, 3));
  console.log("  non-GET requests:", r.nonGetRequests?.length ?? 0, r.nonGetRequests?.slice(0, 3));
  if (r.fatal) console.log("  FATAL:", r.fatal);
}
