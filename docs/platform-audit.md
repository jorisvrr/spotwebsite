# Platform audit: SPOT web app as a PWA

App: `https://spot-meldpunt.humaneminnow8.chatgpt.site/`. Audited read-only on 26 Nov 2026. Raw results are in [`data/spot-pwa-verification.json`](data/spot-pwa-verification.json); rerun with `npm run verify:pwa`.

## PWA configuration

| Check                    | Result                                                                                                   |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| HTTPS                    | Yes (Cloudflare)                                                                                         |
| Manifest                 | `spot.webmanifest`: name/short_name "SPOT", `lang: nl`, `display: standalone`, `start_url`/`scope` `./`, theme/background `#252525` |
| Icons                    | 192 px, 512 px, 512 px maskable (all HTTP 200, PNG). Apple touch icon 180 px                              |
| iOS meta                 | `apple-mobile-web-app-capable=yes`, `apple-mobile-web-app-title=SPOT`                                     |
| Service worker           | `sw.js`, active in Chromium, Firefox and WebKit. Pre-caches the app shell (versioned cache, old caches removed on activate) |
| Installability (Chromium)| `Page.getInstallabilityErrors` → **none**                                                                 |
| Own install UI           | `#installeren` page: native "Installeer SPOT" button shown only after `beforeinstallprompt`, plus written steps for iPhone/iPad, Android and computer |

## Features

| Feature                | Implementation                                                                 | Verified                                    |
| ---------------------- | ------------------------------------------------------------------------------ | ------------------------------------------- |
| Camera                 | `<input type="file" accept="image/*" capture="environment">` (system camera)    | Attribute present in all 3 engines; real camera needs a device |
| Photo upload           | File input + local preview (blob URL)                                           | Uploaded a JPEG in Chromium, Firefox, WebKit |
| Geolocation            | `getCurrentPosition` (high accuracy, 10 s timeout), HTTPS required, falls back to address search | Emulated position resolved to an address in all 3 engines |
| Address lookup         | PDOK Locatieserver (free + reverse), no referrer                                | Live call succeeded                          |
| Report flow            | foto → probleem → toelichting → locatie → controle → opgeslagen                 | Completed end-to-end in all 3 engines        |
| Storage                | IndexedDB `spot-reports`; status "Lokaal opgeslagen"                            | Report number issued; **0 non-GET requests** |
| Municipality link      | None ("De melddemo heeft geen koppeling met de gemeente")                       | Confirmed in code and privacy text          |
| Accounts               | None ("Dit prototype gebruikt geen aanmelding")                                 | Confirmed                                    |
| Categories             | 4: kapotte lantaarnpaal, losliggende stoeptegel, volle afvalbak, overhangende tak | Confirmed in `data.js`                     |
| Duplicate detection    | **Not in the web app.** Present in the JavaFX prototype (50 m radius, photo SHA-256 + dHash, Dutch text match; ≥ 90 auto-link, 70–89 manual review) | Source reviewed; also visible in the walkthrough video |

No real reports were sent anywhere: the app has no reporting backend, and the test data lived only in throwaway browser profiles.

## Installation per platform

Labels were checked against the browsers' own Dutch UI strings where available (Chrome `nl.lproj/locale.pak`, Safari `nl.lproj` on macOS 26) and otherwise against official documentation.

| Platform | Install route (real web app)                                        | Plain shortcut (what to avoid)            | Label source |
| -------- | ------------------------------------------------------------------- | ----------------------------------------- | ------------ |
| iPhone   | Safari › ••• › Deel › **Zet op beginscherm** › *Open als webapp* aan › Voeg toe | *Open als webapp* off → bookmark in Safari | WebKit/Apple (iOS 26 toggle), SPOT's own copy |
| iPad     | Safari › deelknop › **Zet op beginscherm** › *Open als webapp* › Voeg toe | same                                  | as above     |
| Android  | Chrome › ⋮ › **App installeren** (or Toevoegen aan startscherm › Installeren) | *Snelkoppeling maken* → tab in Chrome | Chrome developer docs |
| Windows  | Chrome: install icon in address bar, or ⋮ › **Casten, opslaan en delen › SPOT installeren**. Edge: ⋯ › Apps › install | *Snelkoppeling maken* | Chrome nl locale; Microsoft support |
| Mac      | Safari (macOS 14+): **Archief › Voeg toe aan Dock** › Voeg toe. Chrome/Edge as on Windows | bookmark / reading list | Safari nl strings; Apple support 104996 |
| Linux    | Chrome/Chromium/Edge as on Windows. Firefox cannot install web apps | *Snelkoppeling maken*                     | Chrome nl locale |

Since iOS/iPadOS 16.4, Chrome and Edge on iOS can also add web apps via the share sheet. Edge's Dutch menu text wasn't available locally, so the site describes that step generically instead of quoting a label.

## Browser limitations and cross-origin

- The website (`spotwebsite`) and the app run on different origins. `beforeinstallprompt` belongs to the page that is open, so **the website cannot install SPOT**. It links to the app's `#installeren` page instead, and makes no fake prompt.
- iOS/iPadOS have no programmatic install prompt; installation is always manual through the share sheet.
- Firefox desktop (Windows/macOS/Linux) has no PWA install; SPOT works there in a tab.
- Camera and location permissions inside an installed PWA are managed per site by the OS/browser. Users who refuse keep a working app (address search, file picker).
