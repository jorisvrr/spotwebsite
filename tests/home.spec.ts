import { expect, test } from "@playwright/test";
import { agents, APP_URL, pageWithAgent } from "./helpers";

test.describe("Homepage", () => {
  test("shows the six sequences in order", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1, name: "SPOT." })).toBeVisible();
    await expect(page.getByText("Een betere buurt begint bij jou.")).toBeVisible();

    const order = await page.evaluate(() => {
      const ids = ["titel", "hoe-het-werkt", "gemeenten", "faq"];
      const positions = ids.map((id) => document.getElementById(id)!.getBoundingClientRect().top);
      const cta = document.querySelector('[data-testid="install-cta"]')!.getBoundingClientRect().top;
      const footer = document.querySelector("footer")!.getBoundingClientRect().top;
      return [positions[0], cta, ...positions.slice(1), footer];
    });
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  test("navigation links point to the right places", async ({ page }) => {
    await page.goto("/");
    const nav = page.getByRole("navigation", { name: "Hoofdnavigatie" });
    await expect(nav.getByRole("link", { name: "Installeren" })).toHaveAttribute("href", "/download");
    await expect(nav.getByRole("link", { name: "Hoe het werkt" })).toHaveAttribute("href", "/#hoe-het-werkt");
    await expect(nav.getByRole("link", { name: "Gemeenten" })).toHaveAttribute("href", "/#gemeenten");
    await expect(nav.getByRole("link", { name: "FAQ" })).toHaveAttribute("href", "/#faq");
    await expect(nav.getByRole("link", { name: /Open SPOT/ })).toHaveAttribute("href", APP_URL);

    await nav.getByRole("link", { name: "Gemeenten" }).click();
    await expect(page).toHaveURL(/#gemeenten$/);
    await expect(page.getByRole("heading", { name: "Bewoners en gemeenten, dichter bij elkaar." })).toBeInViewport();
  });

  test("secondary CTA opens SPOT in the browser", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Open in browser" })).toHaveAttribute("href", APP_URL);
  });

  test("primary CTA leads to /download and never starts a download", async ({ page }) => {
    await page.goto("/");
    const cta = page.getByTestId("install-cta");
    await expect(cta).not.toHaveAttribute("download");
    await cta.click();
    await expect(page).toHaveURL(/\/download(\?platform=\w+)?$/);
    await expect(page.getByRole("heading", { level: 1, name: "Installeer SPOT op jouw apparaat." })).toBeVisible();
  });

  const cases = [
    { agent: agents.windowsChrome, label: "Installeer op Windows", platform: "windows" },
    { agent: agents.macSafari, label: "Installeer op Mac", platform: "macos" },
    { agent: agents.iphoneSafari, label: "Installeer op iPhone", platform: "ios" },
    { agent: agents.ipadClassic, label: "Installeer op iPad", platform: "ipados" },
    { agent: agents.androidChrome, label: "Installeer op Android", platform: "android" },
    { agent: agents.linuxChrome, label: "Installeer op Linux", platform: "linux" },
  ];
  for (const { agent, label, platform } of cases) {
    test(`CTA adapts to ${platform}`, async ({ browser }) => {
      const page = await pageWithAgent(browser, agent);
      await page.goto("/");
      const cta = page.getByTestId("install-cta");
      await expect(cta).toHaveText(label);
      await expect(cta).toHaveAttribute("href", `/download?platform=${platform}`);
      await page.context().close();
    });
  }

  test("CTA recognises iPadOS presenting itself as a Mac", async ({ browser }) => {
    const page = await pageWithAgent(browser, agents.macSafari, { touchPoints: 5 });
    await page.goto("/");
    await expect(page.getByTestId("install-cta")).toHaveText("Installeer op iPad");
    await page.context().close();
  });

  test("CTA stays generic on unknown devices", async ({ browser }) => {
    const page = await pageWithAgent(browser, agents.chromeOS);
    await page.goto("/");
    await expect(page.getByTestId("install-cta")).toHaveText("Installeer SPOT");
    await expect(page.getByTestId("install-cta")).toHaveAttribute("href", "/download");
    await page.context().close();
  });

  test("municipality section explains routing and duplicate detection", async ({ page }) => {
    await page.goto("/");
    const section = page.locator("#gemeenten");
    await expect(section.getByText("Bewoner", { exact: true })).toBeVisible();
    await expect(section.getByText("Gemeente", { exact: true })).toBeVisible();
    await expect(section.getByRole("heading", { name: "Dubbele meldingen herkennen" })).toBeVisible();
    await expect(section.getByText(/alleen naar medewerkers van de gemeente waar het probleem is/)).toBeVisible();
  });
});

test.describe("FAQ", () => {
  test("opens with mouse and keyboard and keeps one answer open", async ({ page }) => {
    await page.goto("/#faq");
    const items = page.locator(".faq-item");
    await expect(items).toHaveCount(8);

    await items.nth(0).locator("summary").click();
    await expect(items.nth(0)).toHaveAttribute("open", "");

    await items.nth(1).locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(items.nth(1)).toHaveAttribute("open", "");
    await expect(items.nth(0)).not.toHaveAttribute("open", "");
    await expect(items.nth(1).getByText("Ja. SPOT kost niets")).toBeVisible();

    await page.keyboard.press("Enter");
    await expect(items.nth(1)).not.toHaveAttribute("open", "");
  });

  test("covers the required questions", async ({ page }) => {
    await page.goto("/");
    for (const question of [
      "Wat is SPOT?",
      "Is SPOT gratis?",
      "Op welke apparaten werkt SPOT?",
      "Hoe installeer ik SPOT?",
      "Kan ik SPOT gebruiken zonder installatie?",
      "Wat kan ik melden?",
      "Wat gebeurt er met mijn melding?",
      "Waarom vraagt SPOT toegang tot mijn locatie of camera?",
    ]) {
      await expect(page.locator("summary", { hasText: question })).toHaveCount(1);
    }
  });
});

test.describe("Mobile navigation", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test("menu opens, navigates and closes", async ({ page }) => {
    await page.goto("/");
    const menu = page.getByTestId("mobile-menu");
    await menu.locator("summary").click();
    await expect(menu).toHaveAttribute("open", "");
    await menu.getByRole("link", { name: "FAQ" }).click();
    await expect(page).toHaveURL(/#faq$/);
    await expect(menu).not.toHaveAttribute("open", "");

    await menu.locator("summary").click();
    await page.keyboard.press("Escape");
    await expect(menu).not.toHaveAttribute("open", "");
  });
});
