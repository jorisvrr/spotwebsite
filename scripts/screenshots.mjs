// Captures screenshots of the running site and measures the first-viewport composition.
//
// Usage: BASE_URL=http://localhost:3000 node scripts/screenshots.mjs [outDir]
// Output: <outDir>/*.png and <outDir>/composition.json (default outDir: docs/screenshots)
import { chromium, devices } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const base = process.env.BASE_URL ?? "http://localhost:3000";
const outDir = path.resolve(process.argv[2] ?? "docs/screenshots");
await mkdir(outDir, { recursive: true });

const desktopUA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36";

const shots = [
  { name: "home-1440x900", path: "/", viewport: { width: 1440, height: 900 }, userAgent: desktopUA },
  { name: "home-1536x864", path: "/", viewport: { width: 1536, height: 864 }, userAgent: desktopUA },
  { name: "home-1920x1080", path: "/", viewport: { width: 1920, height: 1080 }, userAgent: desktopUA },
  { name: "home-1024x768", path: "/", viewport: { width: 1024, height: 768 }, userAgent: desktopUA },
  { name: "home-768x1024", path: "/", ...devices["iPad Mini"] },
  { name: "home-390x844", path: "/", ...devices["iPhone 14"] },
  { name: "home-full-1440", path: "/", viewport: { width: 1440, height: 900 }, userAgent: desktopUA, fullPage: true },
  { name: "home-full-390", path: "/", ...devices["iPhone 14"], fullPage: true },
  { name: "download-macos-1440", path: "/download", viewport: { width: 1440, height: 900 }, userAgent: desktopUA, fullPage: true },
  { name: "download-ios-390", path: "/download", ...devices["iPhone 14"], fullPage: true },
  { name: "download-android-430", path: "/download", ...devices["Pixel 7"], fullPage: true },
  { name: "download-windows-1536", path: "/download?platform=windows", viewport: { width: 1536, height: 864 }, userAgent: desktopUA },
];

const browser = await chromium.launch();
const composition = [];
for (const shot of shots) {
  const { name, path: route, fullPage, ...options } = shot;
  const context = await browser.newContext({ ...options, reducedMotion: "no-preference" });
  const page = await context.newPage();
  await page.goto(base + route, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  if (route === "/") {
    // Freeze the video on its first frame so screenshots are deterministic.
    await page.evaluate(() => {
      const video = document.querySelector("video");
      if (video) {
        video.pause();
        video.currentTime = 0;
      }
    });
    const metrics = await page.evaluate(() => {
      const video = document.querySelector("video").getBoundingClientRect();
      const visible = Math.max(0, Math.min(window.innerHeight, video.bottom) - Math.max(0, video.top));
      return {
        viewport: `${window.innerWidth}x${window.innerHeight}`,
        videoTop: Math.round(video.top),
        videoWidth: Math.round(video.width),
        videoHeight: Math.round(video.height),
        visiblePercent: Math.round((visible / video.height) * 100),
        horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    if (!fullPage) composition.push({ name, ...metrics });
  }
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(outDir, `${name}.png`), fullPage: Boolean(fullPage) });
  await context.close();
}
await browser.close();
await writeFile(path.join(outDir, "composition.json"), JSON.stringify(composition, null, 2) + "\n");
console.table(composition);
