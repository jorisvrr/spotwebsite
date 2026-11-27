# Platform audit: SPOT web app as a PWA

App: `https://spot-tawny-zeta.vercel.app/` (Next.js on Vercel). Audited read-only on 26 Nov 2026. Raw results are in [`data/spot-pwa-verification.json`](data/spot-pwa-verification.json); rerun with `npm run verify:pwa`.

The site originally linked to an earlier SPOT build (`spot-meldpunt.humaneminnow8.chatgpt.site`, local-only reports, no accounts). It now links to this version, and all copy has been updated to match.

## PWA configuration

| Check                    | Result                                                                                                   |
| ------------------------ | -------------------------------------------------------------------------------------------------------- |
| HTTPS                    | Yes (Vercel)                                                                                             |
| Manifest                 | `/manifest.webmanifest`: name/short_name "SPOT", `lang: nl`, `display: standalone`, `start_url`/`scope` `/`, theme/background `#252525`, categories utilities/government |
| Icons                    | 192 px, 512 px, 512 px maskable (all HTTP 200). Apple touch icon                                          |
| iOS meta                 | `apple-mobile-web-app-title=SPOT`, `apple-mobile-web-app-status-bar-style=black-translucent`              |
| Service worker           | `/sw.js`, active in Chromium, Firefox and WebKit                                                          |
| Installability (Chromium)| `Page.getInstallabilityErrors` → **none**                                                                 |
| Own install page         | `/installeren`: "Installeer SPOT" button where the browser offers it, plus steps for iPhone/iPad, Android, Windows/macOS |

## Features

Verified on the public pages and in the app's own privacy statement (`/privacy`). The report flow requires an account. **No account was created and nothing was submitted**, so the flow itself is not exercised by the automated audit.

| Feature                | What the app shows / states                                                    | Verified how                                 |
| ---------------------- | ------------------------------------------------------------------------------ | -------------------------------------------- |
| Start page             | Choice: *Gebruiker* or *Gemeente*                                              | All 3 engines                                 |
| Resident accounts      | Register with name, email, password (min. 8 characters, a letter and a digit); log in | Forms present in all 3 engines         |
| Municipality accounts  | Separate login; accounts created by an administrator                           | Form + text present                           |
| Routing to municipality| Report shared only with staff of the municipality where the problem is, derived from the report's location | Privacy statement |
| Status tracking        | "Log in om meldingen te plaatsen en te volgen"                                 | Login page text                               |
| Public map             | Other residents see only type, street and status                               | Privacy statement                             |
| Duplicate detection    | New reports compared with reports within 50 m; photos compared server-side by file and image hash, no AI | Privacy statement   |
| Location               | Asked only when the user chooses; PDOK converts coordinates to address and municipality; OpenStreetMap map | Privacy statement |
| Camera                 | `capture="environment"` present in the shipped JavaScript                       | Bundle inspection                             |
| Storage / security     | Server-side; session in a secure cookie; passwords stored as hashes; kept until the municipality deletes them | Privacy statement |
| Report categories      | Behind login; not verified. The site gives examples ("zoals …"), not a fixed list | —                                         |

## Installation per platform

Labels were checked against the browsers' own Dutch UI strings where available (Chrome `nl.lproj/locale.pak`, Safari `nl.lproj` on macOS 26) and otherwise against official documentation.

| Platform | Install route (real web app)                                        | Plain shortcut (what to avoid)            | Label source |
| -------- | ------------------------------------------------------------------- | ----------------------------------------- | ------------ |
| iPhone   | Safari › ••• › Deel › **Zet op beginscherm** › *Open als webapp* aan › Voeg toe | *Open als webapp* off → bookmark in Safari | WebKit/Apple (iOS 26 toggle), SPOT's own `/installeren` |
| iPad     | Safari › deelknop › **Zet op beginscherm** › *Open als webapp* › Voeg toe | same                                  | as above     |
| Android  | Chrome › ⋮ › **App installeren** (or Toevoegen aan startscherm › Installeren) | *Snelkoppeling maken* → tab in Chrome | Chrome developer docs |
| Windows  | Chrome: install icon in address bar, or ⋮ › **Casten, opslaan en delen › SPOT installeren**. Edge: ⋯ › Apps › install | *Snelkoppeling maken* | Chrome nl locale; Microsoft support |
| Mac      | Safari (macOS 14+): **Archief › Voeg toe aan Dock** › Voeg toe. Chrome/Edge as on Windows | bookmark / reading list | Safari nl strings; Apple support 104996 |
| Linux    | Chrome/Chromium/Edge as on Windows. Firefox cannot install web apps | *Snelkoppeling maken*                     | Chrome nl locale |

Since iOS/iPadOS 16.4, Chrome and Edge on iOS can also add web apps via the share sheet. Edge's Dutch menu text wasn't available locally, so the site describes that step generically instead of quoting a label.

## Browser limitations and cross-origin

- The website (`spotwebsite`) and the app run on different origins. `beforeinstallprompt` belongs to the page that is open, so **the website cannot install SPOT**. It links to the app's `/installeren` page instead, and makes no fake prompt.
- iOS/iPadOS have no programmatic install prompt; installation is always manual through the share sheet.
- Firefox desktop (Windows/macOS/Linux) has no PWA install; SPOT works there in a tab.
- Camera and location permissions inside an installed PWA are managed per site by the OS/browser.
- Using SPOT requires an account (resident) or an administrator-created account (municipality); installing it does not.
