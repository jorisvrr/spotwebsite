# Platform test results

Run date: 26 Nov 2026, on macOS 26.6 (arm64), Playwright 1.65.1 (Chromium 159, Firefox 159, WebKit 27.2), against the production build (`next build` + `next start`).

## Website: automated

`npm run test` → **177 passed, 0 failed, 15 skipped**. The skips are tests that deliberately run in a single engine: link checks, loop/seek, click-through, layout measurement, and the WebKit Tab-focus default.

| Area                     | What is checked                                                                                  | Chromium | Firefox | WebKit |
| ------------------------ | ------------------------------------------------------------------------------------------------ | :------: | :-----: | :----: |
| Homepage structure       | six sequences in order, headings, copy                                                            | ✓ | ✓ | ✓ |
| Navigation               | all nav hrefs, hash navigation to Gemeenten, mobile menu open/navigate/close/Escape                | ✓ | ✓ | ✓ |
| CTA                      | → `/download`, no download attribute, OS-specific label for 6 OSes, iPadOS-as-Mac, generic fallback | ✓ | ✓ | ✓ |
| Browser fallback         | "Open in browser" and "Gebruik SPOT zonder installatie" → app URL                                  | ✓ | ✓ | ✓ |
| `/download` params       | `?platform=` for all 6 platforms; parameter beats detection; invalid value falls back               | ✓ | ✓ | ✓ |
| OS detection             | Windows, Mac, iPhone, iPad, iPadOS-as-Mac, Android, Linux, unknown (ChromeOS)                     | ✓ | ✓ | ✓ |
| Browser detection        | advice for Firefox on Windows, none for Safari on iPhone                                          | ✓ | ✓ | ✓ |
| Manual selection         | click updates panel + URL; arrow/Home/End keys move between tabs                                  | ✓ | ✓ | ✓ |
| No fake downloads        | no `.msi/.dmg/.exe/.apk/.pkg/.zip` links, no `download` attribute                                 | ✓ | ✓ | ✓ |
| Video attributes         | autoplay, muted, loop, playsinline, no controls, no PiP/remote, `pointer-events:none`, tabindex −1, 5:3 | ✓ | ✓ | ✓ |
| Autoplay                 | currentTime advances without interaction                                                         | ✓ | ✓ | ✓ |
| Loop                     | restarts after the end                                                                           | ✓ | – | – |
| Non-interactive          | click/double-click on the video changes nothing, no fullscreen                                    | ✓ | – | – |
| Motion pause             | pause/play button outside the video                                                              | ✓ | – | – |
| Reduced motion           | video stays paused on the first frame (= poster)                                                  | ✓ | ✓ | ✓ |
| Video failure            | video requests aborted → poster + page fully usable                                               | ✓ | ✓ | ✓ |
| No audio                 | `ffprobe`: MP4 and WebM contain only a video stream                                               | ✓ | – | – |
| FAQ                      | 8 required questions; mouse + Enter; one open at a time                                           | ✓ | ✓ | ✓ |
| Keyboard                 | skip link first, visible focus outline                                                           | ✓ | ✓ | n/a |
| Accessibility (axe)      | no serious/critical WCAG 2.2 AA violations on `/`, `/download`, `/download?platform=ios`           | ✓ | ✓ | ✓ |
| Console                  | zero errors on all pages                                                                         | ✓ | ✓ | ✓ |
| Overflow                 | no horizontal overflow at 390×844, 430×932, 768×1024, 1024×768, 1440×900, 1536×864, 1920×1080       | ✓ | ✓ | ✓ |
| First viewport           | video ≥ 65 % visible at 1440×900, ≥ 60 % at 1536×864; CTA and section heading in view               | ✓ | – | – |
| Links                    | all internal links and assets 200; external links < 400                                          | ✓ | – | – |
| Metadata                 | title, description, Open Graph image, `lang="nl"`, favicon, apple-touch-icon                       | ✓ | ✓ | ✓ |

Bug found and fixed during testing: in WebKit, the visually hidden "(dit apparaat)" label escaped the horizontally scrolling tab row and widened the page by 96 px at 390 px. Fixed by positioning the tabs and letting them wrap.

Screenshots of the real rendered site are in [`screenshots/`](screenshots/); first-viewport measurements are in [`screenshots/composition.json`](screenshots/composition.json).

