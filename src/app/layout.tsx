import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { site } from "@/config/spot";
import "./globals.css";

const inter = localFont({
  src: [
    { path: "./fonts/Inter-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Inter-Medium.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-inter",
  display: "swap",
});

const interDisplay = localFont({
  src: [{ path: "./fonts/InterDisplay-SemiBold.woff2", weight: "600", style: "normal" }],
  variable: "--font-inter-display",
  display: "swap",
});

// Vercel sets VERCEL_PROJECT_PRODUCTION_URL automatically; no configuration needed.
const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: site.title, template: "%s · SPOT" },
  description: site.description,
  applicationName: "SPOT",
  openGraph: {
    type: "website",
    locale: "nl_NL",
    siteName: "SPOT",
    title: site.title,
    description: site.description,
    images: [{ url: "/og/spot-og.png", width: 1200, height: 630, alt: "SPOT. Een betere buurt begint bij jou." }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["/og/spot-og.png"],
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#f6f7f9",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="nl" className={`${inter.variable} ${interDisplay.variable}`}>
      <body>
        <a
          href="#inhoud"
          className="sr-only z-50 rounded-full bg-navy px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Direct naar de inhoud
        </a>
        <SiteHeader />
        <main id="inhoud" tabIndex={-1} className="outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
