import { expect, test } from "@playwright/test";
import { agents, APP_INSTALL_URL, APP_URL, pageWithAgent } from "./helpers";

const expectations = {
  ios: { name: "iPhone", browser: "Safari", step: "Zet op beginscherm" },
  ipados: { name: "iPad", browser: "Safari", step: "Zet op beginscherm" },
  android: { name: "Android", browser: "Chrome", step: "App installeren" },
  windows: { name: "Windows", browser: "Chrome of Edge", step: "Casten, opslaan en delen" },
  macos: { name: "Mac", browser: "Safari", step: "Voeg toe aan Dock" },
  linux: { name: "Linux", browser: "Chrome, Chromium of Edge", step: "Casten, opslaan en delen" },
} as const;

test.describe("/download", () => {
  test("has the PWA heading and description", async ({ page }) => {
    await page.goto("/download");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Installeer SPOT op jouw apparaat.");
    await expect(
      page.getByText("Gebruik SPOT als app op je telefoon, tablet of computer. Rechtstreeks vanuit je browser, zonder appstore."),
    ).toBeVisible();
  });

  for (const [id, expected] of Object.entries(expectations)) {
    test(`?platform=${id} shows the ${expected.name} instructions`, async ({ page }) => {
      await page.goto(`/download?platform=${id}`);
      const panel = page.getByTestId("install-panel");
      await expect(panel).toHaveAttribute("data-platform", id);
      await expect(panel.getByRole("heading", { level: 2 })).toHaveText(`SPOT voor ${expected.name}`);
      await expect(page.getByTestId("recommended-browser")).toHaveText(expected.browser);
      await expect(page.getByTestId("install-steps")).toContainText(expected.step);
      await expect(page.locator(`#tab-${id}`)).toHaveAttribute("aria-selected", "true");
      await expect(page.getByTestId("open-install")).toHaveAttribute("href", APP_INSTALL_URL);
      await expect(page.getByTestId("browser-fallback")).toHaveAttribute("href", APP_URL);
      // A platform logo is rendered for every tab.
      await expect(page.locator('[role="tab"] svg')).toHaveCount(6);
    });
  }

  test("URL parameter takes precedence over detection", async ({ browser }) => {
    const page = await pageWithAgent(browser, agents.windowsChrome);
    await page.goto("/download?platform=android");
    await expect(page.getByTestId("install-panel")).toHaveAttribute("data-platform", "android");
    await expect(page.getByTestId("other-device")).toBeVisible();
    await page.context().close();
  });

  const detection = [
    { agent: agents.windowsEdge, platform: "windows" },
    { agent: agents.macChrome, platform: "macos" },
    { agent: agents.iphoneChrome, platform: "ios" },
    { agent: agents.ipadClassic, platform: "ipados" },
    { agent: agents.androidChrome, platform: "android" },
    { agent: agents.linuxChrome, platform: "linux" },
  ];
  for (const { agent, platform } of detection) {
    test(`detects ${platform} automatically`, async ({ browser }) => {
      const page = await pageWithAgent(browser, agent);
      await page.goto("/download");
      await expect(page.getByTestId("install-panel")).toHaveAttribute("data-platform", platform);
      await expect(page.getByTestId("this-device")).toBeVisible();
      await page.context().close();
    });
  }

  test("detects iPadOS that presents itself as a Mac", async ({ browser }) => {
    const page = await pageWithAgent(browser, agents.macSafari, { touchPoints: 5 });
    await page.goto("/download");
    await expect(page.getByTestId("install-panel")).toHaveAttribute("data-platform", "ipados");
    await page.context().close();
  });

  test("an invalid parameter falls back to detection", async ({ browser }) => {
    const page = await pageWithAgent(browser, agents.androidChrome);
    await page.goto("/download?platform=commodore64");
    await expect(page.getByTestId("install-panel")).toHaveAttribute("data-platform", "android");
    await page.context().close();
  });

  test("unknown devices get a choice and a browser fallback", async ({ browser }) => {
    const page = await pageWithAgent(browser, agents.chromeOS);
    await page.goto("/download");
    await expect(page.getByTestId("no-platform")).toBeVisible();
    await expect(page.getByTestId("browser-fallback")).toHaveAttribute("href", APP_URL);
    await page.getByRole("tab", { name: "Linux" }).click();
    await expect(page.getByTestId("install-panel")).toHaveAttribute("data-platform", "linux");
    await page.context().close();
  });

  test("browser advice: Firefox on Windows is pointed to Chrome or Edge", async ({ browser }) => {
    const page = await pageWithAgent(browser, agents.windowsFirefox);
    await page.goto("/download");
    await expect(page.getByTestId("browser-advice")).toContainText("Firefox kan SPOT niet als app installeren");
    await page.context().close();
  });

  test("browser advice: no advice for the recommended browser", async ({ browser }) => {
    const page = await pageWithAgent(browser, agents.iphoneSafari);
    await page.goto("/download");
    await expect(page.getByTestId("browser-advice")).toHaveCount(0);
    await page.context().close();
  });

  test("manual selection updates the panel and the URL", async ({ page }) => {
    await page.goto("/download?platform=windows");
    await page.getByRole("tab", { name: "iPad" }).click();
    await expect(page.getByTestId("install-panel")).toHaveAttribute("data-platform", "ipados");
    await expect(page).toHaveURL(/platform=ipados/);
  });

  test("platform tabs work with the keyboard", async ({ page }) => {
    await page.goto("/download?platform=ios");
    await page.getByRole("tab", { name: "iPhone" }).focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.getByRole("tab", { name: "iPad" })).toBeFocused();
    await expect(page.getByTestId("install-panel")).toHaveAttribute("data-platform", "ipados");
    await page.keyboard.press("End");
    await expect(page.getByTestId("install-panel")).toHaveAttribute("data-platform", "linux");
    await page.keyboard.press("ArrowRight");
    await expect(page.getByTestId("install-panel")).toHaveAttribute("data-platform", "ios");
  });

  test("offers no installer files or fake install prompts", async ({ page }) => {
    await page.goto("/download?platform=windows");
    const hrefs = await page.locator("a[href]").evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
    for (const href of hrefs) expect(href).not.toMatch(/\.(msi|dmg|exe|apk|pkg|zip)(\?|$)/i);
    await expect(page.locator("a[download]")).toHaveCount(0);
  });
});
