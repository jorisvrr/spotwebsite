# Design research

## Pake (pake.run): composition reference

Measured live with Playwright (Chromium) on 26 Nov 2026, plus the supplied reference screenshot.

| Property              | 1440 × 900                                    | 390 × 844                |
| --------------------- | --------------------------------------------- | ------------------------ |
| Content column        | 1000 px, left edge at x = 220                  | 346 px, 22 px gutters     |
| Title                 | 97 px serif ("Pake Wordmark"/Charter), weight 400, tracking −1.94 px | 66 px |
| Tagline               | 21 px / 29.4 px                                | 16 px                     |
| Buttons               | pill (999 px radius), 51 px high, 15 px text, filled + outlined | 42 px high |
| First section heading | y = 504, 32 px                                 | y = 436                   |
| Product demo          | `<video>` muted, loop, playsinline, no controls, starts at y = 610 (≈ 32 % visible) | — |
| Background            | `#FBFAF6` warm off-white                       | same                      |

What we took from Pake: one 1000 px column for everything, a left-aligned compact hero (title → one-line tagline → dot-separated meta line → two pill buttons), a short section heading plus one sentence directly above a full-width demo, understated navigation inside a rounded bar, and no decoration.

What we deliberately did **not** take: the serif wordmark type, the warm brown palette, the brand identity. The demo also sits higher than Pake's: the brief asks for about 70 % of the video in the first viewport, against Pake's 32 %.

## SPOT design system

Every value comes from the official SPOT assets:

| Token          | Value     | Source                                   |
| -------------- | --------- | ---------------------------------------- |
| `navy`         | `#222B3B` | app icon background → primary button     |
| `body`         | `#4E5A72` | wordmark text colour → body copy         |
| `ink`          | `#1B2230` | darkened navy → headings                 |
| `blue`         | `#6589E9` | centre dot of the mark                   |
| `cyan`         | `#8BDFFF` | inner arc / app accent → selection       |
| `link`         | `#3159C9` | SPOT blue darkened to 5.8:1 on the page   |
| page           | `#F6F7F9` | cool counterpart of Pake's off-white      |

- **Type:** Inter (400, 500) and Inter Display SemiBold, the same font files the SPOT app ships (SIL OFL), subset to Latin WOFF2.
- **Logo:** the official wordmark (`spot-logo.png`), only cropped to its bounding box. Favicons and touch icons come from the app's own `spot-512.png` / `spot-apple.png`; nothing was redrawn.
- **Shape:** 999 px pills for actions; 14–16 px radius for panels and video; 1 px `#DFE3EA` lines.
- **Motion:** colour transitions (150 ms), FAQ height (220 ms, where `::details-content` is supported), and the video. Nothing else moves.

## Homepage composition

| Element               | Desktop                          | Mobile                     |
| --------------------- | -------------------------------- | -------------------------- |
| Nav bar               | 52 px, top 16 px; bar extends 16 px past the column so the logo aligns with the text | menu button (disclosure) |
| Title "SPOT."         | 64 px Inter Display, −0.04 em     | 52 px                      |
| Tagline               | 21 px, first sentence in ink, second in slate | 19 px            |
| Meta line             | 14 px, `·` separated              | wraps; separators stay at the end of a line |
| Buttons               | 48 px pills                       | same, wrap                 |
| "Van probleem naar melding." | 30 px, 44 px above        | 26 px                      |
| Video                 | 1000 × 600, top at y = 449        | full column width          |

Measured first-viewport result (`docs/screenshots/composition.json`):

| Viewport    | Video top | Video visible |
| ----------- | --------- | ------------- |
| 1440 × 900  | 449 px    | **75 %**      |
| 1536 × 864  | 449 px    | **69 %**      |
| 1920 × 1080 | 449 px    | 100 %         |
| 1024 × 768  | 449 px    | 55 %          |

These numbers come from natural document flow: type sizes and spacing only, no viewport-height units. The test suite fails if 1440 × 900 drops below 65 % or 1536 × 864 below 60 %.

## Responsive decisions

- **Tablet:** same hierarchy; the column narrows with 32 px gutters.
- **Mobile:** 20 px gutters, single column, buttons wrap, and the video keeps its 5:3 ratio (as required) instead of being cropped. The desktop composition is not forced onto phones.
- `/download`: platform pills wrap (two rows on phones); the panel's label/value list stacks.
