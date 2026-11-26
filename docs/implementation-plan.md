# Implementation plan

Status: implemented. Distribution strategy: **PWA only** (changed during the project; see "Strategy change").

## Goal

A compact product website for SPOT with two routes:

| Route       | Purpose                                                                                   |
| ----------- | ----------------------------------------------------------------------------------------- |
| `/`         | Introduction, install CTA, walkthrough video, municipality collaboration, FAQ, footer      |
| `/download` | Device-specific instructions for installing the SPOT web app (PWA), with browser fallback |

The SPOT application itself stays where it is (`https://spot-meldpunt.humaneminnow8.chatgpt.site/`) and is not modified.

## Research findings that shaped the build

1. **The SPOT web app is a valid, installable PWA.** Chromium reports zero installability errors; manifest, three icons (incl. maskable), service worker and `display: standalone` are all present. See [platform-audit.md](platform-audit.md).
2. **Reports never leave the device.** The web app stores reports in IndexedDB ("Lokaal opgeslagen") and states it has no municipal link. All copy reflects this.
3. **The walkthrough video shows the JavaFX desktop prototype**, not the web app. Same five steps, but the prototype adds duplicate detection and a municipality dashboard. The site captions the video accordingly and attributes duplicate detection to the prototype.
4. **Cross-origin install is impossible.** `beforeinstallprompt` only fires on the app's own origin, so the website cannot trigger installation. Every install action links to SPOT's own `#installeren` page, which shows the native install button when the browser offers it.
5. **Pake composition** (measured live, see [design-research.md](design-research.md)): 1000 px column, compact left-aligned hero, pill buttons, demo immediately after a short section heading.

## Architecture

- Next.js 16 (App Router), React 19, TypeScript 5.9, Tailwind CSS 4, Lucide icons. No backend, auth, database or CMS.
- `src/config/spot.ts` is the single source for app URLs, platforms, recommended browsers, install steps, requirements and verification status.
- `src/lib/platform.ts` detects OS and browser from the user agent. iPadOS-as-Mac is detected on the client via `navigator.maxTouchPoints`.
- `/` is static. `/download` renders on the server so the detected platform (or `?platform=`) is correct in the first HTML, without a flash. The client then refines the iPad case and handles manual selection.
- Fonts: SPOT's own Inter / Inter Display, subset to Latin and served locally as WOFF2 (about 23 KB each).
- Video: `public/video/` holds silent H.264 MP4 (401 KB) and VP9 WebM (309 KB), made from the 8.2 MB source, plus a poster taken from the first frame.

```
src/
  app/
    layout.tsx            fonts, metadata, header/footer
    page.tsx              homepage (six sequences)
    download/page.tsx     PWA install page
    globals.css           design tokens + component classes
    fonts/                subset WOFF2
    favicon.ico, icon.png, apple-icon.png
  components/             header, mobile menu, install CTA, video, FAQ, install guide, footer, logos
  config/spot.ts          central configuration
  lib/platform.ts         detection
scripts/
  brand/generate_assets.py  fonts, favicons, wordmark, OG image from official sources
  verify-spot-pwa.mjs       live PWA audit of the SPOT app (3 engines)
  screenshots.mjs           screenshots + first-viewport measurements
tests/                      Playwright (Chromium, Firefox, WebKit) + axe
```

## Key decisions

| Decision                                     | Reason                                                                                                                |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| CTA label adapts to the OS ("Installeer op iPhone") | Brief. Server HTML shows "Installeer SPOT"; the client upgrades it. It always links to `/download?platform=…` and never downloads a file. |
| "Open SPOT om te installeren" → app `#installeren` | Only the app's own origin can install it; that page shows the native prompt when available.                             |
| Platform pills wrap instead of scrolling      | All six options stay visible on a 390 px screen.                                                                       |
| Video `pointer-events: none`, no controls, pause button outside | Non-interactive product animation, while still meeting WCAG 2.2.2 (pause moving content).                   |
| Reduced motion → poster only                  | The poster is the first frame, so switching between poster and video never jumps.                                      |
| Navy primary button instead of SPOT blue      | White on `#4C82FF` is 3.5:1 (fails AA for body text); navy `#222B3B` comes from the app icon and gives 14.2:1.                              |

## Strategy change: PWA only

Original scope included rebranded Windows MSI and macOS DMG installers (Pake/Tauri). The project decided mid-way to distribute SPOT **only as a PWA**. Removed from scope: installers, Pake wrappers, installer/wizard branding, signing/notarization, GitHub Releases and installer CI. The audit done before the change is kept for reference in [installer-audit.md](installer-audit.md). No installer is distributed or linked anywhere on the site.

## Changes the live SPOT app would benefit from (not made, needs authorization)

None of these block installation. They are suggestions for the app owner:

1. `apple-mobile-web-app-capable` is deprecated in favour of `mobile-web-app-capable`; adding the newer tag is harmless.
2. The manifest has no `screenshots` field; Chrome on Android shows a richer install dialog when it does.
3. The app icon PNGs have no transparency; the separate maskable icon covers Android, so this is cosmetic.
4. The Cloudflare `__cf_bm` cookie is rejected by Firefox for its domain (console noise only).
