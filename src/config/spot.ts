/**
 * Central configuration for the SPOT website.
 *
 * Everything that describes the SPOT application itself (URLs, platforms, installation
 * steps and their verification status) lives here, so copy and links never drift apart.
 * Sources for every instruction are listed in docs/platform-audit.md.
 */

export const spotApp = {
  name: "SPOT",
  /** Start of the app: choose resident or municipality, then log in. */
  url: "https://spot-tawny-zeta.vercel.app/",
  /** SPOT's own install page. It shows the browser's native install button when available. */
  installUrl: "https://spot-tawny-zeta.vercel.app/installeren",
  registerUrl: "https://spot-tawny-zeta.vercel.app/registreren",
  privacyUrl: "https://spot-tawny-zeta.vercel.app/privacy",
  displayHost: "spot-tawny-zeta.vercel.app",
} as const;

export const site = {
  name: "SPOT",
  title: "SPOT · Een betere buurt begint bij jou",
  description:
    "Meld eenvoudig problemen in jouw omgeving. Maak een foto, voeg je locatie en omschrijving toe en verstuur je melding. Installeer SPOT als app op je telefoon, tablet of computer.",
  repository: "https://github.com/jorisvrr/spotwebsite",
} as const;

export const platformIds = ["ios", "ipados", "android", "windows", "macos", "linux"] as const;
export type PlatformId = (typeof platformIds)[number];

export type LogoId = "apple" | "android" | "windows" | "linux";

/**
 * - verified-browser: checked in a real browser engine by the automated suite
 *   (scripts/verify-spot-pwa.mjs), plus documented browser behaviour.
 * - documented: steps follow official browser documentation; not yet tried on a physical device.
 */
export type VerificationStatus = "verified-browser" | "documented";

export interface InstallMethod {
  browser: string;
  steps: string[];
}

export interface Platform {
  id: PlatformId;
  /** Name used in headings: "SPOT voor …" */
  name: string;
  /** Short label used on buttons: "Installeer op …" */
  device: string;
  logo: LogoId;
  recommendedBrowser: string;
  /** Primary installation method. */
  primary: InstallMethod;
  /** Optional alternative browser route. */
  alternative?: InstallMethod;
  requirements: string;
  /** Where the installed app ends up. */
  result: string;
  /** How a real web app differs from a plain shortcut on this platform. */
  shortcutNote: string;
  verification: VerificationStatus;
}

