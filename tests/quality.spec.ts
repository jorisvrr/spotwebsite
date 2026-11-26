import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { collectErrors } from "./helpers";

const pages = ["/", "/download", "/download?platform=ios"];

const viewports = [
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
  { width: 1536, height: 864 },
  { width: 1920, height: 1080 },
];

test.describe("Quality", () => {
  for (const route of pages) {
    test(`no console errors on ${route}`, async ({ page }) => {
      const errors = collectErrors(page);
      await page.goto(route, { waitUntil: "networkidle" });
      expect(errors).toEqual([]);
    });

    test(`no serious accessibility violations on ${route}`, async ({ page }) => {
      await page.goto(route);
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
      const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    });
  }

  for (const viewport of viewports) {
    test(`no horizontal overflow at ${viewport.width}x${viewport.height}`, async ({ browser }) => {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      for (const route of ["/", "/download"]) {
        await page.goto(route);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(overflow, `${route} overflows by ${overflow}px`).toBeLessThanOrEqual(0);
      }
      await context.close();
    });
  }

  test("first viewport shows most of the walkthrough on desktop", async ({ browser, browserName }) => {
    test.skip(browserName !== "chromium", "Layout is measured once.");
    for (const [viewport, minimum] of [
      [{ width: 1440, height: 900 }, 65],
      [{ width: 1536, height: 864 }, 60],
      [{ width: 1920, height: 1080 }, 90],
    ] as const) {
      const context = await browser.newContext({ viewport });
      const page = await context.newPage();
      await page.goto("/");
      await page.evaluate(() => document.fonts.ready);
      const visible = await page.evaluate(() => {
        const r = document.querySelector("video")!.getBoundingClientRect();
        return ((Math.min(window.innerHeight, r.bottom) - Math.max(0, r.top)) / r.height) * 100;
      });
      expect(visible, `${viewport.width}x${viewport.height}`).toBeGreaterThanOrEqual(minimum);
      // The CTA and the section heading are above the video, inside the first viewport.
      await expect(page.getByTestId("install-cta")).toBeInViewport();
      await expect(page.getByRole("heading", { name: "Van probleem naar melding." })).toBeInViewport();
      await context.close();
    }
  });

  test("keyboard users reach the skip link and see focus", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "WebKit does not move focus to links with Tab by default.");
    await page.goto("/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Direct naar de inhoud" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    await page.keyboard.press("Tab");
    const outline = await page.evaluate(() => getComputedStyle(document.activeElement!).outlineStyle);
    expect(outline).not.toBe("none");
  });

  test("internal links and assets resolve", async ({ page, request, browserName }) => {
    test.skip(browserName !== "chromium", "Link check runs once.");
    const seen = new Set<string>();
    for (const route of ["/", "/download"]) {
      await page.goto(route);
      const urls = await page.evaluate(() => [
        ...[...document.querySelectorAll("a[href]")].map((a) => (a as HTMLAnchorElement).href),
        ...[...document.querySelectorAll("img[src], source[src], link[rel~=icon], link[rel=apple-touch-icon]")].map(
          (el) => (el as HTMLImageElement).src || (el as HTMLLinkElement).href,
        ),
        (document.querySelector("video") as HTMLVideoElement | null)?.poster,
        (document.querySelector('meta[property="og:image"]') as HTMLMetaElement)?.content,
      ]);
      for (const url of urls) {
        if (!url) continue;
        const parsed = new URL(url, page.url());
        if (parsed.origin !== new URL(page.url()).origin) continue;
        parsed.hash = "";
        seen.add(parsed.pathname + parsed.search);
      }
    }
    for (const url of seen) {
      const response = await request.get(url);
      expect(response.status(), url).toBe(200);
    }
    expect(seen.size).toBeGreaterThan(5);
  });

  test("external links resolve", async ({ page, request, browserName }) => {
    test.skip(browserName !== "chromium", "Link check runs once.");
    test.skip(Boolean(process.env.OFFLINE), "Offline run");
    await page.goto("/");
    const external = await page.evaluate(() =>
      [...new Set([...document.querySelectorAll("a[href^='http']")].map((a) => (a as HTMLAnchorElement).href.split("#")[0]))],
    );
    for (const url of external) {
      const response = await request.get(url, { maxRedirects: 5 });
      expect(response.status(), url).toBeLessThan(400);
    }
  });

  test("metadata, favicon and Open Graph are present", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/SPOT/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Meld eenvoudig problemen/);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /spot-og\.png/);
    await expect(page.locator("html")).toHaveAttribute("lang", "nl");
    expect((await page.request.get("/favicon.ico")).status()).toBe(200);
    expect((await page.request.get("/apple-icon.png")).status()).toBe(200);
  });
});
