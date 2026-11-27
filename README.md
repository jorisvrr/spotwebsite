# SPOT website

Product website for **SPOT**, the app for reporting problems in public spaces with a photo, a location and a short description.

- `/`: introduction, install CTA, silent walkthrough video, municipality collaboration, FAQ
- `/download`: device-specific installation of SPOT as a web app (PWA) for iPhone, iPad, Android, Windows, Mac and Linux, with a browser fallback

The SPOT application itself is hosted separately at <https://spot-tawny-zeta.vercel.app/> (login for residents and municipalities); this repository only contains the website. SPOT is distributed **only as a PWA**: there are no native installers.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Lucide icons · Playwright + axe for tests. No backend, database, authentication or environment variables.

## Local development

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

## Commands

| Command              | What it does                                                         |
| -------------------- | -------------------------------------------------------------------- |
| `npm run lint`       | ESLint (Next.js core-web-vitals + TypeScript rules)                   |
| `npm run typecheck`  | `tsc --noEmit`                                                        |
| `npm run build`      | Production build                                                      |
| `npm run test`       | Playwright in Chromium, Firefox and WebKit against the production build (run `npm run build` first) |
| `npm run check`      | lint → typecheck → build → test                                       |
| `npm run verify:pwa` | Read-only live audit of the SPOT web app → `docs/data/spot-pwa-verification.json` |
| `BASE_URL=http://localhost:3000 node scripts/screenshots.mjs` | Screenshots + first-viewport measurements → `docs/screenshots/` |

First run of the tests: `npx playwright install chromium firefox webkit`. The video test uses `ffprobe` if it is installed and skips otherwise.

## Configuration

All app-related content lives in [`src/config/spot.ts`](src/config/spot.ts): app URLs, platforms, recommended browsers, installation steps, requirements and verification status. Change instructions there, not in components.

## Assets

| Location                          | Contents                                                                |
| --------------------------------- | ----------------------------------------------------------------------- |
| `assets/branding/source/`         | Official SPOT wordmark and app icons (from the SPOT app)                 |
| `assets/branding/fonts/`          | Inter / Inter Display TTF as used by the SPOT app (SIL OFL 1.1)          |
| `public/brand/`, `public/og/`     | Cropped wordmark, Open Graph image                                       |
| `public/video/`                   | Silent walkthrough (MP4 H.264 + WebM VP9) and poster                     |
| `src/app/fonts/`, `src/app/*icon*`| Subset WOFF2 fonts, favicon, icon, apple-touch-icon                      |

Regenerate fonts, icons and the OG image with `python3 scripts/brand/generate_assets.py` (needs Pillow, fontTools, brotli).

Video encoding (the source recording is kept out of git):

```bash
ffmpeg -i spot-walkthrough.mp4 -map 0:v:0 -an -map_metadata -1 -c:v libx264 -preset veryslow -crf 23 \
  -profile:v high -pix_fmt yuv420p -r 30 -movflags +faststart public/video/spot-walkthrough.mp4
ffmpeg -i spot-walkthrough.mp4 -map 0:v:0 -an -map_metadata -1 -c:v libvpx-vp9 -b:v 0 -crf 36 -r 30 \
  public/video/spot-walkthrough.webm
ffmpeg -i spot-walkthrough.mp4 -frames:v 1 -q:v 3 public/video/spot-walkthrough-poster.jpg
```

Not committed (see `.gitignore`): original installers and backups, the source video, and the Pake reference screenshot (it contains private browser tabs).

## Deployment (Vercel)

1. Import `jorisvrr/spotwebsite` in Vercel (framework preset: Next.js; defaults are correct).
2. No environment variables are needed. `VERCEL_PROJECT_PRODUCTION_URL` is set by Vercel and used for absolute Open Graph URLs.
3. Deploy. `/` is static; `/download` is rendered per request so the visitor's device is detected server-side.

Or with the CLI: `npx vercel` (preview) and `npx vercel --prod`.

## Distribution

SPOT is installed from the browser, from the SPOT app's own origin. The website cannot trigger the install prompt across origins, so every install action links to SPOT's `/installeren` page. The previous native installers are retired; see [docs/installer-audit.md](docs/installer-audit.md).

## Documentation

- [Implementation plan](docs/implementation-plan.md)
- [Design research](docs/design-research.md)
- [Platform audit (PWA)](docs/platform-audit.md)
- [Platform test results & compatibility matrix](docs/platform-test-results.md)
- [Installer audit (archived)](docs/installer-audit.md)
