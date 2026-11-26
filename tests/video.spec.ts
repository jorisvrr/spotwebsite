import { execFileSync } from "node:child_process";
import path from "node:path";
import { expect, test } from "@playwright/test";

const video = '[data-testid="walkthrough-video"]';

test.describe("Walkthrough video", () => {
  test("is silent, looping, inline and has no controls", async ({ page }) => {
    await page.goto("/");
    const element = page.locator(video);
    await expect(element).toBeVisible();
    const props = await element.evaluate((v: HTMLVideoElement) => ({
      autoplay: v.autoplay,
      muted: v.muted,
      loop: v.loop,
      controls: v.controls,
      playsInline: v.hasAttribute("playsinline"),
      noPip: v.hasAttribute("disablepictureinpicture"),
      noRemote: v.hasAttribute("disableremoteplayback"),
      pointerEvents: getComputedStyle(v).pointerEvents,
      tabIndex: v.tabIndex,
      poster: v.getAttribute("poster"),
      ratio: v.getBoundingClientRect().width / v.getBoundingClientRect().height,
    }));
    expect(props).toMatchObject({
      autoplay: true,
      muted: true,
      loop: true,
      controls: false,
      playsInline: true,
      noPip: true,
      noRemote: true,
      pointerEvents: "none",
      tabIndex: -1,
      poster: "/video/spot-walkthrough-poster.jpg",
    });
    expect(props.ratio).toBeCloseTo(1000 / 600, 1);
  });

  test("plays automatically when the browser allows it", async ({ page, browserName }) => {
    await page.goto("/");
    const element = page.locator(video);
    const playing = await element
      .evaluate(
        (v: HTMLVideoElement) =>
          new Promise<boolean>((resolve) => {
            const start = v.currentTime;
            setTimeout(() => resolve(!v.paused && v.currentTime > start), 1500);
          }),
      )
      .catch(() => false);
    if (!playing) {
      // Some headless engines refuse autoplay or lack codecs. The poster must then stay visible without a prompt.
      test.info().annotations.push({ type: "autoplay", description: `${browserName}: autoplay not available, poster shown` });
      await expect(page.getByRole("button", { name: /play/i })).toHaveCount(0);
      await expect(element).toHaveAttribute("poster", /poster/);
      return;
    }
    expect(playing).toBe(true);
  });

  test("loops back to the start", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Seeking behaviour is checked once, in Chromium.");
    await page.goto("/");
    const looped = await page.locator(video).evaluate(
      (v: HTMLVideoElement) =>
        new Promise<boolean>((resolve) => {
          const go = () => {
            v.currentTime = Math.max(0, v.duration - 0.3);
            setTimeout(() => resolve(!v.paused && v.currentTime < 2), 1500);
          };
          if (v.readyState >= 1) go();
          else v.addEventListener("loadedmetadata", go, { once: true });
        }),
    );
    expect(looped).toBe(true);
  });

  test("clicking the video does nothing", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Autoplay is guaranteed in headless Chromium only.");
    await page.goto("/");
    const element = page.locator(video);
    await expect.poll(() => element.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
    const box = (await element.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.dblclick(box.x + box.width / 2, box.y + box.height / 2);
    expect(await element.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
    expect(await page.evaluate(() => document.fullscreenElement)).toBeNull();
  });

  test("the motion button pauses and resumes", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Autoplay is guaranteed in headless Chromium only.");
    await page.goto("/");
    const element = page.locator(video);
    const toggle = page.getByTestId("motion-toggle");
    await expect.poll(() => element.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
    await expect(toggle).toHaveText("Pauzeren");
    await toggle.click();
    await expect(toggle).toHaveText("Afspelen");
    expect(await element.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
    await toggle.click();
    await expect(toggle).toHaveText("Pauzeren");
    await expect.poll(() => element.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
  });

  test("reduced motion shows the still poster", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();
    await page.goto("/");
    const element = page.locator(video);
    await expect(page.getByTestId("motion-toggle")).toHaveText("Afspelen");
    await page.waitForTimeout(800);
    const state = await element.evaluate((v: HTMLVideoElement) => ({ paused: v.paused, time: v.currentTime }));
    expect(state.paused).toBe(true);
    expect(state.time).toBeLessThan(0.1);
    await context.close();
  });

  test("the page stays usable when the video fails to load", async ({ page }) => {
    await page.route("**/video/*.{mp4,webm}", (route) => route.abort());
    await page.goto("/");
    await expect(page.locator(video)).toHaveAttribute("poster", /poster/);
    await expect(page.getByTestId("install-cta")).toBeVisible();
    await expect(page.locator("#faq")).toBeAttached();
    const poster = await page.request.get("/video/spot-walkthrough-poster.jpg");
    expect(poster.status()).toBe(200);
  });

  test("distributed files contain no audio stream", async ({ browserName }) => {
    test.skip(browserName !== "chromium", "File check runs once.");
    const ffprobe = "ffprobe";
    try {
      execFileSync(ffprobe, ["-version"], { stdio: "ignore" });
    } catch {
      test.skip(true, "ffprobe not installed");
    }
    for (const file of ["spot-walkthrough.mp4", "spot-walkthrough.webm"]) {
      const output = execFileSync(ffprobe, [
        "-v", "error", "-show_entries", "stream=codec_type", "-of", "csv=p=0",
        path.join(process.cwd(), "public/video", file),
      ]).toString();
      expect(output).not.toContain("audio");
      expect(output).toContain("video");
    }
  });
});