export const platforms: Record<PlatformId, Platform> = {
  ios: {
    id: "ios",
    name: "iPhone",
    device: "iPhone",
    logo: "apple",
    recommendedBrowser: "Safari",
    primary: {
      browser: "Safari",
      steps: [
        "Open SPOT in Safari.",
        "Tik op ••• naast de adresbalk en kies Deel. Op oudere iOS-versies tik je direct op de deelknop.",
        "Scrol omlaag en kies Zet op beginscherm.",
        "Laat Open als webapp aanstaan en tik op Voeg toe.",
      ],
    },
    alternative: {
      browser: "Chrome of Edge",
      steps: ["Open SPOT, tik op de deelknop en kies Zet op beginscherm."],
    },
    requirements: "iOS 16.4 of nieuwer. Geen App Store nodig.",
    result: "SPOT verschijnt als app op je beginscherm en opent zonder adresbalk.",
    shortcutNote:
      "Zet je Open als webapp uit, dan krijg je alleen een bladwijzer die SPOT in Safari opent.",
    verification: "documented",
  },
  ipados: {
    id: "ipados",
    name: "iPad",
    device: "iPad",
    logo: "apple",
    recommendedBrowser: "Safari",
    primary: {
      browser: "Safari",
      steps: [
        "Open SPOT in Safari.",
        "Tik op de deelknop rechtsboven, of op ••• en dan Deel.",
        "Kies Zet op beginscherm.",
        "Laat Open als webapp aanstaan en tik op Voeg toe.",
      ],
    },
    alternative: {
      browser: "Chrome of Edge",
      steps: ["Open SPOT, tik op de deelknop en kies Zet op beginscherm."],
    },
    requirements: "iPadOS 16.4 of nieuwer. Geen App Store nodig.",
    result: "SPOT verschijnt als app op je beginscherm en opent schermvullend.",
    shortcutNote:
      "Zet je Open als webapp uit, dan krijg je alleen een bladwijzer die SPOT in Safari opent.",
    verification: "documented",
  },
  android: {
    id: "android",
    name: "Android",
    device: "Android",
    logo: "android",
    recommendedBrowser: "Chrome",
    primary: {
      browser: "Chrome",
      steps: [
        "Open SPOT in Chrome.",
        "Tik op ⋮ rechtsboven.",
        "Kies App installeren. Zie je Toevoegen aan startscherm, kies die optie en daarna Installeren.",
        "Bevestig met Installeren.",
      ],
    },
    alternative: {
      browser: "SPOT zelf",
      steps: ["Op de installatiepagina in SPOT verschijnt de knop Installeer SPOT zodra Chrome installeren aanbiedt."],
    },
    requirements: "Een recente versie van Chrome. Geen Play Store nodig.",
    result: "SPOT staat tussen je apps en opent in een eigen venster.",
    shortcutNote:
      "Kies niet Snelkoppeling maken: dan opent SPOT gewoon als tabblad in Chrome.",
    verification: "verified-browser",
  },
  windows: {
    id: "windows",
    name: "Windows",
    device: "Windows",
    logo: "windows",
    recommendedBrowser: "Chrome of Edge",
    primary: {
      browser: "Chrome",
      steps: [
        "Open SPOT in Chrome.",
        "Klik op het installatiepictogram rechts in de adresbalk. Of open ⋮ › Casten, opslaan en delen › SPOT installeren.",
        "Klik op Installeren.",
      ],
    },
    alternative: {
      browser: "Edge",
      steps: ["Open SPOT, open het menu ⋯ en kies bij Apps de optie om SPOT als app te installeren."],
    },
    requirements: "Windows 10 of 11 met een recente versie van Chrome of Edge.",
    result: "SPOT opent in een eigen venster en staat in het Startmenu. Je kunt de app aan de taakbalk vastmaken.",
    shortcutNote:
      "Kies Installeren en niet Snelkoppeling maken. Een snelkoppeling opent SPOT als gewoon tabblad.",
    verification: "verified-browser",
  },
  macos: {
    id: "macos",
    name: "Mac",
    device: "Mac",
    logo: "apple",
    recommendedBrowser: "Safari",
    primary: {
      browser: "Safari",
      steps: [
        "Open SPOT in Safari.",
        "Kies in de menubalk Archief › Voeg toe aan Dock. Dit kan ook via de deelknop.",
        "Klik op Voeg toe.",
      ],
    },
    alternative: {
      browser: "Chrome of Edge",
      steps: ["Open SPOT en klik op het installatiepictogram in de adresbalk, of kies ⋮ › Casten, opslaan en delen › SPOT installeren."],
    },
    requirements: "Safari op macOS Sonoma 14 of nieuwer, of een recente versie van Chrome of Edge.",
    result: "SPOT staat in je Dock en in Launchpad en opent in een eigen venster.",
    shortcutNote:
      "Een bladwijzer of leeslijst-item opent SPOT in de browser. Kies Voeg toe aan Dock voor een echte app.",
    verification: "verified-browser",
  },
  linux: {
    id: "linux",
    name: "Linux",
    device: "Linux",
    logo: "linux",
    recommendedBrowser: "Chrome, Chromium of Edge",
    primary: {
      browser: "Chrome of Chromium",
      steps: [
        "Open SPOT in Chrome of Chromium.",
        "Klik op het installatiepictogram rechts in de adresbalk. Of open ⋮ › Casten, opslaan en delen › SPOT installeren.",
        "Klik op Installeren.",
      ],
    },
    requirements: "Een recente versie van Chrome, Chromium of Edge. Firefox kan SPOT niet als app installeren.",
    result: "SPOT verschijnt in het app-overzicht van je bureaublad en opent in een eigen venster.",
    shortcutNote:
      "Kies Installeren en niet Snelkoppeling maken. Een snelkoppeling opent SPOT als gewoon tabblad.",
    verification: "verified-browser",
  },
};

export const navigation = [
  { href: "/download", label: "Installeren" },
  { href: "/#hoe-het-werkt", label: "Hoe het werkt" },
  { href: "/#gemeenten", label: "Gemeenten" },
  { href: "/#faq", label: "FAQ" },
] as const;

export const walkthrough = {
  mp4: "/video/spot-walkthrough.mp4",
  webm: "/video/spot-walkthrough.webm",
  poster: "/video/spot-walkthrough-poster.jpg",
  width: 1000,
  height: 600,
} as const;
