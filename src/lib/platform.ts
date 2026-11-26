import { platformIds, type PlatformId } from "@/config/spot";

export type BrowserId = "safari" | "chrome" | "edge" | "firefox" | "samsung" | "opera" | "other";

export interface Detection {
  platform: PlatformId | null;
  browser: BrowserId;
}

/** Accepts the `?platform=` value. Also accepts a few common aliases. */
export function parsePlatform(value: string | null | undefined): PlatformId | null {
  if (!value) return null;
  const normalized = value.trim().toLowerCase();
  const aliases: Record<string, PlatformId> = {
    iphone: "ios",
    ipad: "ipados",
    mac: "macos",
    osx: "macos",
    win: "windows",
  };
  const id = aliases[normalized] ?? normalized;
  return (platformIds as readonly string[]).includes(id) ? (id as PlatformId) : null;
}

export function detectBrowser(ua: string): BrowserId {
  if (/SamsungBrowser/i.test(ua)) return "samsung";
  if (/EdgA?|EdgiOS|Edg\//i.test(ua)) return "edge";
  if (/OPR\/|Opera|OPiOS/i.test(ua)) return "opera";
  if (/FxiOS|Firefox\//i.test(ua)) return "firefox";
  if (/CriOS|Chrome\/|Chromium\//i.test(ua)) return "chrome";
  if (/Safari\//i.test(ua) && /Version\//i.test(ua)) return "safari";
  if (/iPhone|iPad|iPod/i.test(ua)) return "safari";
  return "other";
}

/**
 * Detects the operating system from a user agent.
 *
 * `maxTouchPoints` is only known in the browser. iPadOS Safari presents itself as a Mac by
 * default, so a "Mac" with a touch screen is treated as an iPad.
 */
export function detectPlatform(ua: string, maxTouchPoints = 0): PlatformId | null {
  if (/iPad/i.test(ua)) return "ipados";
  if (/iPhone|iPod/i.test(ua)) return "ios";
  if (/Android/i.test(ua)) return "android";
  if (/Macintosh|Mac OS X/i.test(ua)) return maxTouchPoints > 1 ? "ipados" : "macos";
  if (/Windows/i.test(ua)) return "windows";
  if (/CrOS/i.test(ua)) return null;
  if (/Linux|X11/i.test(ua)) return "linux";
  return null;
}

export function detect(ua: string, maxTouchPoints = 0): Detection {
  return { platform: detectPlatform(ua, maxTouchPoints), browser: detectBrowser(ua) };
}

export const browserNames: Record<BrowserId, string> = {
  safari: "Safari",
  chrome: "Chrome",
  edge: "Edge",
  firefox: "Firefox",
  samsung: "Samsung Internet",
  opera: "Opera",
  other: "deze browser",
};

/**
 * Short advice when the visitor's current browser is not the best route to install SPOT on
 * the selected platform. Returns null when the current browser is fine.
 */
export function browserAdvice(platform: PlatformId, browser: BrowserId): string | null {
  switch (platform) {
    case "ios":
    case "ipados":
      return browser === "safari" || browser === "chrome" || browser === "edge"
        ? null
        : "Installeren werkt het best vanuit Safari.";
    case "android":
      return browser === "chrome" || browser === "samsung" || browser === "edge"
        ? null
        : "Installeren werkt het best vanuit Chrome.";
    case "macos":
      return browser === "firefox" || browser === "other"
        ? "Firefox kan SPOT niet als app installeren. Gebruik Safari, Chrome of Edge."
        : null;
    case "windows":
    case "linux":
      return browser === "chrome" || browser === "edge"
        ? null
        : browser === "firefox"
          ? "Firefox kan SPOT niet als app installeren. Gebruik Chrome of Edge."
          : "Installeren werkt het best vanuit Chrome of Edge.";
  }
}