## SPOT web app: automated (live)

`npm run verify:pwa` against `https://spot-tawny-zeta.vercel.app/`: start page, resident and municipality login forms, registration form, install page, privacy page, service worker and (Chromium) installability with zero errors. Passed in all three engines, with zero console errors and zero non-GET requests. The report flow sits behind a login and was not exercised; no account was created. See [platform-audit.md](platform-audit.md).

## Compatibility matrix

Statuses: **Verified on target device** · **Verified in browser** · **Automated emulation only** · **Requires manual verification** · **Unsupported**

| OS | Version | Arch | Browser | Method | Test environment | Result | Known limitations |
| --- | --- | --- | --- | --- | --- | --- | --- |
| macOS | 26.6 | arm64 | Chromium 159 | Use in browser + PWA installability | Playwright, real engine | **Verified in browser** | — |
| macOS | 26.6 | arm64 | Firefox 159 | Use in browser | Playwright, real engine | **Verified in browser** | No PWA install in Firefox desktop |
| macOS | 26.6 | arm64 | WebKit 27.2 | Use in browser | Playwright, real engine | **Verified in browser** | Playwright WebKit ≠ Safari's "Voeg toe aan Dock" |
| macOS | 14+ | any | Safari | Archief › Voeg toe aan Dock | — | **Requires manual verification** | Labels confirmed from Safari nl strings |
| macOS | any | any | Chrome / Edge | Install icon / menu | — | **Requires manual verification** | Same Chromium installability as above |
| Windows | 10 / 11 | x64 / arm64 | Chrome / Edge | Install icon / menu | Desktop UA emulation for site; installability via Chromium | **Automated emulation only** | Not run on a Windows machine |
| Windows | any | any | Firefox | Use in browser | Desktop UA emulation | **Automated emulation only** | No PWA install |
| Linux | any | x64 | Chrome / Chromium / Edge | Install icon / menu | UA emulation | **Automated emulation only** | Not run on Linux |
| Linux | any | any | Firefox | Use in browser | — | **Unsupported** (install) | Works as a website |
| iOS | 16.4+ (26 toggle) | — | Safari | Deel › Zet op beginscherm › Open als webapp | WebKit engine + iPhone UA emulation | **Automated emulation only** | Needs a physical iPhone |
| iOS | 16.4+ | — | Chrome / Edge | Share sheet › Zet op beginscherm | — | **Requires manual verification** | — |
| iPadOS | 16.4+ | — | Safari | Deel › Zet op beginscherm | WebKit + iPad and iPadOS-as-Mac emulation | **Automated emulation only** | Needs a physical iPad |
| Android | current | — | Chrome | ⋮ › App installeren | Chromium installability + Android UA emulation | **Automated emulation only** | Needs a physical Android device |
| Android | current | — | Samsung Internet / Edge | Menu › add/install | — | **Requires manual verification** | — |
| ChromeOS | — | — | Chrome | — | UA emulation | **Automated emulation only** | Treated as "unknown device": user picks a platform |

Browser emulation is **not** proof of a successful native installation. No physical-device tests were done.

## Manual verification checklist

For each device, open `/download` on the device itself and check:

- [ ] The detected platform matches the device ("Dit apparaat").
- [ ] "Open SPOT om te installeren" opens SPOT's own install page.
- [ ] Following the steps installs SPOT; the icon is the official SPOT icon and the name is "SPOT".
- [ ] SPOT opens standalone (no address bar / own window).
- [ ] Camera: "Foto maken" opens the rear camera; a photo appears in the report.
- [ ] Location: "Gebruik deze locatie" asks for permission and finds an address.
- [ ] Log in with a test account; a report can be completed and its status is visible.
- [ ] A municipality test account sees the report in its own municipality only.
- [ ] iPhone: also verify with *Open als webapp* off that a plain bookmark results (expected).
- [ ] Android: verify "Snelkoppeling maken" opens in a Chrome tab (expected) and "Installeren" does not.

## Known issues

- The walkthrough shows the JavaFX desktop prototype; the web app looks similar but not identical. The caption says so.
- On phones the 5:3 video keeps its ratio, so the app window inside it is small. Cropping was ruled out because the ratio must be preserved.
